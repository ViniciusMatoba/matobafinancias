import { describe, it, expect } from 'vitest'
import { mesDoOrcamento, rotuloMesOrcamento } from '../orcamentoMes'
import { expandGastos } from '../gastos'

/** O card "Orçamento do mês" mostra o mês INTEIRO da data navegada na Home (não o de hoje). */
describe('mesDoOrcamento', () => {
  it('30/11 é novembro e 01/12 é dezembro (a virada do mês acontece junto com a data)', () => {
    expect(mesDoOrcamento('2026-11-30')).toBe('2026-11')
    expect(mesDoOrcamento('2026-12-01')).toBe('2026-12')
  })
  it('virada de ano e datas vazias', () => {
    expect(mesDoOrcamento('2026-12-31')).toBe('2026-12')
    expect(mesDoOrcamento('2027-01-01')).toBe('2027-01')
    expect(mesDoOrcamento('')).toBe('')
    expect(mesDoOrcamento(undefined)).toBe('')
  })
})

describe('rotuloMesOrcamento', () => {
  it('nome do mês em português com o ano', () => {
    expect(rotuloMesOrcamento('2026-11')).toBe('novembro/2026')
    expect(rotuloMesOrcamento('2027-03')).toBe('março/2027')
    expect(rotuloMesOrcamento('2026-12')).toBe('dezembro/2026')
  })
  it('mês inválido devolve vazio (o título cai no texto padrão)', () => {
    expect(rotuloMesOrcamento('')).toBe('')
    expect(rotuloMesOrcamento('2026-13')).toBe('')
    expect(rotuloMesOrcamento('2026-00')).toBe('')
    expect(rotuloMesOrcamento('abc')).toBe('')
  })
})

describe('o gasto muda com o mês da data navegada', () => {
  const lista = [
    { id: 'a', tipo: 'saida', frequencia: 'unico', dataInicio: '2026-11-20', valor: 300, descricao: 'Mercado', categoria: 'custos_fixos' },
    { id: 'b', tipo: 'saida', frequencia: 'unico', dataInicio: '2026-12-05', valor: 500, descricao: 'Luz', categoria: 'custos_fixos' },
  ]
  const total = (mes) => expandGastos(lista, `${mes}-01`, `${mes}-31`).reduce((s, e) => s + e.valor, 0)

  it('voltar de 01/12 para 30/11 troca dezembro por novembro', () => {
    expect(total(mesDoOrcamento('2026-12-01'))).toBe(500)
    expect(total(mesDoOrcamento('2026-11-30'))).toBe(300)
  })
})
