import { describe, it, expect } from 'vitest'
import { expandGastos } from '../gastos'
import { expandDespesas } from '../despesas'

/**
 * Gasto do mês = o que SAIU DA CONTA (fatura na data em que foi paga, ou no vencimento enquanto não paga).
 * O motor por COMPRA (expandDespesas) continua existindo e dando o resultado antigo.
 */
const soma = (ev) => Math.round(ev.reduce((s, e) => s + e.valor, 0) * 100) / 100
const mes = (m) => [`${m}-01`, `${m}-31`]
const porCat = (ev) => ev.reduce((a, e) => ({ ...a, [e.categoria]: (a[e.categoria] || 0) + e.valor }), {})

const fatura = (extra = {}) => ({
  id: 'f1', tipo: 'cartao', frequencia: 'unico', cartaoId: 'c1', descricao: 'Fatura Nubank', dataInicio: '2026-12-10', valor: 750,
  itens: [
    { descricao: 'Mercado', valor: 300, categoria: 'custos_fixos', dataCompra: '2026-11-15' },
    { descricao: 'Jantar', valor: 150, categoria: 'prazeres', dataCompra: '2026-11-28' },
    { descricao: 'TV', valor: 300, categoria: 'conforto', dataCompra: '2026-11-20', isParcelado: true, parcelaAtual: 1, totalParcelas: 3 },
  ],
  ...extra,
})

describe('fatura do cartão: o gasto vale no mês em que sai da conta', () => {
  it('compras de novembro numa fatura que vence em dezembro: novembro 0, dezembro R$ 750, janeiro a parcela seguinte', () => {
    const f = fatura()
    expect(soma(expandGastos([f], ...mes('2026-11')))).toBe(0)
    const dez = expandGastos([f], ...mes('2026-12'))
    expect(soma(dez)).toBe(750)
    expect(porCat(dez)).toEqual({ custos_fixos: 300, prazeres: 150, conforto: 300 })
    expect(dez.every(e => e.date === '2026-12-10')).toBe(true)
    const jan = expandGastos([f], ...mes('2027-01'))
    expect(soma(jan)).toBe(300)
    expect(jan[0]).toMatchObject({ descricao: 'TV', parcela: '2/3', projetada: true, categoria: 'conforto' })
  })

  it('o motor por COMPRA continua dando o resultado antigo (novembro R$ 750, dezembro R$ 300)', () => {
    const f = fatura()
    expect(soma(expandDespesas([f], ...mes('2026-11')))).toBe(750)
    expect(soma(expandDespesas([f], ...mes('2026-12')))).toBe(300)
  })

  it('fatura PAGA: vale na data do pagamento (o pagamento move a data da fatura)', () => {
    const paga = fatura({ dataInicio: '2026-12-03', conferido: true })
    expect(soma(expandGastos([paga], ...mes('2026-12')))).toBe(750)
    expect(expandGastos([paga], '2026-12-01', '2026-12-05')).toHaveLength(3)
    expect(expandGastos([paga], '2026-12-06', '2026-12-31')).toHaveLength(0)
  })

  it('fatura paga ANTES (antecipada, em novembro): o gasto vale em novembro', () => {
    const antecipada = fatura({ dataInicio: '2026-11-25', conferido: true })
    expect(soma(expandGastos([antecipada], ...mes('2026-11')))).toBe(750)
    expect(soma(expandGastos([antecipada], ...mes('2026-12')))).toBe(300) // a parcela 2/3 projetada, um mês depois
  })

  it('pagamento diferente da fatura (juros, desconto, parcial): os itens somam o que saiu', () => {
    const f = fatura({ valor: 800, conferido: true })
    const dez = expandGastos([f], ...mes('2026-12'))
    expect(soma(dez)).toBe(800)
    expect(porCat(dez).custos_fixos).toBe(320)
    expect(porCat(dez).prazeres).toBe(160)
    expect(porCat(dez).conforto).toBe(320)
  })

  it('fatura cancelada (exclusão da ocorrência) não conta', () => {
    expect(soma(expandGastos([fatura({ exclusoes: ['2026-12-10'] })], ...mes('2026-12')))).toBe(0)
  })

  it('"esta e todas as futuras" (dataFim) para a projeção das parcelas', () => {
    const f = fatura({ dataFim: '2026-12-31' })
    expect(soma(expandGastos([f], ...mes('2027-01')))).toBe(0)
  })

  it('parcelas seguem uma por mês, cada uma no mês em que a fatura sai', () => {
    const f = fatura()
    const meses = ['2026-12', '2027-01', '2027-02', '2027-03'].map(m => soma(expandGastos([f], ...mes(m)).filter(e => e.descricao === 'TV')))
    expect(meses).toEqual([300, 300, 300, 0])
  })

  it('a data da compra continua disponível em cada item', () => {
    expect(expandGastos([fatura()], ...mes('2026-12')).find(e => e.descricao === 'Jantar').dataCompra).toBe('2026-11-28')
  })

  it('fatura sem itens (só o valor) conta inteira na data, na categoria do lançamento', () => {
    const f = { id: 'f2', tipo: 'cartao', frequencia: 'unico', cartaoId: 'c1', descricao: 'Fatura antiga', dataInicio: '2026-12-10', valor: 500, categoria: 'conforto' }
    const [e] = expandGastos([f], ...mes('2026-12'))
    expect(e).toMatchObject({ valor: 500, categoria: 'conforto', tipo: 'cartao', date: '2026-12-10' })
  })
})

describe('demais lançamentos', () => {
  const tx = (id, tipo, valor, dataInicio, extra = {}) => ({ id, tipo, valor, dataInicio, frequencia: 'unico', descricao: id, ...extra })

  it('despesa comum vale na própria data; aporte conta em Liberdade; entrada, resgate e ajuste ficam de fora', () => {
    const lista = [
      tx('mer', 'saida', 200, '2026-12-05', { categoria: 'custos_fixos', tag: 'mercado' }),
      tx('ap', 'investimento', 1000, '2026-12-06'),
      tx('sal', 'entrada', 5000, '2026-12-01'),
      tx('rg', 'entrada', 400, '2026-12-07', { resgate: true }),
      tx('aj', 'investimento', 80, '2026-12-08', { ajuste: true }),
    ]
    const ev = expandGastos(lista, ...mes('2026-12'))
    expect(ev.map(e => e.descricao).sort()).toEqual(['ap', 'mer'])
    expect(ev.find(e => e.descricao === 'ap')).toMatchObject({ valor: 1000, categoria: 'liberdade' })
    expect(ev.find(e => e.descricao === 'mer')).toMatchObject({ valor: 200, categoria: 'custos_fixos', tag: 'mercado' })
  })

  it('despesa recorrente: uma ocorrência por mês', () => {
    const aluguel = tx('alu', 'saida', 1800, '2026-09-08', { frequencia: 'mensal', categoria: 'custos_fixos' })
    expect(soma(expandGastos([aluguel], ...mes('2026-12')))).toBe(1800)
  })
})
