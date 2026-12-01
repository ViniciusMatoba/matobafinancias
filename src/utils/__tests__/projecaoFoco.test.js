import { describe, it, expect } from 'vitest'
import { offsetDoMes, estadoInicialDoFoco } from '../projecaoFoco'

/** A Projeção abre no mês da data clicada na verificação de duplicidades. */
describe('offsetDoMes', () => {
  it('mês atual, próximos e anteriores', () => {
    expect(offsetDoMes('2026-12-15', '2026-12-01')).toBe(0)
    expect(offsetDoMes('2027-01-10', '2026-12-01')).toBe(1)
    expect(offsetDoMes('2026-11-30', '2026-12-01')).toBe(-1)
  })
  it('atravessa o ano', () => {
    expect(offsetDoMes('2028-02-29', '2026-12-31')).toBe(14)
    expect(offsetDoMes('2025-12-01', '2026-01-15')).toBe(-1)
  })
  it('data inválida ou vazia devolve null', () => {
    expect(offsetDoMes('', '2026-12-01')).toBeNull()
    expect(offsetDoMes(undefined, '2026-12-01')).toBeNull()
    expect(offsetDoMes('2026-12', '2026-12-01')).toBeNull()
    expect(offsetDoMes('2026-12-01', 'x')).toBeNull()
  })
})

describe('estadoInicialDoFoco', () => {
  it('abre o mês certo com o dia expandido', () => {
    expect(estadoInicialDoFoco({ date: '2027-02-10' }, '2026-12-01')).toEqual({
      monthOffset: 2, date: '2027-02-10', motivo: 'duplicidade', expanded: { '2027-02-10': true },
    })
    expect(estadoInicialDoFoco({ date: '2027-02-10', motivo: 'vinculo' }, '2026-12-01').motivo).toBe('vinculo')
  })
  it('sem foco ou com data inválida a Projeção abre normal', () => {
    expect(estadoInicialDoFoco(null, '2026-12-01')).toBeNull()
    expect(estadoInicialDoFoco({}, '2026-12-01')).toBeNull()
    expect(estadoInicialDoFoco({ date: 'abc' }, '2026-12-01')).toBeNull()
  })
})
