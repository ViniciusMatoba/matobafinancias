import { expandOccurrences } from './projectionCalc';
import { expandGastos } from './gastos';
import { expandDespesas } from './despesas';
import { ehResgate } from './investido';
import { addMonths } from './formatters';

/**
 * Números do Resumo do Painel para um período, e a comparação com o período anterior.
 * Mesmas regras do Painel: receita = entradas (resgate não é receita), gasto = o que saiu da conta (`expandGastos`,
 * sem aporte), aporte é "investido" (não é gasto), resultado = receitas − gastos.
 */

const diasEntre = (from, to) => Math.round((new Date(`${to}T00:00:00`) - new Date(`${from}T00:00:00`)) / 86400000) + 1;
const somaDias = (iso, n) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const ehMesInteiro = (from, to) => from.slice(8) === '01' && addMonths(`${to.slice(0, 7)}-01`, 1) === somaDias(to, 1);

/** Período imediatamente anterior, do mesmo tamanho: meses inteiros → os mesmos N meses antes; senão, os mesmos N dias. */
export function periodoAnterior(from, to) {
  if (ehMesInteiro(from, to)) {
    const meses = (Number(to.slice(0, 4)) - Number(from.slice(0, 4))) * 12 + (Number(to.slice(5, 7)) - Number(from.slice(5, 7))) + 1;
    const novoFrom = addMonths(from, -meses);
    return { from: novoFrom, to: somaDias(from, -1), meses };
  }
  const n = diasEntre(from, to);
  return { from: somaDias(from, -n), to: somaDias(from, -1), meses: null };
}

export function statsDoPeriodo(transactions, from, to) {
  const lista = transactions || [];
  let entradas = 0;
  for (const tx of lista) {
    if (ehResgate(tx) || tx.tipo !== 'entrada') continue;
    for (const o of expandOccurrences(tx, from, to)) entradas += o.valor;
  }
  const eventos = expandGastos(lista, from, to);
  const reais = eventos.filter(e => e.tipo !== 'investimento');
  const gastos = reais.reduce((s, e) => s + e.valor, 0);
  const investido = eventos.filter(e => e.tipo === 'investimento').reduce((s, e) => s + e.valor, 0);
  const comprasCartao = expandDespesas(lista, from, to).filter(e => e.tipo === 'cartao').reduce((s, e) => s + e.valor, 0);
  const maior = reais.reduce((m, e) => (!m || e.valor > m.valor ? e : m), null);
  const dias = Math.max(1, diasEntre(from, to));
  return {
    entradas, gastos, investido, comprasCartao,
    liquido: entradas - gastos,
    taxaPoupanca: entradas > 0 ? ((entradas - gastos) / entradas) * 100 : null,
    mediaDiaria: gastos / dias,
    dias,
    maiorGasto: maior ? { descricao: maior.descricao || maior.tx?.descricao || 'Sem descrição', valor: maior.valor, date: maior.date } : null,
  };
}

/** Variação entre o atual e o anterior. `pct` é null quando o anterior é zero (não há base para %). */
export function variacao(atual, anterior) {
  const delta = Math.round((atual - anterior) * 100) / 100;
  const pct = Math.abs(anterior) > 0.004 ? (delta / Math.abs(anterior)) * 100 : null;
  return { delta, pct, direcao: Math.abs(delta) < 0.005 ? 'igual' : delta > 0 ? 'sobe' : 'desce' };
}

export function compararPeriodos(transactions, from, to) {
  const ant = periodoAnterior(from, to);
  const atual = statsDoPeriodo(transactions, from, to);
  const anterior = statsDoPeriodo(transactions, ant.from, ant.to);
  return {
    periodoAnterior: ant, atual, anterior,
    entradas: variacao(atual.entradas, anterior.entradas),
    gastos: variacao(atual.gastos, anterior.gastos),
    liquido: variacao(atual.liquido, anterior.liquido),
  };
}
