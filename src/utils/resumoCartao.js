import { addMonths } from './formatters';
import { calcFaturaCard, expandOccurrences } from './projectionCalc';

/**
 * Resumo de uso de um cartão (tela Configurações → Cartões):
 *  - utilizado   = TUDO que está em aberto no cartão (faturas não pagas de qualquer data + parcelas e compras futuras)
 *  - faturaAtual = a fatura aberta do período: faturas não pagas cujo vencimento cai no ciclo atual (vencimento anterior, vencimento atual]
 *  - emAtraso    = faturas não pagas de ciclos anteriores ao atual
 *  - futuro      = ciclos seguintes (parcelas e compras já lançadas para os próximos meses)
 *  - disponivel  = limite − utilizado (nunca negativo)
 *
 * Diferença para `calcFaturaCard`: aquela só conta fatura com a data EXATAMENTE no dia de vencimento do cartão (mesma regra
 * dos selos da Projeção); aqui a fatura vale pelo CICLO em que a data cai, então uma fatura lançada em outro dia do ciclo
 * também aparece. `calcFaturaCard` segue igual (o bot e o formulário dependem dela).
 * Só leitura: não altera datas, valores nem o caixa.
 */

const HORIZONTE_MESES = 36;
const c2 = (n) => Math.round(n * 100) / 100;

export function resumoDoCartao(card, transactions, today) {
  const { proximoVenc } = calcFaturaCard(card, transactions || [], today); // vencimento do ciclo "atual" (inclui fatura em atraso)
  const inicioCiclo = addMonths(proximoVenc, -1);
  const ate = addMonths(today, HORIZONTE_MESES);

  const doCartao = (transactions || []).filter(
    t => t && t.ajuste !== true && ((t.tipo === 'cartao' && t.cartaoId === card.id) || t.cartaoVinculo === card.id)
  );
  const abertas = doCartao
    .flatMap(t => expandOccurrences(t, '2000-01-01', ate))
    .filter(o => !o.tx.conferido);

  let faturaAtual = 0, emAtraso = 0, futuro = 0;
  for (const o of abertas) {
    const v = Number(o.valor) || 0;
    if (o.date > proximoVenc) {
      // Fatura recorrente (mensal/semanal) nos meses seguintes ainda não foi usada: não é limite comprometido.
      // Só entram o que já está lançado como compromisso: parcelas e faturas únicas futuras.
      if (['mensal', 'semanal', 'diario'].includes(o.tx.frequencia)) continue;
      futuro += v;
    } else if (o.date > inicioCiclo) faturaAtual += v;
    else emAtraso += v;
  }
  faturaAtual = c2(faturaAtual); emAtraso = c2(emAtraso); futuro = c2(futuro);
  const utilizado = c2(faturaAtual + emAtraso + futuro);
  const limite = Number(card.limite) || 0;
  return {
    vencimento: proximoVenc,
    faturaAtual, emAtraso, futuro, utilizado,
    limite,
    disponivel: Math.max(0, c2(limite - utilizado)),
    pctUsado: limite > 0 ? Math.min(100, Math.round((utilizado / limite) * 100)) : 0,
    estourou: limite > 0 && utilizado > limite,
  };
}
