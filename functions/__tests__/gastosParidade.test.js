import { describe, it, expect } from 'vitest'
import { createRequire } from 'node:module'
import { expandGastos } from '../../src/utils/gastos'

const require = createRequire(import.meta.url)
const { expandGastosBot } = require('../lib/motor/gastos')
const { computeSpentByCategory, collectMonthExpenses } = require('../lib/motor/competencia')

/** O gasto por SAÍDA DA CONTA tem de ser igual no app e no bot (mesmos cenários nos dois motores). */
const forma = (ev) => ev.map(e => ({ date: e.date, valor: e.valor, categoria: e.categoria, tag: e.tag, descricao: e.descricao, tipo: e.tipo, parcela: e.parcela, projetada: e.projetada }))

const fatura = (id, venc, itens, extra = {}) => ({
  id, tipo: 'cartao', frequencia: 'unico', cartaoId: 'c1', descricao: `Fatura ${id}`, dataInicio: venc,
  valor: itens.reduce((s, i) => s + i.valor, 0), itens, ...extra,
})
const item = (descricao, valor, categoria, dataCompra, extra = {}) => ({ descricao, valor, categoria, dataCompra, ...extra })
const tx = (id, tipo, valor, dataInicio, extra = {}) => ({ id, tipo, valor, dataInicio, frequencia: 'unico', descricao: id, ...extra })

const CENARIOS = [
  [fatura('a', '2026-12-10', [item('Mercado', 300, 'custos_fixos', '2026-11-15'), item('Jantar', 150, 'prazeres', '2026-11-28')])],
  [fatura('b', '2026-12-10', [item('TV', 300, 'conforto', '2026-11-20', { isParcelado: true, parcelaAtual: 1, totalParcelas: 4 })])],
  [fatura('c', '2026-12-03', [item('Mercado', 300, 'custos_fixos', '2026-11-15')], { valor: 345.5, conferido: true })], // paga com juros
  [fatura('d', '2026-12-10', [item('X', 100, 'conforto', '2026-11-01')], { exclusoes: ['2026-12-10'] })],
  [fatura('e', '2026-11-10', [item('Y', 90, 'prazeres', '2026-10-05', { isParcelado: true, parcelaAtual: 2, totalParcelas: 3 })], { dataFim: '2026-11-30' })],
  [tx('m1', 'saida', 200, '2026-12-05', { categoria: 'custos_fixos', tag: 'mercado' }), tx('ap', 'investimento', 700, '2026-12-06'), tx('s', 'entrada', 5000, '2026-12-01')],
  [tx('alu', 'saida', 1800, '2026-09-08', { frequencia: 'mensal', categoria: 'custos_fixos' }), tx('sem', 'saida', 80, '2026-11-01', { frequencia: 'semanal', categoria: 'prazeres' })],
  [tx('rg', 'entrada', 400, '2026-12-07', { resgate: true }), tx('aj', 'investimento', 80, '2026-12-08', { ajuste: true }), fatura('f', '2026-12-20', [item('Z', 50, null, '2026-12-01')])],
]
const MESES = [['2026-10-01', '2026-10-31'], ['2026-11-01', '2026-11-30'], ['2026-12-01', '2026-12-31'], ['2027-01-01', '2027-01-31'], ['2027-02-01', '2027-02-28']]

describe('app × bot: gasto por saída da conta', () => {
  CENARIOS.forEach((txs, i) => {
    MESES.forEach(([de, ate]) => {
      it(`cenário ${i + 1} · ${de.slice(0, 7)}`, () => {
        expect(forma(expandGastosBot(txs, de, ate))).toEqual(forma(expandGastos(txs, de, ate)))
      })
    })
  })

  it('os totais por categoria e a lista do mês do bot seguem o mesmo motor (fatura vence em dezembro: novembro 0)', () => {
    const txs = CENARIOS[0]
    const nov = computeSpentByCategory(txs, '2026-11')
    const dez = computeSpentByCategory(txs, '2026-12')
    expect(Object.values(nov).reduce((s, v) => s + v, 0)).toBe(0)
    expect(dez.custos_fixos).toBe(300)
    expect(dez.prazeres).toBe(150)
    expect(collectMonthExpenses(txs, '2026-12').map(e => e.valor).sort((a, b) => a - b)).toEqual([150, 300])
  })
})
