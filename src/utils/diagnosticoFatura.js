import { addMonths } from './formatters';
import { calcFaturaCard } from './projectionCalc';

/**
 * Por que uma fatura entra (ou não) na "Fatura Atual" do cartão. A Fatura Atual soma as faturas DESTE cartão cuja
 * data é exatamente o vencimento do ciclo (mesma regra da Projeção); este diagnóstico só LÊ e explica.
 *
 * Status de cada fatura vinculada:
 *  - 'atual'          → data = vencimento considerado: entra na Fatura Atual
 *  - 'futura'         → vencimento de um ciclo seguinte: entra em "Parcelados Futuros/comprometido"
 *  - 'passada'        → vencimento anterior ainda não paga e já passado (se for o ciclo mais antigo, é a "atual" em atraso)
 *  - 'paga'           → marcada como paga/conferida: não entra
 *  - 'data-diferente' → a data não é o dia de vencimento do cartão: NÃO entra em fatura nenhuma
 */

const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

/** Dia de vencimento esperado no mês da data (cartão que vence dia 31 vence dia 28/30 nos meses curtos). */
export function vencimentoNoMes(card, dataIso) {
  const [y, m] = dataIso.split('-').map(Number);
  const ultimo = new Date(y, m, 0).getDate();
  return iso(y, m, Math.min(Number(card.diaVencimento) || 1, ultimo));
}

export function diagnosticoDaFatura(card, transactions, today) {
  const { proximoVenc, faturaAtual } = calcFaturaCard(card, transactions || [], today);
  const piso = addMonths(proximoVenc, -1);
  const linhas = [];
  for (const tx of transactions || []) {
    if (!tx || tx.tipo !== 'cartao' || tx.cartaoId !== card.id || tx.ajuste === true) continue;
    if (!tx.dataInicio || tx.dataInicio < piso) continue;
    let status;
    if (tx.conferido) status = 'paga';
    else if (tx.dataInicio !== vencimentoNoMes(card, tx.dataInicio)) status = 'data-diferente';
    else if (tx.dataInicio === proximoVenc) status = 'atual';
    else if (tx.dataInicio > proximoVenc) status = 'futura';
    else status = 'passada';
    linhas.push({ tx, data: tx.dataInicio, valor: Number(tx.valor) || 0, status, esperado: vencimentoNoMes(card, tx.dataInicio) });
  }
  linhas.sort((a, b) => a.data.localeCompare(b.data));
  const foraDoVencimento = linhas.filter(l => l.status === 'data-diferente');
  return { vencimento: proximoVenc, faturaAtual, linhas, foraDoVencimento };
}

export const ROTULO_STATUS = {
  atual: 'entra na Fatura Atual',
  futura: 'ciclo seguinte (comprometido)',
  passada: 'vencimento anterior, ainda não paga',
  paga: 'já paga / conferida',
  'data-diferente': 'data diferente do vencimento do cartão: não entra na fatura',
};
