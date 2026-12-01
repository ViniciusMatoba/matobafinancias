import { describe, it, expect } from 'vitest'
import { periodoTags, gastoNoDia, porDiaDaTag, chaveDaTag, eventosDaVisao, visaoValida, rotuloParcela, saiuEPrevistoPorTag } from '../tagsHome'
import { expandDespesas } from '../despesas'
import { computeTagStats, limitesDoMes, SEM_TAG } from '../tags'
import { expandGastos } from '../gastos'

/** Acompanhamento por tag na Home: período que segue a data navegada, ranking, dia a dia e limites. */
const TAGS = [
  { id: 'mercado', label: 'Mercado', cor: '#10b981', limite: 400 },
  { id: 'transporte', label: 'Transporte', cor: '#3b82f6' },
]
const tx = (id, valor, dataInicio, extra = {}) => ({ id, tipo: 'saida', frequencia: 'unico', dataInicio, valor, descricao: id, categoria: 'custos_fixos', ...extra })

describe('periodoTags', () => {
  it('acumulado (o que a Home usa): do dia 1º do mês da data até a data', () => {
    expect(periodoTags('2026-12-15', 'acumulado')).toEqual({ from: '2026-12-01', to: '2026-12-15' })
    expect(periodoTags('2026-12-01', 'acumulado')).toEqual({ from: '2026-12-01', to: '2026-12-01' })
    expect(periodoTags('2026-11-30', 'acumulado')).toEqual({ from: '2026-11-01', to: '2026-11-30' })
  })

  it('dia: só a data', () => {
    expect(periodoTags('2026-12-01', 'dia')).toEqual({ from: '2026-12-01', to: '2026-12-01' })
  })
  it('7 dias: seis dias antes até a data, atravessando o mês', () => {
    expect(periodoTags('2026-12-03', '7dias')).toEqual({ from: '2026-11-27', to: '2026-12-03' })
  })
  it('mês: o mês inteiro da data (30/11 → novembro, 01/12 → dezembro)', () => {
    expect(periodoTags('2026-11-30', 'mes')).toEqual({ from: '2026-11-01', to: '2026-11-30' })
    expect(periodoTags('2026-12-01', 'mes')).toEqual({ from: '2026-12-01', to: '2026-12-31' })
    expect(periodoTags('2028-02-10', 'mes').to).toBe('2028-02-29')
  })
})

describe('card de tags segue o orçamento: mês inteiro, já saiu x previsto', () => {
  const lista = [
    tx('a', 200, '2026-12-01', { tag: 'mercado' }),
    tx('b', 150, '2026-12-20', { tag: 'mercado' }),                 // ainda por vir
    tx('c', 80, '2026-12-05'),                                       // sem tag
    { id: 'f', tipo: 'cartao', frequencia: 'unico', cartaoId: 'c1', descricao: 'Fatura', dataInicio: '2026-12-15', valor: 300,
      itens: [{ descricao: 'Posto', valor: 300, categoria: 'custos_fixos', tag: 'transporte', dataCompra: '2026-11-28' }] },
    { id: 'ap', tipo: 'investimento', frequencia: 'unico', dataInicio: '2026-12-03', valor: 900, descricao: 'aporte', tag: 'mercado' },
  ]
  const { from, to } = periodoTags('2026-12-01', 'mes')
  const ev = expandGastos(lista, from, to)

  it('fatura que vence depois da data navegada já entra no mês (como no orçamento)', () => {
    const stats = computeTagStats(ev, TAGS)
    expect(stats.list.find(t => t.id === 'transporte').value).toBe(300)
    expect(stats.list.find(t => t.id === 'mercado').value).toBe(350)
  })

  it('divide cada tag em já saiu (<= hoje) e previsto (> hoje); aporte fica de fora', () => {
    const r = saiuEPrevistoPorTag(ev, '2026-12-10', TAGS)
    expect(r.mercado).toEqual({ saiu: 200, previsto: 150 })
    expect(r.transporte).toEqual({ saiu: 0, previsto: 300 })
    expect(r[SEM_TAG]).toEqual({ saiu: 80, previsto: 0 })
  })

  it('hoje é o último dia: tudo já saiu; mês futuro: tudo previsto', () => {
    expect(saiuEPrevistoPorTag(ev, '2026-12-31', TAGS).transporte).toEqual({ saiu: 300, previsto: 0 })
    expect(saiuEPrevistoPorTag(ev, '2026-11-01', TAGS).mercado).toEqual({ saiu: 0, previsto: 350 })
  })

  it('o total das tags fecha com o total do orçamento (mesmo motor, sem aportes)', () => {
    const totalTags = computeTagStats(ev, TAGS).total
    const totalOrcamento = ev.filter(e => e.tipo !== 'investimento').reduce((s, e) => s + e.valor, 0)
    expect(totalTags).toBe(totalOrcamento)
    const r = saiuEPrevistoPorTag(ev, '2026-12-10', TAGS)
    expect(Object.values(r).reduce((s, g) => s + g.saiu + g.previsto, 0)).toBe(totalTags)
  })

  it('o limite da tag compara com o mês inteiro, incluindo o previsto', () => {
    const l = limitesDoMes(TAGS, computeTagStats(ev, TAGS))
    expect(l[0]).toMatchObject({ id: 'mercado', gasto: 350, limite: 400 })
  })
})

