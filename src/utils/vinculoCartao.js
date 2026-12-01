import { normalizeText } from './tags';

/**
 * Vínculo de lançamentos de fatura com os cartões cadastrados (conferência manual, uma a uma).
 *  - lançamento de cartão (tipo 'cartao') SEM `cartaoId`                         → situação 'sem'   → grava `cartaoId`
 *  - lançamento de cartão com `cartaoId` de um cartão que NÃO existe mais        → situação 'orfao' → grava `cartaoId`
 *    (cartão excluído e recadastrado: o id novo é outro e a fatura fica "solta")
 *  - saída lançada como "fatura" sem vínculo                                      → grava `cartaoVinculo`
 * Vincular NÃO muda o caixa nem a Projeção (datas e valores continuam iguais): só alimenta fatura/limite do cartão,
 * histórico de faturas, parcelas e avisos.
 */

const ehLancamentoDeCartao = (t) => t.tipo === 'cartao' || t.frequencia === 'cartao';
const pareceFatura = (t) => /\bfatura\b/.test(normalizeText(t.descricao));

/** Cartão sugerido: o único cujo nome aparece na descrição; ou o único cartão cadastrado. Nunca decide sozinho. */
export function sugestaoDeCartao(tx, cards) {
  const lista = cards || [];
  const desc = normalizeText(tx?.descricao);
  const achados = lista.filter(c => { const n = normalizeText(c.nome); return n.length >= 3 && desc.includes(n); });
  if (achados.length === 1) return { cardId: achados[0].id, motivo: 'o nome do cartão aparece na descrição' };
  if (lista.length === 1) return { cardId: lista[0].id, motivo: 'só há um cartão cadastrado' };
  return null;
}

/** Lançamentos de fatura ainda sem cartão válido, do mais antigo ao mais novo: [{ tx, kind, campo, situacao, sugestao }]. */
export function faturasSemCartao(transactions, cards) {
  const ids = new Set((cards || []).map(c => c.id));
  const out = [];
  for (const tx of transactions || []) {
    if (!tx || tx.cartaoVinculo) continue;
    if (tx.ajuste === true || tx.resgate === true) continue;
    if (ehLancamentoDeCartao(tx)) {
      if (tx.cartaoId && ids.has(tx.cartaoId)) continue; // já vinculado a um cartão que existe
      out.push({ tx, kind: 'cartao', campo: 'cartaoId', situacao: tx.cartaoId ? 'orfao' : 'sem', sugestao: sugestaoDeCartao(tx, cards) });
    } else if (!tx.cartaoId && tx.tipo === 'saida' && pareceFatura(tx)) {
      out.push({ tx, kind: 'saida', campo: 'cartaoVinculo', situacao: 'sem', sugestao: sugestaoDeCartao(tx, cards) });
    }
  }
  return out.sort((a, b) => String(a.tx.dataInicio).localeCompare(String(b.tx.dataInicio)));
}

/**
 * Retrato dos lançamentos de cartão: { total, vinculados, sem, orfaos, porCartao: { [cardId]: n } }.
 * Serve para o usuário ver de relance quantos estão ligados a cada cartão.
 */
export function resumoDeVinculos(transactions, cards) {
  const ids = new Set((cards || []).map(c => c.id));
  const r = { total: 0, vinculados: 0, sem: 0, orfaos: 0, porCartao: {} };
  for (const tx of transactions || []) {
    if (!tx || tx.ajuste === true || tx.resgate === true || !ehLancamentoDeCartao(tx)) continue;
    r.total += 1;
    if (tx.cartaoId && ids.has(tx.cartaoId)) {
      r.vinculados += 1;
      r.porCartao[tx.cartaoId] = (r.porCartao[tx.cartaoId] || 0) + 1;
    } else if (tx.cartaoId) r.orfaos += 1;
    else r.sem += 1;
  }
  return r;
}

/** O que gravar no lançamento ao vincular. */
export function dadosDoVinculo(item, cardId) {
  return { [item.campo]: cardId };
}

/**
 * Aviso antes de vincular uma saída "fatura" a um cartão que JÁ tem uma fatura de cartão na mesma data de vencimento:
 * a fatura do cartão passaria a somar as duas. Devolve o texto ou null.
 */
export function avisoDeDuplicidadeNoVinculo(item, cardId, transactions) {
  if (!item || item.kind !== 'saida' || !cardId) return null;
  const jaTem = (transactions || []).some(t =>
    t.id !== item.tx.id && t.tipo === 'cartao' && t.cartaoId === cardId && t.dataInicio === item.tx.dataInicio);
  return jaTem
    ? 'Esse cartão já tem uma fatura nessa mesma data; vincular esta saída faria a fatura do cartão somar as duas. Confira antes (talvez seja a mesma fatura).'
    : null;
}
