/**
 * Abrir a Projeção direto numa data (usado pela verificação de duplicidades e pelo vínculo de faturas, em Configurações).
 * A Projeção navega por "deslocamento de mês" a partir do mês de hoje (0 = mês atual, 1 = próximo, -1 = anterior).
 */

const DATA_ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

// Lembra de qual seção de Configurações o usuário saiu para a Projeção, para reabri-la ao voltar.
// Valores: 'duplicidades' | 'cartoes'. Tudo em try/catch: sem armazenamento a seção apenas volta fechada.
const CHAVE_VOLTAR = 'matoba:voltarConfig';
export function marcarVoltar(destino) { try { sessionStorage.setItem(CHAVE_VOLTAR, destino); } catch { /* sem armazenamento */ } }
export function lerVoltar() { try { return sessionStorage.getItem(CHAVE_VOLTAR) || ''; } catch { return ''; } }
export function limparVoltar(destino) {
  try { if (!destino || sessionStorage.getItem(CHAVE_VOLTAR) === destino) sessionStorage.removeItem(CHAVE_VOLTAR); } catch { /* sem armazenamento */ }
}
export const marcarVoltarDuplicidades = () => marcarVoltar('duplicidades');
export const lerVoltarDuplicidades = () => lerVoltar() === 'duplicidades';
export const limparVoltarDuplicidades = () => limparVoltar('duplicidades');

/** Deslocamento em meses entre o mês de `hojeIso` e o de `dataIso`; null quando alguma data é inválida. */
export function offsetDoMes(dataIso, hojeIso) {
  const d = DATA_ISO.exec(String(dataIso || ''));
  const h = DATA_ISO.exec(String(hojeIso || ''));
  if (!d || !h) return null;
  return (Number(d[1]) - Number(h[1])) * 12 + (Number(d[2]) - Number(h[2]));
}

/**
 * Estado inicial da Projeção para um foco { date, motivo }: aba mensal, mês certo e o dia aberto.
 * Sem foco (ou data inválida) devolve null e a Projeção abre normalmente (mês atual).
 */
export function estadoInicialDoFoco(foco, hojeIso) {
  const date = foco?.date;
  const monthOffset = offsetDoMes(date, hojeIso);
  if (monthOffset === null) return null;
  return { monthOffset, date, motivo: foco?.motivo || 'duplicidade', expanded: { [date]: true } };
}
