import { describe, it, expect } from 'vitest'
import { faturasEmAbertoNoPassado, lerValorPago, planoDePagamentoFatura } from '../faturasPagasCartao'
import { calcSaldo } from '../projectionCalc'
import { resumoDoCartao } from '../resumoCartao'

const CARD = { id: 'c1', nome: 'Nubank', diaVencimento: 10, limite: 5000 }
const fat = (id, dataInicio, valor, extra = {}) => ({ id, tipo: 'cartao', frequencia: 'unico', cartaoId: 'c1', descricao: 'Fatura Nubank', dataInicio, valor, ...extra })
const HOJE = '2026-12-01'

describe('faturasEmAbertoNoPassado', () => {
  it('lista só as não pagas que já venceram (até hoje), da mais antiga para a mais nova', () => {
    const r = faturasEmAbertoNoPassado(CARD, [
      fat('novo', '2026-10-10', 300),
      fat('velho', '2026-08-10', 200),
      fat('pago', '2026-09-10', 100, { conferido: true }),
      fat('futuro', '2026-12-10', 999),
    ], HOJE)
    expect(r.map(x => x.tx.id)).toEqual(['velho', 'novo'])
    expect(r[0]).toMatchObject({ date: '2026-08-10', valor: 200, virtual: false })
  })

  it('só do cartão escolhido e só de tipo cartão', () => {
    const r = faturasEmAbertoNoPassado(CARD, [
      fat('a', '2026-10-10', 300, { cartaoId: 'c2' }),
      fat('b', '2026-10-10', 300, { cartaoId: undefined }),
      { id: 'c', tipo: 'saida', frequencia: 'unico', cartaoId: 'c1', descricao: 'x', dataInicio: '2026-10-10', valor: 5 },
    ], HOJE)
    expect(r).toEqual([])
  })

  it('parcela projetada no passado entra como virtual (precisa do caminho de pagamento da projeção)', () => {
    const origem = fat('o', '2026-09-10', 100, { itens: [{ descricao: 'TV', valor: 100, isParcelado: true, parcelaAtual: 1, totalParcelas: 4, categoria: 'conforto' }] })
    const r = faturasEmAbertoNoPassado(CARD, [origem], HOJE)
    expect(r.map(x => [x.date, x.virtual])).toEqual([['2026-09-10', false], ['2026-10-10', true], ['2026-11-10', true]])
    expect(r[1].tx.id).toBe('o-proj-1')
  })

  it('fatura que vence hoje entra; sem lançamentos devolve vazio', () => {
    expect(faturasEmAbertoNoPassado(CARD, [fat('h', HOJE, 50)], HOJE)).toHaveLength(1)
    expect(faturasEmAbertoNoPassado(CARD, [], HOJE)).toEqual([])
    expect(faturasEmAbertoNoPassado(CARD, undefined, HOJE)).toEqual([])
  })
})

