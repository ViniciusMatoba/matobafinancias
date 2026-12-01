import { describe, it, expect } from 'vitest'
import { diagnosticoDaFatura, vencimentoNoMes } from '../diagnosticoFatura'

const CARD = { id: 'c1', nome: 'Nubank', diaVencimento: 10, diaFechamento: 3, limite: 5000 }
const fat = (id, dataInicio, valor, extra = {}) => ({ id, tipo: 'cartao', frequencia: 'unico', cartaoId: 'c1', descricao: 'Fatura', dataInicio, valor, ...extra })
const HOJE = '2026-12-01' // ciclo atual: vence 10/12

describe('vencimentoNoMes', () => {
  it('usa o dia do cartão e respeita meses curtos', () => {
    expect(vencimentoNoMes(CARD, '2026-12-05')).toBe('2026-12-10')
    expect(vencimentoNoMes({ diaVencimento: 31 }, '2027-02-03')).toBe('2027-02-28')
    expect(vencimentoNoMes({ diaVencimento: 31 }, '2028-02-03')).toBe('2028-02-29')
  })
})

describe('diagnosticoDaFatura (por ciclo)', () => {
  it('fatura no ciclo atual entra na atual; a do mês seguinte é futura', () => {
    const d = diagnosticoDaFatura(CARD, [fat('a', '2026-12-10', 400), fat('b', '2027-01-10', 300)], HOJE)
    expect(d.vencimento).toBe('2026-12-10')
    expect(d.faturaAtual).toBe(400)
    expect(d.linhas.map(l => [l.tx.id, l.status])).toEqual([['a', 'atual'], ['b', 'futura']])
    expect(d.foraDoVencimento).toEqual([])
  })

  it('fatura em outro dia do ciclo entra na atual, mas é apontada como fora do dia de vencimento', () => {
    const d = diagnosticoDaFatura(CARD, [fat('a', '2026-12-05', 400)], HOJE)
    expect(d.faturaAtual).toBe(400)
    expect(d.linhas[0]).toMatchObject({ status: 'atual', foraDoDia: true, esperado: '2026-12-10' })
    expect(d.foraDoVencimento).toHaveLength(1)
  })

  it('fatura paga/conferida aparece como paga, não entra e não é apontada', () => {
    const d = diagnosticoDaFatura(CARD, [fat('a', '2026-12-05', 400, { conferido: true })], HOJE)
    expect(d.faturaAtual).toBe(0)
    expect(d.linhas[0].status).toBe('paga')
    expect(d.foraDoVencimento).toEqual([])
  })

  it('só olha faturas deste cartão', () => {
    const d = diagnosticoDaFatura(CARD, [fat('a', '2026-12-10', 400, { cartaoId: 'c2' }), fat('b', '2026-12-10', 100, { cartaoId: undefined })], HOJE)
    expect(d.linhas).toEqual([])
    expect(d.faturaAtual).toBe(0)
  })

  it('o total do diagnóstico bate com o do resumo do cartão', () => {
    expect(diagnosticoDaFatura(CARD, [fat('a', '2026-12-10', 400), fat('b', '2026-12-10', 150)], HOJE).faturaAtual).toBe(550)
  })

  it('sem lançamentos não quebra', () => {
    expect(diagnosticoDaFatura(CARD, [], HOJE).linhas).toEqual([])
    expect(diagnosticoDaFatura(CARD, undefined, HOJE).faturaAtual).toBe(0)
  })
})
