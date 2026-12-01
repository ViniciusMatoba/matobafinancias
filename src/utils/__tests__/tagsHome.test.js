import { describe, it, expect } from 'vitest'
import { periodoTags, gastoNoDia, porDiaDaTag, chaveDaTag } from '../tagsHome'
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
