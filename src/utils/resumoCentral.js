// Resumo que o Matoba Painel exibe. Usa as MESMAS regras das telas do app (nada é recalculado no painel):
// saldo como o "Saldo Global" da Home, contas como o card "Próximas Contas" e orçamento como o da Home.
import { expandOccurrences } from './projectionCalc';
import { expandGastos } from './gastos';
import { totalInvestidoAte } from './investido';
import { CATEGORY_ORDER } from './categories';
import { addDays } from './formatters';

export const DIAS_DO_RESUMO = 31;
const FAR_PAST = '2020-01-01';

export function montarResumoCentral({ transactions, wallets, config, hoje }) {
  const fim = addDays(hoje, DIAS_DO_RESUMO - 1);
  const ocorrencias = transactions.flatMap(tx => expandOccurrences(tx, FAR_PAST, fim));

  let saldo = (wallets || []).reduce((s, w) => s + (w.saldoInicial || 0), 0);
  const porDia = {};
  for (const o of ocorrencias) {
    if (o.date < hoje) saldo += o.sinal * o.valor;
    else porDia[o.date] = (porDia[o.date] || 0) + o.sinal * o.valor;
  }
  const saldos = [];
  for (let data = hoje; data <= fim; data = addDays(data, 1)) {
    saldo += porDia[data] || 0;
    saldos.push({ data, saldo: centavos(saldo) });
  }

  // "Gasto diário" é estimativa, não conta a pagar (mesma regra do card Próximas Contas).
  const contas = ocorrencias
    .filter(o => o.date >= hoje && o.sinal < 0 && o.tx.tipo !== 'diario')
    .map(o => ({ data: o.date, descricao: o.tx.descricao || 'Despesa', valor: centavos(o.valor) }))
    .sort((a, b) => a.data.localeCompare(b.data) || b.valor - a.valor)
    .slice(0, 150);

  const mes = hoje.slice(0, 7);
  const ultimoDia = new Date(Number(mes.slice(0, 4)), Number(mes.slice(5, 7)), 0).getDate();
  const gasto = expandGastos(transactions, `${mes}-01`, `${mes}-${String(ultimoDia).padStart(2, '0')}`)
    .filter(e => CATEGORY_ORDER.includes(e.categoria))
    .reduce((s, e) => s + e.valor, 0);

  return {
    versaoDoResumo: 1,
    saldos,
    contas,
    orcamento: { mes, gasto: centavos(gasto), total: config?.rendaMensal || 0 },
    investido: centavos(totalInvestidoAte(transactions, hoje)),
  };
}

const centavos = v => Math.round(v * 100) / 100;
