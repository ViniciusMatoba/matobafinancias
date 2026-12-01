import { describe, it, expect } from 'vitest'
import { itensPorOrigem, investidoPorOrigem } from '../classesInvestimento'

const ap = (id, descricao, valor, dataInicio, extra = {}) => ({ id, tipo: 'investimento', descricao, valor, dataInicio, frequencia: 'unico', ...extra })
const HOJE = '2026-12-01'

describe('itensPorOrigem', () => {
  const lista = [
    ap('a', 'Compra PETR4', 500, '2026-09-01', { classeInvestimento: 'acoes' }),
    ap('b', 'compra petr4', 300, '2026-10-01', { classeInvestimento: 'acoes' }),
    ap('c', 'Tesouro Selic', 1000, '2026-10-05', { classeInvestimento: 'renda_fixa' }),
    ap('r', 'Reserva', 700, '2026-10-06', { metaId: 'g1' }),
    { id: 'rg', tipo: 'entrada', resgate: true, descricao: 'Resgate ações', valor: 200, dataInicio: '2026-11-01', frequencia: 'unico', classeInvestimento: 'acoes' },
    { id: 'aj', tipo: 'investimento', ajuste: true, descricao: 'Atualização', valor: 50, dataInicio: '2026-11-15', frequencia: 'unico', classeInvestimento: 'acoes' },
    ap('fut', 'Futuro', 999, '2027-03-01', { classeInvestimento: 'acoes' }),
  ]

  it('agrupa por descrição (sem caixa), com resgate subtraindo e rendimento em linha própria', () => {
    const r = itensPorOrigem(lista, HOJE, 'g1')
    const acoes = r.acoes.map(i => [i.descricao, i.total])
    expect(acoes).toContainEqual(['Compra PETR4', 800])
    expect(acoes).toContainEqual(['Resgate ações', -200])
    expect(acoes).toContainEqual(['Rendimentos e ajustes de valor', 50])
    expect(r.renda_fixa).toHaveLength(1)
    expect(r.reserva[0]).toMatchObject({ descricao: 'Reserva', total: 700 })
  })

  it('a soma das linhas de cada origem é igual ao investido por origem (e ignora o futuro)', () => {
    const itens = itensPorOrigem(lista, HOJE, 'g1')
    const totais = investidoPorOrigem(lista, HOJE, 'g1')
    for (const id of Object.keys(totais)) {
      const soma = (itens[id] || []).reduce((s, i) => s + i.total, 0)
      expect(Math.round(soma * 100) / 100).toBe(Math.round(totais[id] * 100) / 100)
    }
  })

  it('sem lançamentos devolve vazio', () => {
    expect(itensPorOrigem([], HOJE)).toEqual({})
    expect(itensPorOrigem(undefined, HOJE)).toEqual({})
  })
})

import { caixinhaSemVinculo } from '../classesInvestimento'
import { reservaDaCaixinha } from '../caixinha'

describe('caixinhaSemVinculo', () => {
  const goals = [{ id: 'g1', nome: 'Reserva' }]
  const base = [ap('x', 'Caixinha banco', 2000, '2026-11-01', { classeInvestimento: 'caixinha' })]

  it('soma o que é classe caixinha e não está ligado a uma caixinha criada', () => {
    const r = caixinhaSemVinculo({ transactions: [...base, ap('y', 'Ação', 500, '2026-11-01', { classeInvestimento: 'acoes' })], goals, hoje: HOJE })
    expect(r).toEqual({ valor: 2000, ids: ['x'] })
  })

  it('depois de vincular (metaId) sai da lista e passa a contar na reserva', () => {
    const vinculado = base.map(t => ({ ...t, metaId: 'g1' }))
    expect(caixinhaSemVinculo({ transactions: vinculado, goals, hoje: HOJE })).toEqual({ valor: 0, ids: [] })
    expect(reservaDaCaixinha(vinculado, goals, 'g1')).toBe(2000)
    expect(reservaDaCaixinha(base, goals, 'g1')).toBe(0)
  })

  it('ignora lançamento futuro no valor e metaId de caixinha que não existe mais conta como sem vínculo', () => {
    const t = [ap('f', 'Futuro', 900, '2027-05-01', { classeInvestimento: 'caixinha' }), ap('o', 'Órfão', 100, '2026-10-01', { classeInvestimento: 'caixinha', metaId: 'apagada' })]
    expect(caixinhaSemVinculo({ transactions: t, goals, hoje: HOJE }).valor).toBe(100)
  })
})
