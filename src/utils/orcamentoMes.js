/**
 * Mês do card "Orçamento do mês" da Home: o mês da DATA que está sendo navegada (30/11 → novembro, 01/12 → dezembro),
 * não o de hoje. O card mostra sempre o mês inteiro.
 */
export const mesDoOrcamento = (dataIso) => String(dataIso || '').slice(0, 7);

const NOMES_MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

/** "2026-11" → "novembro/2026". Mês inválido → "" (quem chama mostra só "Orçamento do mês"). */
export function rotuloMesOrcamento(mes) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(mes || ''));
  if (!m) return '';
  const nome = NOMES_MES[Number(m[2]) - 1];
  return nome ? `${nome}/${m[1]}` : '';
}
