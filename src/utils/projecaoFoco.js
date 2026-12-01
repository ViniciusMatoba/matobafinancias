/**
 * Abrir a Projeção direto numa data (usado pela verificação de duplicidades, em Configurações).
 * A Projeção navega por "deslocamento de mês" a partir do mês de hoje (0 = mês atual, 1 = próximo, -1 = anterior).
 */

const DATA_ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

// Lembra que o usuário saiu da verificação de duplicidades para a Projeção, para reabrir e verificar de novo ao voltar.
const CHAVE_VOLTAR = 'matoba:voltarDuplicidades';
export function marcarVoltarDuplicidades() { try { sessionStorage.setItem(CHAVE_VOLTAR, '1'); } catch { /* sem armazenamento */ } }
export function lerVoltarDuplicidades() { try { return sessionStorage.getItem(CHAVE_VOLTAR) === '1'; } catch { return false; } }
export function limparVoltarDuplicidades() { try { sessionStorage.removeItem(CHAVE_VOLTAR); } catch { /* sem armazenamento */ } }

/** Deslocamento em meses entre o mês de `hojeIso` e o de `dataIso`; null quando alguma data é inválida. */
export function offsetDoMes(dataIso, hojeIso) {
  const d = DATA_ISO.exec(String(dataIso || ''));
  const h = DATA_ISO.exec(String(hojeIso || ''));
  if (!d || !h) return null;
  return (Number(d[1]) - Number(h[1])) * 12 + (Number(d[2]) - Number(h[2]));
}

/**
 * Estado inicial da Projeção para um foco { date }: aba mensal, mês certo e o dia aberto.
 * Sem foco (ou data inválida) devolve null e a Projeção abre normalmente (mês atual).
 */
export function estadoInicialDoFoco(foco, hojeIso) {
  const date = foco?.date;
  const monthOffset = offsetDoMes(date, hojeIso);
  if (monthOffset === null) return null;
  return { monthOffset, date, expanded: { [date]: true } };
}
