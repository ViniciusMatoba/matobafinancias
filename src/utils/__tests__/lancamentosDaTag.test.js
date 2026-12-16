import { describe, it, expect } from 'vitest'
import { lancamentosDaTag } from '../tagsHome'
import { expandGastos } from '../gastos'
import { computeTagStats, SEM_TAG } from '../tags'

const TAGS = [{ id: 'mercado', label: 'Mercado', cor: '#000' }]
const txs = [
  { id: 's', tipo: 'saida', frequencia: 'unico', dataInicio: '2026-12-05', valor: 50, descricao: 'feira', tag: 'mercado' },
  {
    id: 'f', tipo: 'cartao', frequencia: 'unico', dataInicio: '2026-12-10', valor: 130, descricao: 'Fatura',
    itens: [
      { descricao: 'compra nov', valor: 100, dataCompra: '2026-11-20', tag: 'mercado' },
      { descricao: 'sem data', valor: 30 },
    ],
  },
]
const eventos = expandGastos(txs, '2026-12-01', '2026-12-31')

describe('lancamentosDaTag', () => {
  it('mostra a data da compra (não a da fatura) e ordena por ela', () => {
    const l = lancamentosDaTag(eventos, 'mercado', TAGS)
    expect(l.map(i => [i.descricao, i.data])).toEqual([['feira', '2026-12-05'], ['compra nov', '2026-11-20']])
  })
  it('a soma fecha com o total da tag', () => {
    const total = lancamentosDaTag(eventos, 'mercado', TAGS).reduce((s, i) => s + i.valor, 0)
    expect(total).toBe(computeTagStats(eventos, TAGS).list.find(t => t.id === 'mercado').value)
  })
  it('item de cartão sem data de compra usa a da fatura e é marcado', () => {
    expect(lancamentosDaTag(eventos, SEM_TAG, TAGS)).toMatchObject([{ data: '2026-12-10', semDataCompra: true }])
  })
})
