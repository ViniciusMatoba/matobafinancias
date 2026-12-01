import { describe, it, expect } from 'vitest'
import { resumoDoCartao } from '../resumoCartao'

const CARD = { id: 'c1', nome: 'Nubank', diaVencimento: 10, diaFechamento: 3, limite: 5000 }
const fat = (id, dataInicio, valor, extra = {}) => ({ id, tipo: 'cartao', frequencia: 'unico', cartaoId: 'c1', descricao: 'Fatura', dataInicio, valor, ...extra })
const HOJE = '2026-12-01' // ciclo atual: vence 10/12 (a partir de 10/11)

describe('resumoDoCartao', () => {
  it('fatura atual, futuro e utilizado somam; disponível = limite − utilizado', () => {
    const r = resumoDoCartao(CARD, [fat('a', '2026-12-10', 400), fat('b', '2027-01-10', 300), fat('c', '2027-02-10', 100)], HOJE)
    expect(r).toMatchObject({ vencimento: '2026-12-10', faturaAtual: 400, futuro: 400, emAtraso: 0, utilizado: 800, disponivel: 4200, pctUsado: 16 })
  })

  it('compra parcelada: as parcelas restantes entram no utilizado e no futuro', () => {
    const f = fat('p', '2026-12-10', 200, { itens: [{ descricao: 'TV', valor: 200, isParcelado: true, parcelaAtual: 1, totalParcelas: 4, categoria: 'conforto' }] })
    const r = resumoDoCartao(CARD, [f], HOJE)
    expect(r.faturaAtual).toBe(200)
    expect(r.futuro).toBe(600)       // parcelas 2, 3 e 4
    expect(r.utilizado).toBe(800)
    expect(r.disponivel).toBe(4200)
  })

  it('fatura em outro dia do ciclo (não no vencimento) AINDA aparece na fatura atual', () => {
    const r = resumoDoCartao(CARD, [fat('a', '2026-12-05', 400)], HOJE)
    expect(r.faturaAtual).toBe(400)
    expect(r.utilizado).toBe(400)
  })

  it('fatura paga/conferida não conta', () => {
    const r = resumoDoCartao(CARD, [fat('a', '2026-12-10', 400, { conferido: true }), fat('b', '2027-01-10', 100)], HOJE)
    expect(r.faturaAtual).toBe(0)
    expect(r.utilizado).toBe(100)
  })

  it('só do próprio cartão; cartaoVinculo também conta', () => {
    const r = resumoDoCartao(CARD, [
      fat('a', '2026-12-10', 400, { cartaoId: 'c2' }),
      { id: 'v', tipo: 'saida', frequencia: 'unico', cartaoVinculo: 'c1', dataInicio: '2026-12-10', valor: 50 },
    ], HOJE)
    expect(r.utilizado).toBe(50)
  })

  it('fatura vencida e não paga fica em atraso (faz parte do utilizado)', () => {
    const r = resumoDoCartao(CARD, [fat('velha', '2026-09-10', 300), fat('atual', '2026-12-10', 100)], HOJE)
    expect(r.emAtraso).toBe(300)
    expect(r.faturaAtual).toBe(100)
    expect(r.utilizado).toBe(400)
  })

  it('utilizado acima do limite: disponível 0 e estourou', () => {
    const r = resumoDoCartao({ ...CARD, limite: 500 }, [fat('a', '2026-12-10', 400), fat('b', '2027-01-10', 300)], HOJE)
    expect(r.disponivel).toBe(0)
    expect(r.estourou).toBe(true)
    expect(r.pctUsado).toBe(100)
  })

  it('fatura recorrente mensal: só o ciclo atual conta; os meses futuros ainda não usaram limite', () => {
    const r = resumoDoCartao(CARD, [fat('r', '2026-12-10', 200, { frequencia: 'mensal' })], HOJE)
    expect(r.faturaAtual).toBe(200)
    expect(r.futuro).toBe(0)
    expect(r.utilizado).toBe(200)
  })

  it('pagar a fatura libera o limite: o total utilizado baixa e o disponível sobe', () => {
    const antes = [fat('a', '2026-10-10', 300), fat('b', '2026-12-10', 400), fat('c', '2027-01-10', 100)]
    const rAntes = resumoDoCartao(CARD, antes, HOJE)
    const depois = antes.map(t => (t.id === 'a' ? { ...t, conferido: true } : t))
    const rDepois = resumoDoCartao(CARD, depois, HOJE)
    expect(rAntes.utilizado - rDepois.utilizado).toBe(300)
    expect(rDepois.disponivel - rAntes.disponivel).toBe(300)
  })

  it('pagar a fatura que tem parcelas libera só o valor pago; as parcelas futuras continuam comprometidas', () => {
    const f = fat('p', '2026-12-10', 200, { itens: [{ descricao: 'TV', valor: 200, isParcelado: true, parcelaAtual: 1, totalParcelas: 4, categoria: 'conforto' }] })
    const rAntes = resumoDoCartao(CARD, [f], HOJE)
    const rDepois = resumoDoCartao(CARD, [{ ...f, conferido: true }], HOJE)
    expect(rAntes.utilizado).toBe(800)
    expect(rDepois.utilizado).toBe(600)   // sobram as parcelas 2, 3 e 4
    expect(rDepois.faturaAtual).toBe(0)
    expect(rDepois.futuro).toBe(600)
  })

  it('sem limite cadastrado: sem percentual e sem estouro; sem lançamentos tudo zero', () => {
    expect(resumoDoCartao({ ...CARD, limite: 0 }, [fat('a', '2026-12-10', 400)], HOJE)).toMatchObject({ pctUsado: 0, estourou: false, disponivel: 0, utilizado: 400 })
    expect(resumoDoCartao(CARD, [], HOJE)).toMatchObject({ utilizado: 0, faturaAtual: 0, disponivel: 5000 })
  })
})
