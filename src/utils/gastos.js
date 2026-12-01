import { expandOccurrences } from './projectionCalc';
import { isParcelaItem } from './despesas';

/**
 * GASTOS por SAÍDA DA CONTA (caixa): o gasto conta no dia em que o dinheiro saiu.
 *  - despesa comum            → data da própria ocorrência
 *  - fatura do cartão         → data em que a fatura foi PAGA (o pagamento move a data) ou, enquanto não paga, o vencimento;
 *                               cada item entra na categoria dele
 *  - parcelas seguintes       → faturas projetadas (mesma regra da Projeção)
 *
 * Usa expandOccurrences (o mesmo caixa da Projeção), então cancelamentos, "esta e todas as futuras" e parcelas projetadas
 * seguem as mesmas regras. O motor por COMPRA (expandDespesas, despesas.js) continua existindo para Assinaturas, para o
 * alerta de gasto atípico e para a linha "Compras no cartão no mês".
 *
 * Evento: { date, valor, categoria, tag, descricao, tipo, tx, parcela, projetada, dataCompra, itemIndex? }
 */

const c2 = (n) => Math.round(n * 100) / 100;

/** Itens da fatura com o valor ajustado para somarem o que realmente saiu (pagamento parcial, juros, desconto). */
function itensAjustados(itens, valorPago) {
  const soma = itens.reduce((s, i) => s + (Number(i.valor) || 0), 0);
  const pago = Number(valorPago) || 0;
  if (!(soma > 0) || !(pago > 0) || Math.abs(soma - pago) <= 0.01) return itens.map(i => Number(i.valor) || 0);
  const fator = pago / soma;
  const out = itens.map(i => c2((Number(i.valor) || 0) * fator));
  // a diferença de arredondamento vai para o último item com valor, para o total fechar exatamente
  const dif = c2(pago - out.reduce((s, v) => s + v, 0));
  for (let k = out.length - 1; k >= 0 && dif !== 0; k--) { if (out[k] > 0) { out[k] = c2(out[k] + dif); break; } }
  return out;
}

export function expandGastos(transactions, from, to, { historical = false } = {}) {
  const eventos = [];
  for (const tx of transactions || []) {
    if (!tx || tx.tipo === 'entrada' || tx.ajuste === true) continue;
    for (const o of expandOccurrences(tx, from, to, { historical })) {
      const t = o.tx;
      const itens = t.tipo === 'cartao' && Array.isArray(t.itens) && t.itens.length > 0 ? t.itens : null;
      if (itens) {
        const valores = itensAjustados(itens, o.valor);
        itens.forEach((item, itemIndex) => {
          const valor = valores[itemIndex];
          if (!valor) return;
          const total = Number(item.totalParcelas) || 0;
          eventos.push({
            date: o.date, valor,
            categoria: item.categoria || null,
            tag: item.tag || null,
            descricao: item.descricao || t.descricao || 'Item de cartão',
            tipo: 'cartao',
            tx: t,
            parcela: isParcelaItem(item) && total > 1 ? `${Math.max(1, Number(item.parcelaAtual) || 1)}/${total}` : null,
            projetada: String(t.id || '').includes('-proj-'),
            dataCompra: item.dataCompra || null,
            itemIndex,
          });
        });
      } else {
        eventos.push({
          date: o.date,
          valor: o.valor,
          categoria: t.categoria || (t.tipo === 'investimento' ? 'liberdade' : null),
          tag: t.tag || null,
          descricao: t.descricao || t.tipo,
          tipo: t.tipo,
          tx: t,
          parcela: o.parcela ? `${o.parcela}/${o.totalParcelas}` : null,
          projetada: false,
          dataCompra: null,
        });
      }
    }
  }
  return eventos.sort((a, b) => a.date.localeCompare(b.date) || b.valor - a.valor);
}
