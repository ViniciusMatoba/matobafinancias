import { expandOccurrences } from './projectionCalc';
import { docPagamentoFaturaProjetada } from './faturaProjetada';

/**
 * Faturas de um cartão que já venceram (ou vencem hoje) e continuam em aberto — as candidatas a "Fatura paga".
 * Marcar como paga usa o mesmo caminho do "Registrar Pagamento" da Projeção: fatura real → conferida (e a data/valor do
 * pagamento); parcela projetada → vira um lançamento pago e a projeção é excluída do original.
 *
 * Devolve [{ date, valor, tx, item, virtual, descricao, itens }] do mais antigo ao mais novo.
 * `item` tem o formato que o pagamento espera ({ tx, valor, date }).
 */
export function faturasEmAbertoNoPassado(card, transactions, today) {
  const doCartao = (transactions || []).filter(t => t && t.ajuste !== true && t.tipo === 'cartao' && t.cartaoId === card.id);
  const out = [];
  for (const tx of doCartao) {
    for (const o of expandOccurrences(tx, '2000-01-01', today)) {
      if (o.tx.conferido) continue;
      out.push({
        date: o.date,
        valor: Number(o.valor) || 0,
        tx: o.tx,
        item: { tx: o.tx, valor: Number(o.valor) || 0, date: o.date },
        virtual: String(o.tx.id || '').includes('-proj-'),
        descricao: o.tx.descricao || 'Fatura',
        itens: Array.isArray(o.tx.itens) ? o.tx.itens.length : 0,
      });
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * O que gravar para marcar uma fatura em aberto como PAGA, sem debitar a conta de novo:
 *  - fatura real      → a MESMA fatura vira conferida (data e valor do pagamento; nenhum lançamento novo)
 *  - parcela projetada → a projeção é excluída do original e entra UM lançamento pago no lugar (substitui, não soma)
 * Com a data do vencimento e o valor lançado, o saldo fica idêntico ao de antes; mudar data/valor só CORRIGE a diferença.
 * Devolve { updates: [{ id, data }], adds: [doc] } ou null se não achar o lançamento de origem.
 */
export function planoDePagamentoFatura(item, occDate, { paymentDate, valor }, transactions) {
  const tx = item.tx;
  if (String(tx.id || '').includes('-proj-')) {
    const parentId = tx.id.split('-proj-')[0];
    const pai = (transactions || []).find(t => t.id === parentId);
    if (!pai) return null;
    const exclusoes = [...(pai.exclusoes || [])];
    if (!exclusoes.includes(occDate)) exclusoes.push(occDate);
    return { updates: [{ id: parentId, data: { exclusoes } }], adds: [docPagamentoFaturaProjetada(tx, { paymentDate, valor })] };
  }
  return { updates: [{ id: tx.id, data: { dataInicio: paymentDate, valor, conferido: true } }], adds: [] };
}

/** Valor digitado ("1234,56" ou "1234.56") → número; 0 quando inválido. */
export function lerValorPago(texto) {
  const n = parseFloat(String(texto ?? '').replace(/\./g, (m, i, s) => (s.includes(',') ? '' : m)).replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0;
}
