import { addMonths } from './formatters';
import { resumoDoCartao } from './resumoCartao';

/**
 * Explica, fatura por fatura, onde cada lançamento vinculado ao cartão entra no resumo (Configurações → Cartões).
 * A fatura vale pelo CICLO em que a data cai (mesma regra de `resumoDoCartao`). Só LÊ.
 *
 * Status:
 *  - 'atual'   → vencimento no ciclo atual: entra na Fatura Atual
 *  - 'futura'  → ciclo seguinte: entra em "Parcelas e compras futuras"
 *  - 'passada' → ciclo anterior ainda não paga: "Faturas anteriores em aberto"
 *  - 'paga'    → marcada como paga/conferida: não entra
 * `foraDoDia` = a data não é o dia de vencimento cadastrado no cartão. Ela ainda entra no resumo (pelo ciclo), mas NÃO
 * aparece nos selos "Vence" da Projeção, na "Fatura atual" do formulário nem nos avisos do bot, que exigem o dia exato.
 */

const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

/** Dia de vencimento esperado no mês da data (cartão que vence dia 31 vence dia 28/30 nos meses curtos). */
export function vencimentoNoMes(card, dataIso) {
  const [y, m] = dataIso.split('-').map(Number);
  const ultimo = new Date(y, m, 0).getDate();
  return iso(y, m, Math.min(Number(card.diaVencimento) || 1, ultimo));
}

export function diagnosticoDaFatura(card, transactions, today) {
  const resumo = resumoDoCartao(card, transactions || [], today);
  const inicioCiclo = addMonths(resumo.vencimento, -1);
  const piso = addMonths(inicioCiclo, -1);
  const linhas = [];
  for (const tx of transactions || []) {
    if (!tx || tx.tipo !== 'cartao' || tx.cartaoId !== card.id || tx.ajuste === true) continue;
    if (!tx.dataInicio || tx.dataInicio < piso) continue;
    const esperado = vencimentoNoMes(card, tx.dataInicio);
    let status;
    if (tx.conferido) status = 'paga';
    else if (tx.dataInicio > resumo.vencimento) status = 'futura';
    else if (tx.dataInicio > inicioCiclo) status = 'atual';
    else status = 'passada';
    linhas.push({ tx, data: tx.dataInicio, valor: Number(tx.valor) || 0, status, esperado, foraDoDia: tx.dataInicio !== esperado });
  }
  linhas.sort((a, b) => a.data.localeCompare(b.data));
  const foraDoVencimento = linhas.filter(l => l.foraDoDia && l.status !== 'paga');
  return { vencimento: resumo.vencimento, faturaAtual: resumo.faturaAtual, linhas, foraDoVencimento };
}

export const ROTULO_STATUS = {
  atual: 'entra na Fatura Atual',
  futura: 'ciclo seguinte (parcelas e compras futuras)',
  passada: 'ciclo anterior ainda em aberto',
  paga: 'já paga / conferida',
};
