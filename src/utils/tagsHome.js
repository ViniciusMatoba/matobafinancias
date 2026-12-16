import { addDays } from './formatters';
import { SEM_TAG, tagsById } from './tags';
import { expandGastos } from './gastos';
import { expandDespesas } from './despesas';

/**
 * Acompanhamento por tag na Home. O período segue a DATA navegada:
 *  - 'acumulado' → do dia 1º do mês da data ATÉ a data (o que a Home usa hoje: gasto acumulado do mês naquela data)
 *  - 'dia'   → só o dia selecionado
 *  - '7dias' → os 7 dias até o dia selecionado (inclusive)
 *  - 'mes'   → o mês inteiro da data
 * Dia, 7 dias e mês inteiro ficam disponíveis para um seletor futuro; por ora a Home só usa 'acumulado'.
 * Os eventos vêm de expandGastos (o que saiu da conta); aporte não entra (não recebe tag).
 */
export const MODOS_TAG = [
  { id: 'dia', label: 'Dia' },
  { id: '7dias', label: '7 dias' },
  { id: 'mes', label: 'Mês' },
];

export function periodoTags(dataIso, modo) {
  if (modo === 'acumulado') return { from: `${String(dataIso).slice(0, 7)}-01`, to: dataIso };
  if (modo === 'dia') return { from: dataIso, to: dataIso };
  if (modo === '7dias') return { from: addDays(dataIso, -6), to: dataIso };
  const [y, m] = String(dataIso).slice(0, 7).split('-').map(Number);
  const mes = String(dataIso).slice(0, 7);
  return { from: `${mes}-01`, to: `${mes}-${String(new Date(y, m, 0).getDate()).padStart(2, '0')}` };
}

/**
 * Visões do card de tags na Home:
 *  - 'conta'  → "Saiu da conta": o gasto conta no dia em que o dinheiro saiu (fatura na data do pagamento/vencimento)
 *  - 'compra' → "Por compra": o gasto conta na data da compra; parcela k na data da compra + (k-1) meses (mesmo dia)
 */
export const VISOES_TAG = [
  { id: 'conta', label: 'Saiu da conta' },
  { id: 'compra', label: 'Por compra' },
];

export function visaoValida(v) {
  return v === 'compra' ? 'compra' : 'conta';
}

/** Eventos do período na visão escolhida (visão desconhecida cai em 'conta'). Mesmo formato para as duas. */
export function eventosDaVisao(transactions, from, to, visao) {
  return visaoValida(visao) === 'compra'
    ? expandDespesas(transactions, from, to)
    : expandGastos(transactions, from, to);
}

/** '2/5' → 'parcela 2 de 5' (vazio quando não há parcela ou o formato é inesperado). */
export function rotuloParcela(parcela) {
  const m = /^(\d+)\/(\d+)$/.exec(String(parcela || ''));
  return m ? `parcela ${m[1]} de ${m[2]}` : '';
}

/**
 * Quanto de cada tag JÁ SAIU (data <= hoje) e quanto ainda é PREVISTO (data > hoje): { [tagId | SEM_TAG]: { saiu, previsto } }.
 * Mesma divisão do "Previsto" do card de orçamento (`ev.date > hoje`). Aporte fica de fora.
 */
export function saiuEPrevistoPorTag(eventos, hojeIso, tags) {
  const out = {};
  for (const e of eventos || []) {
    if (e.tipo === 'investimento') continue;
    const k = chaveDaTag(e, tags);
    const g = out[k] || (out[k] = { saiu: 0, previsto: 0 });
    const v = Number(e.valor) || 0;
    if (e.date > hojeIso) g.previsto += v; else g.saiu += v;
  }
  for (const g of Object.values(out)) {
    g.saiu = Math.round(g.saiu * 100) / 100;
    g.previsto = Math.round(g.previsto * 100) / 100;
  }
  return out;
}

/** Chave da tag de um evento: a tag, ou SEM_TAG quando não tem ou foi apagada (id órfão). */
export function chaveDaTag(evento, tags) {
  return tagsById(tags)[evento.tag] ? evento.tag : SEM_TAG;
}

/** Quanto cada tag gastou numa data: { [tagId | SEM_TAG]: valor }. Aporte fica de fora. */
export function gastoNoDia(eventos, dataIso, tags) {
  const out = {};
  for (const e of eventos || []) {
    if (e.tipo === 'investimento' || e.date !== dataIso) continue;
    const k = chaveDaTag(e, tags);
    out[k] = (out[k] || 0) + (Number(e.valor) || 0);
  }
  return out;
}

/**
 * Lançamentos de uma tag agrupados por dia, do mais recente para o mais antigo:
 * [{ date, total, itens: [{ descricao, valor, parcela, cartao, dataCompra }] }]
 */
export function porDiaDaTag(eventos, tagId, tags) {
  const dias = new Map();
  for (const e of eventos || []) {
    if (e.tipo === 'investimento' || chaveDaTag(e, tags) !== tagId) continue;
    const d = dias.get(e.date) || { date: e.date, total: 0, itens: [] };
    const valor = Number(e.valor) || 0;
    d.total += valor;
    d.itens.push({ descricao: e.descricao, valor, parcela: e.parcela || null, cartao: e.tipo === 'cartao', dataCompra: e.dataCompra || null });
    dias.set(e.date, d);
  }
  return [...dias.values()]
    .map(d => ({ ...d, total: Math.round(d.total * 100) / 100, itens: d.itens.sort((a, b) => b.valor - a.valor) }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * Lançamentos de uma tag para listar um a um. A data mostrada é a de quando a compra ou o pagamento foi FEITO:
 * item de cartão = data da compra (não a da fatura); o resto = a própria data. Mais recentes primeiro.
 * Item de cartão sem data de compra fica com a data da fatura e `semDataCompra: true`.
 * Quais lançamentos entram continua sendo decidido por quem gerou os eventos (o total da tag não muda).
 */
export function lancamentosDaTag(eventos, tagId, tags) {
  return (eventos || [])
    .filter(e => e.tipo !== 'investimento' && Number(e.valor) && chaveDaTag(e, tags) === tagId)
    .map(e => ({
      data: e.dataCompra || e.date,
      descricao: e.descricao,
      valor: Number(e.valor),
      categoria: e.categoria || null,
      parcela: e.parcela || null,
      cartao: e.tipo === 'cartao',
      semDataCompra: e.tipo === 'cartao' && !e.dataCompra,
    }))
    .sort((a, b) => b.data.localeCompare(a.data) || b.valor - a.valor);
}