describe('visão "Por compra" x "Saiu da conta"', () => {
  const fatura = (itens, extra = {}) => ({
    id: 'fat', tipo: 'cartao', frequencia: 'unico', cartaoId: 'c1', descricao: 'Fatura', dataInicio: '2026-12-10',
    valor: itens.reduce((s, i) => s + i.valor, 0), itens, ...extra,
  })
  const datas = (ev) => ev.map(e => [e.date, e.valor, e.parcela])

  it('visão desconhecida cai em "conta"', () => {
    expect(visaoValida('compra')).toBe('compra')
    expect(visaoValida('conta')).toBe('conta')
    expect(visaoValida(null)).toBe('conta')
    expect(visaoValida('xyz')).toBe('conta')
  })

  it('compra à vista no cartão: por compra no dia da compra; saiu da conta no vencimento/pagamento', () => {
    const f = fatura([{ descricao: 'Padaria', valor: 100, categoria: 'prazeres', tag: 'mercado', dataCompra: '2026-11-25' }])
    expect(datas(eventosDaVisao([f], '2026-11-01', '2026-12-31', 'compra'))).toEqual([['2026-11-25', 100, null]])
    expect(datas(eventosDaVisao([f], '2026-11-01', '2026-12-31', 'conta'))).toEqual([['2026-12-10', 100, null]])
  })

  it('parcelado: cada parcela no mesmo dia dos meses seguintes, com X de Y', () => {
    const f = fatura([{ descricao: 'TV', valor: 100, categoria: 'prazeres', tag: 'mercado', dataCompra: '2026-11-25', isParcelado: true, parcelaAtual: 1, totalParcelas: 3 }])
    const ev = eventosDaVisao([f], '2026-11-01', '2027-03-31', 'compra')
    expect(datas(ev)).toEqual([['2026-11-25', 100, '1/3'], ['2026-12-25', 100, '2/3'], ['2027-01-25', 100, '3/3']])
    expect(rotuloParcela(ev[1].parcela)).toBe('parcela 2 de 3')
  })

  it('acumulado até a data: parcela futura não entra antes do dia', () => {
    const f = fatura([{ descricao: 'TV', valor: 100, tag: 'mercado', dataCompra: '2026-11-25', isParcelado: true, parcelaAtual: 1, totalParcelas: 3 }])
    const { from, to } = periodoTags('2026-12-24', 'acumulado')
    expect(eventosDaVisao([f], from, to, 'compra')).toHaveLength(0) // 1/3 foi em novembro, 2/3 só em 25/12
    const p = periodoTags('2026-12-25', 'acumulado')
    expect(datas(eventosDaVisao([f], p.from, p.to, 'compra'))).toEqual([['2026-12-25', 100, '2/3']])
  })

  it('despesa sem cartão é igual nas duas visões; aporte nunca entra no ranking', () => {
    const lista = [
      tx('a', 200, '2026-12-01', { tag: 'mercado' }),
      tx('b', 150, '2026-12-03', { tag: 'transporte' }),
      { id: 'ap', tipo: 'investimento', frequencia: 'unico', dataInicio: '2026-12-02', valor: 900, descricao: 'aporte', tag: 'mercado' },
    ]
    const a = computeTagStats(eventosDaVisao(lista, '2026-12-01', '2026-12-31', 'conta'), TAGS)
    const b = computeTagStats(eventosDaVisao(lista, '2026-12-01', '2026-12-31', 'compra'), TAGS)
    expect(b.list.map(t => [t.id, t.value])).toEqual(a.list.map(t => [t.id, t.value]))
    expect(b.total).toBe(350)
  })

  it('item sem data da compra cai na data da fatura; tag apagada vira "Sem tag"', () => {
    const f = fatura([{ descricao: 'Algo', valor: 60, tag: 'apagada' }])
    const ev = eventosDaVisao([f], '2026-12-01', '2026-12-31', 'compra')
    expect(datas(ev)).toEqual([['2026-12-10', 60, null]])
    expect(computeTagStats(ev, TAGS).list[0].id).toBe(SEM_TAG)
  })

  it('o total por compra no mês fecha com a linha "Compras no cartão" do orçamento (mesmo motor)', () => {
    const f = fatura([
      { descricao: 'A', valor: 100, tag: 'mercado', dataCompra: '2026-12-02' },
      { descricao: 'TV', valor: 50, tag: 'mercado', dataCompra: '2026-12-05', isParcelado: true, parcelaAtual: 1, totalParcelas: 2 },
    ], { dataInicio: '2027-01-10' })
    const ev = eventosDaVisao([f], '2026-12-01', '2026-12-31', 'compra')
    expect(ev.reduce((s, e) => s + e.valor, 0)).toBe(expandDespesas([f], '2026-12-01', '2026-12-31').reduce((s, e) => s + e.valor, 0))
  })

  it('rotuloParcela: formato inesperado devolve vazio', () => {
    expect(rotuloParcela('2/5')).toBe('parcela 2 de 5')
    expect(rotuloParcela(null)).toBe('')
    expect(rotuloParcela('abc')).toBe('')
  })
})

