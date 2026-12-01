'use strict';

const { expandRange } = require('./caixa');

/**
 * GASTOS por SAÍDA DA CONTA (caixa) — espelha src/utils/gastos.js (a paridade é testada).
 * O gasto conta no dia em que o dinheiro saiu: despesa comum na própria data; fatura do cartão na data em que foi PAGA
 * (o pagamento move a data) ou, enquanto não paga, no vencimento, com cada item na sua categoria; parcelas seguintes nas
 * faturas projetadas. Usa expandRange (o caixa do bot). O motor por COMPRA (expandDespesasBot, competencia.js) segue para
 * Assinaturas, para o alerta de gasto atípico (N19) e para a linha "Compras no cartão no mês".
 */

const c2 = (n) => Math.round(n * 100) / 100;

const ehParcela = (item) => !!item?.isParcelado || (Number(item?.totalParcelas) > 1 && Number(item?.parcelaAtual) >= 1);

/** Valores dos itens ajustados para somarem o que realmente saiu (pagamento parcial, juros, desconto). */
function itensAjustados(itens, valorPago) {
  const soma = itens.reduce((s, i) => s + (Number(i.valor) || 0), 0);
  const pago = Number(valorPago) || 0;
  if (!(soma > 0) || !(pago > 0) || Math.abs(soma - pago) <= 0.01) return itens.map(i => Number(i.valor) || 0);
  const fator = pago / soma;
  const out = itens.map(i => c2((Number(i.valor) || 0) * fator));
  const dif = c2(pago - out.reduce((s, v) => s + v, 0));
  for (let k = out.length - 1; k >= 0 && dif !== 0; k--) { if (out[k] > 0) { out[k] = c2(out[k] + dif); break; } }
  return out;
}

function expandGastosBot(transactions, from, to, { historical = false } = {}) {
  const eventos = [];
  for (const tx of transactions || []) {
    if (!tx || tx.tipo === 'entrada' || tx.ajuste === true) continue;
    for (const o of expandRange([tx], from, to, { historical })) {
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
            parcela: ehParcela(item) && total > 1 ? `${Math.max(1, Number(item.parcelaAtual) || 1)}/${total}` : null,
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
          parcela: null,
          projetada: false,
          dataCompra: null,
        });
      }
    }
  }
  return eventos.sort((a, b) => a.date.localeCompare(b.date) || b.valor - a.valor);
}

module.exports = { expandGastosBot };