/** O pagamento NÃO pode debitar a conta de novo: o saldo antes e depois (mesma data e valor) é idêntico. */
describe('planoDePagamentoFatura não debita de novo', () => {
  const aplicar = (transactions, plano) => {
    let lista = transactions.map(t => {
      const u = plano.updates.find(x => x.id === t.id)
      return u ? { ...t, ...u.data } : t
    })
    lista = [...lista, ...plano.adds.map((d, i) => ({ id: `novo${i}`, ...d }))]
    return lista
  }
  const saldo = (lista) => calcSaldo(lista, '2000-01-01', HOJE)
  const salario = { id: 's', tipo: 'entrada', frequencia: 'unico', dataInicio: '2026-01-05', valor: 10000, descricao: 'Salário' }

  it('fatura real: mesma data e valor → saldo idêntico, e nenhum lançamento novo', () => {
    const lista = [salario, fat('f', '2026-10-10', 300)]
    const [alvo] = faturasEmAbertoNoPassado(CARD, lista, HOJE)
    const plano = planoDePagamentoFatura(alvo.item, alvo.date, { paymentDate: alvo.date, valor: alvo.valor }, lista)
    expect(plano.adds).toEqual([])
    const depois = aplicar(lista, plano)
    expect(saldo(depois)).toBe(saldo(lista))
    expect(depois.find(t => t.id === 'f').conferido).toBe(true)
    expect(faturasEmAbertoNoPassado(CARD, depois, HOJE)).toEqual([])
  })

  it('parcela projetada: a projeção sai do original e entra UM pagamento no lugar → saldo idêntico', () => {
    const origem = fat('o', '2026-09-10', 100, { itens: [{ descricao: 'TV', valor: 100, isParcelado: true, parcelaAtual: 1, totalParcelas: 4, categoria: 'conforto' }] })
    const lista = [salario, { ...origem, conferido: true }]
    const projetada = faturasEmAbertoNoPassado(CARD, lista, HOJE).find(x => x.virtual && x.date === '2026-10-10')
    const plano = planoDePagamentoFatura(projetada.item, projetada.date, { paymentDate: projetada.date, valor: projetada.valor }, lista)
    expect(plano.adds).toHaveLength(1)
    const depois = aplicar(lista, plano)
    expect(saldo(depois)).toBe(saldo(lista))
    // não aparece mais como pendente e não ficou em dobro
    expect(faturasEmAbertoNoPassado(CARD, depois, HOJE).map(x => x.date)).toEqual(['2026-11-10'])
  })

  it('ao marcar como paga, o total utilizado do cartão baixa pelo valor da fatura e o saldo não muda', () => {
    const lista = [salario, fat('f', '2026-10-10', 300), fat('g', '2026-12-10', 400)]
    const antes = resumoDoCartao(CARD, lista, HOJE)
    const [alvo] = faturasEmAbertoNoPassado(CARD, lista, HOJE)
    const depois = aplicar(lista, planoDePagamentoFatura(alvo.item, alvo.date, { paymentDate: alvo.date, valor: alvo.valor }, lista))
    const rDepois = resumoDoCartao(CARD, depois, HOJE)
    expect(antes.utilizado - rDepois.utilizado).toBe(300)
    expect(rDepois.disponivel - antes.disponivel).toBe(300)
    expect(saldo(depois)).toBe(saldo(lista))
  })

  it('parcela projetada paga: libera só aquela parcela do limite', () => {
    const origem = fat('o', '2026-09-10', 100, { conferido: true, limite: undefined, itens: [{ descricao: 'TV', valor: 100, isParcelado: true, parcelaAtual: 1, totalParcelas: 4, categoria: 'conforto' }] })
    const lista = [salario, origem]
    const antes = resumoDoCartao(CARD, lista, HOJE)
    const projetada = faturasEmAbertoNoPassado(CARD, lista, HOJE).find(x => x.virtual && x.date === '2026-10-10')
    const depois = aplicar(lista, planoDePagamentoFatura(projetada.item, projetada.date, { paymentDate: projetada.date, valor: projetada.valor }, lista))
    expect(antes.utilizado - resumoDoCartao(CARD, depois, HOJE).utilizado).toBe(100)
  })

  it('só mudar o valor corrige a diferença (não soma o valor inteiro de novo)', () => {
    const lista = [salario, fat('f', '2026-10-10', 300)]
    const [alvo] = faturasEmAbertoNoPassado(CARD, lista, HOJE)
    const depois = aplicar(lista, planoDePagamentoFatura(alvo.item, alvo.date, { paymentDate: alvo.date, valor: 320 }, lista))
    expect(saldo(depois)).toBe(saldo(lista) - 20)
  })

  it('parcela projetada sem o lançamento de origem: não faz nada (null)', () => {
    const item = { tx: { id: 'sumiu-proj-1', tipo: 'cartao' }, valor: 10 }
    expect(planoDePagamentoFatura(item, '2026-10-10', { paymentDate: '2026-10-10', valor: 10 }, [])).toBeNull()
  })
})

describe('lerValorPago', () => {
  it('aceita vírgula, ponto e milhar', () => {
    expect(lerValorPago('1234,56')).toBe(1234.56)
    expect(lerValorPago('1234.56')).toBe(1234.56)
    expect(lerValorPago('1.234,56')).toBe(1234.56)
    expect(lerValorPago(200)).toBe(200)
  })
  it('vazio, zero ou inválido viram 0', () => {
    expect(lerValorPago('')).toBe(0)
    expect(lerValorPago('0')).toBe(0)
    expect(lerValorPago('abc')).toBe(0)
    expect(lerValorPago(undefined)).toBe(0)
  })
})
