import { describe, it, expect } from 'vitest';
import { montarResumoCentral } from '../resumoCentral';
import { calcSaldo } from '../projectionCalc';
import { addDays, todayStr } from '../formatters';

const hoje = todayStr();
const tx = (dados) => ({ id: dados.descricao, frequencia: 'unico', tipo: 'saida', ...dados });
const transactions = [
  tx({ descricao: 'Salário', tipo: 'entrada', frequencia: 'mensal', valor: 5000, dataInicio: addDays(hoje, -100) }),
  tx({ descricao: 'Aluguel', frequencia: 'mensal', valor: 1500.5, dataInicio: addDays(hoje, -90), categoria: 'essencial' }),
  tx({ descricao: 'Mercado', tipo: 'diario', frequencia: 'diario', valor: 40, dataInicio: addDays(hoje, -10) }),
  tx({ descricao: 'Curso', frequencia: 'semanal', valor: 100, dataInicio: addDays(hoje, -30), exclusoes: [addDays(hoje, -2)] }),
  tx({ descricao: 'Fatura', tipo: 'cartao', valor: 300, dataInicio: addDays(hoje, 3), itens: [{ descricao: 'TV', valor: 300, isParcelado: true, parcelaAtual: 1, totalParcelas: 4 }] }),
  tx({ descricao: 'Aporte', tipo: 'investimento', valor: 200, dataInicio: addDays(hoje, -5) }),
];
const wallets = [{ saldoInicial: 750 }];
const resumo = montarResumoCentral({ transactions, wallets, config: { rendaMensal: 6000 }, hoje });

describe('resumo do painel', () => {
  it('o saldo de cada dia é o mesmo "Saldo Global" da Home', () => {
    expect(resumo.saldos).toHaveLength(31);
    for (const { data, saldo } of resumo.saldos) {
      expect(saldo).toBeCloseTo(calcSaldo(transactions, '2020-01-01', data) + 750, 2);
    }
  });

  it('as contas não incluem gasto diário nem entradas', () => {
    const nomes = new Set(resumo.contas.map(c => c.descricao));
    expect(nomes.has('Mercado')).toBe(false);
    expect(nomes.has('Salário')).toBe(false);
    expect(nomes.has('Curso')).toBe(true);
    expect(resumo.contas.every(c => c.data >= hoje)).toBe(true);
  });

  it('leva o investido e a renda do mês', () => {
    expect(resumo.investido).toBe(200);
    expect(resumo.orcamento.total).toBe(6000);
    expect(resumo.orcamento.mes).toBe(hoje.slice(0, 7));
  });
});