describe('ranking e dia a dia', () => {
  const lista = [
    tx('a', 200, '2026-12-01', { tag: 'mercado' }),
    tx('b', 150, '2026-12-01', { tag: 'transporte' }),
    tx('c', 300, '2026-11-30', { tag: 'mercado' }),
    tx('d', 80, '2026-12-01'),                       // sem tag
    tx('e', 40, '2026-12-01', { tag: 'apagada' }),   // tag apagada = sem tag
    { id: 'ap', tipo: 'investimento', frequencia: 'unico', dataInicio: '2026-12-01', valor: 900, descricao: 'aporte', tag: 'mercado' },
  ]
  const eventos = expandGastos(lista, '2026-11-01', '2026-12-31')

  it('o ranking do período vem do mesmo cálculo do Painel (maior primeiro, "Sem tag" por último, aporte fora)', () => {
    const { period } = { period: periodoTags('2026-12-01', 'mes') }
    const ev = expandGastos(lista, period.from, period.to)
    const stats = computeTagStats(ev, TAGS)
    expect(stats.list.map(t => [t.id, t.value])).toEqual([['mercado', 200], ['transporte', 150], [SEM_TAG, 120]])
  })

  it('o dia mostra só o que gastou naquela data, por tag', () => {
    expect(gastoNoDia(eventos, '2026-12-01', TAGS)).toEqual({ mercado: 200, transporte: 150, [SEM_TAG]: 120 })
    expect(gastoNoDia(eventos, '2026-11-30', TAGS)).toEqual({ mercado: 300 })
    expect(gastoNoDia(eventos, '2026-12-02', TAGS)).toEqual({})
  })

  it('tag apagada e sem tag caem na mesma chave', () => {
    expect(chaveDaTag({ tag: 'apagada' }, TAGS)).toBe(SEM_TAG)
    expect(chaveDaTag({}, TAGS)).toBe(SEM_TAG)
    expect(chaveDaTag({ tag: 'mercado' }, TAGS)).toBe('mercado')
  })

  it('detalhe de uma tag: lançamentos agrupados por dia, do mais recente ao mais antigo', () => {
    const dias = porDiaDaTag(eventos, 'mercado', TAGS)
    expect(dias.map(d => [d.date, d.total])).toEqual([['2026-12-01', 200], ['2026-11-30', 300]])
    expect(dias[0].itens[0]).toMatchObject({ descricao: 'a', valor: 200 })
  })

  it('detalhe de "Sem tag" junta os sem tag e os de tag apagada; aporte nunca aparece', () => {
    const dias = porDiaDaTag(eventos, SEM_TAG, TAGS)
    expect(dias).toHaveLength(1)
    expect(dias[0].total).toBe(120)
    expect(dias[0].itens.map(i => i.descricao).sort()).toEqual(['d', 'e'])
    expect(porDiaDaTag(eventos, 'mercado', TAGS).flatMap(d => d.itens).some(i => i.descricao === 'aporte')).toBe(false)
  })

  it('acumulado até a data: gasto depois da data não entra, e o limite compara com o acumulado', () => {
    const depois = [...lista, tx('f', 120, '2026-12-20', { tag: 'mercado' })]
    const { from, to } = periodoTags('2026-12-10', 'acumulado')
    const ev = expandGastos(depois, from, to)
    const stats = computeTagStats(ev, TAGS)
    expect(stats.list.find(t => t.id === 'mercado').value).toBe(200) // os 120 de 20/12 ainda não aconteceram em 10/12
    expect(limitesDoMes(TAGS, stats)[0]).toMatchObject({ gasto: 200, limite: 400 })
    const ate20 = computeTagStats(expandGastos(depois, ...Object.values(periodoTags('2026-12-20', 'acumulado'))), TAGS)
    expect(ate20.list.find(t => t.id === 'mercado').value).toBe(320)
  })

  it('o limite da tag é do mês inteiro (mercado: 200 de 400 em dezembro)', () => {
    const ev = expandGastos(lista, '2026-12-01', '2026-12-31')
    const l = limitesDoMes(TAGS, computeTagStats(ev, TAGS))
    expect(l).toHaveLength(1)
    expect(l[0]).toMatchObject({ id: 'mercado', gasto: 200, limite: 400, nivel: 'ok' })
  })

  it('item de fatura do cartão aparece no dia em que a fatura saiu da conta, com a data da compra', () => {
    const fat = {
      id: 'f', tipo: 'cartao', frequencia: 'unico', cartaoId: 'c1', descricao: 'Fatura', dataInicio: '2026-12-10', valor: 100,
      itens: [{ descricao: 'Padaria', valor: 100, categoria: 'prazeres', tag: 'mercado', dataCompra: '2026-11-25' }],
    }
    const ev = expandGastos([fat], '2026-12-01', '2026-12-31')
    const [dia] = porDiaDaTag(ev, 'mercado', TAGS)
    expect(dia.date).toBe('2026-12-10')
    expect(dia.itens[0]).toMatchObject({ cartao: true, dataCompra: '2026-11-25' })
  })
})
