import { describe, it, expect } from 'vitest'
import { periodoAnterior, statsDoPeriodo, variacao, compararPeriodos } from '../resumoPainel'

const ent = (id, valor, dataInicio) => ({ id, tipo: 'entrada', frequencia: 'unico', descricao: 'Salário', valor, dataInicio })
const sai = (id, valor, dataInicio, extra = {}) => ({ id, tipo: 'saida', frequencia: 'unico', descricao: id, valor, dataInicio, categoria: 'prazeres', ...extra })

describe('periodoAnterior', () => {
  it('mês inteiro → mês anterior inteiro (inclusive virada de ano e fevereiro)', () => {
    expect(periodoAnterior('2026-12-01', '2026-12-31')).toMatchObject({ from: '2026-11-01', to: '2026-11-30' })
    expect(periodoAnterior('2026-01-01', '2026-01-31')).toMatchObject({ from: '2025-12-01', to: '2025-12-31' })
    expect(periodoAnterior('2026-03-01', '2026-03-31')).toMatchObject({ from: '2026-02-01', to: '2026-02-28' })
  })
  it('3 meses e ano inteiro → os mesmos N meses antes', () => {
    expect(periodoAnterior('2026-10-01', '2026-12-31')).toMatchObject({ from: '2026-07-01', to: '2026-09-30' })
    expect(periodoAnterior('2026-01-01', '2026-12-31')).toMatchObject({ from: '2025-01-01', to: '2025-12-31' })
  })
  it('intervalo livre → mesma quantidade de dias imediatamente antes', () => {
    expect(periodoAnterior('2026-12-10', '2026-12-19')).toMatchObject({ from: '2026-11-30', to: '2026-12-09' })
  })
})

describe('statsDoPeriodo', () => {
  const lista = [
    ent('s', 5000, '2026-12-05'),
    sai('mercado', 600, '2026-12-10'),
    sai('cinema', 100, '2026-12-20'),
    { id: 'ap', tipo: 'investimento', frequencia: 'unico', descricao: 'Aporte', valor: 700, dataInicio: '2026-12-06', categoria: 'liberdade' },
    { id: 'rg', tipo: 'entrada', resgate: true, frequencia: 'unico', descricao: 'Resgate', valor: 999, dataInicio: '2026-12-07' },
  ]
  it('receita sem resgate, gasto sem aporte, resultado, poupança, média por dia e maior gasto', () => {
    const s = statsDoPeriodo(lista, '2026-12-01', '2026-12-31')
    expect(s.entradas).toBe(5000)
    expect(s.gastos).toBe(700)
    expect(s.investido).toBe(700)
    expect(s.liquido).toBe(4300)
    expect(Math.round(s.taxaPoupanca)).toBe(86)
    expect(s.mediaDiaria).toBeCloseTo(700 / 31, 5)
    expect(s.maiorGasto).toMatchObject({ descricao: 'mercado', valor: 600 })
  })
  it('sem receita: taxa de poupança é null; sem lançamentos: zeros e sem maior gasto', () => {
    expect(statsDoPeriodo([sai('a', 10, '2026-12-02')], '2026-12-01', '2026-12-31').taxaPoupanca).toBeNull()
    const v = statsDoPeriodo([], '2026-12-01', '2026-12-31')
    expect(v).toMatchObject({ entradas: 0, gastos: 0, liquido: 0, maiorGasto: null })
  })
})

describe('variacao e compararPeriodos', () => {
  it('direção e percentual; base zero não tem %', () => {
    expect(variacao(120, 100)).toEqual({ delta: 20, pct: 20, direcao: 'sobe' })
    expect(variacao(80, 100)).toEqual({ delta: -20, pct: -20, direcao: 'desce' })
    expect(variacao(100, 100).direcao).toBe('igual')
    expect(variacao(50, 0)).toMatchObject({ pct: null, direcao: 'sobe' })
  })
  it('compara dezembro com novembro', () => {
    const lista = [ent('s1', 5000, '2026-11-05'), ent('s2', 5000, '2026-12-05'), sai('a', 400, '2026-11-10'), sai('b', 500, '2026-12-10')]
    const c = compararPeriodos(lista, '2026-12-01', '2026-12-31')
    expect(c.periodoAnterior).toMatchObject({ from: '2026-11-01', to: '2026-11-30' })
    expect(c.gastos).toEqual({ delta: 100, pct: 25, direcao: 'sobe' })
    expect(c.entradas.direcao).toBe('igual')
    expect(c.liquido.direcao).toBe('desce')
  })
})
