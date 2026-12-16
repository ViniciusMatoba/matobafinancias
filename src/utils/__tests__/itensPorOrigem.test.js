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

import { investidoSemCaixinha, atualizacoesParaCaixinha, atualizacoesDeOcultar } from '../classesInvestimento'
import { reservaDaCaixinha } from '../caixinha'
import { totalInvestidoAte } from '../investido'

describe('mover investido para a caixinha', () => {
  const goals = [{ id: 'g1', nome: 'Reserva' }]
  const base = [
    ap('x', 'Aporte sem classe', 500, '2026-11-20'),
    ap('y', 'CDB', 300, '2026-11-01', { classeInvestimento: 'renda_fixa' }),
    ap('z', 'Já na caixinha', 2000, '2026-10-01', { metaId: 'g1' }),
    ap('f', 'Futuro', 900, '2027-05-01'),
  ]

  it('lista qualquer classe (ou sem classe) fora de caixinha, sem os futuros', () => {
    const r = investidoSemCaixinha({ transactions: base, goals, hoje: HOJE })
    expect(r.itens.map(i => i.id)).toEqual(['x', 'y'])
    expect(r.total).toBe(800)
  })

  it('mover soma ao saldo da caixinha e não muda o total investido', () => {
    const upd = Object.fromEntries(atualizacoesParaCaixinha(['x', 'y'], 'g1').map(u => [u.id, u.data]))
    const depois = base.map(t => ({ ...t, ...upd[t.id] }))
    expect(reservaDaCaixinha(depois, goals, 'g1')).toBe(2800)
    expect(totalInvestidoAte(depois, HOJE)).toBe(totalInvestidoAte(base, HOJE))
    expect(investidoSemCaixinha({ transactions: depois, goals, hoje: HOJE }).itens).toEqual([])
  })

  it('ocultar só tira da lista: total investido igual e dá para mostrar de novo', () => {
    const aplica = (lista, ups) => lista.map(t => ({ ...t, ...ups.find(u => u.id === t.id)?.data }))
    const oculto = aplica(base, atualizacoesDeOcultar(['x', 'y']))
    const r = investidoSemCaixinha({ transactions: oculto, goals, hoje: HOJE })
    expect(r.itens).toEqual([])
    expect(r.ocultos.map(i => i.id)).toEqual(['x', 'y'])
    expect(totalInvestidoAte(oculto, HOJE)).toBe(totalInvestidoAte(base, HOJE))
    expect(investidoSemCaixinha({ transactions: aplica(oculto, atualizacoesDeOcultar(['x'], false)), goals, hoje: HOJE }).itens.map(i => i.id)).toEqual(['x'])
  })

  it('metaId de caixinha apagada conta como fora de caixinha', () => {
    expect(investidoSemCaixinha({ transactions: [ap('o', 'Órfão', 100, '2026-10-01', { metaId: 'apagada' })], goals, hoje: HOJE }).total).toBe(100)
  })
})
