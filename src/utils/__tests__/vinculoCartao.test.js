import { describe, it, expect } from 'vitest'
import { sugestaoDeCartao, faturasSemCartao, dadosDoVinculo, avisoDeDuplicidadeNoVinculo } from '../vinculoCartao'

const NUBANK = { id: 'c1', nome: 'Nubank' }
const ITAU = { id: 'c2', nome: 'Itaú' }
const fat = (id, extra = {}) => ({ id, tipo: 'cartao', frequencia: 'unico', descricao: 'Fatura', dataInicio: '2026-12-10', valor: 100, ...extra })

describe('sugestaoDeCartao', () => {
  it('sugere o cartão cujo nome aparece na descrição (sem acento/maiúscula)', () => {
    expect(sugestaoDeCartao({ descricao: 'Fatura NUBANK' }, [NUBANK, ITAU])?.cardId).toBe('c1')
    expect(sugestaoDeCartao({ descricao: 'fatura itau' }, [NUBANK, ITAU])?.cardId).toBe('c2')
  })
  it('sem nome na descrição e com vários cartões: não sugere', () => {
    expect(sugestaoDeCartao({ descricao: 'Fatura' }, [NUBANK, ITAU])).toBeNull()
  })
  it('dois nomes na descrição: ambíguo, não sugere', () => {
    expect(sugestaoDeCartao({ descricao: 'Nubank e Itaú' }, [NUBANK, ITAU])).toBeNull()
  })
  it('um único cartão cadastrado vira sugestão (com o motivo)', () => {
    expect(sugestaoDeCartao({ descricao: 'Fatura' }, [NUBANK])).toMatchObject({ cardId: 'c1', motivo: 'só há um cartão cadastrado' })
  })
  it('sem cartões: nada', () => {
    expect(sugestaoDeCartao({ descricao: 'Fatura' }, [])).toBeNull()
  })
})

describe('faturasSemCartao', () => {
  const lista = [
    fat('a'),                                                       // cartão sem vínculo
    fat('b', { cartaoId: 'c1' }),                                   // já vinculada
    fat('c', { cartaoVinculo: 'c1' }),                              // já vinculada (provisão)
    { id: 'd', tipo: 'saida', frequencia: 'unico', descricao: 'Fatura Nubank', dataInicio: '2026-11-10', valor: 500 }, // saída "fatura"
    { id: 'e', tipo: 'saida', frequencia: 'unico', descricao: 'Mercado', dataInicio: '2026-11-11', valor: 50 },        // saída comum
    { id: 'f', tipo: 'entrada', frequencia: 'unico', descricao: 'Fatura estornada', dataInicio: '2026-11-12', valor: 10 },
    { id: 'g', tipo: 'investimento', frequencia: 'unico', descricao: 'Fatura aporte', dataInicio: '2026-11-13', valor: 10 },
    { id: 'h', tipo: 'cartao', frequencia: 'unico', descricao: 'Ajuste', dataInicio: '2026-11-14', valor: 1, ajuste: true },
    { id: 'i', frequencia: 'cartao', descricao: 'Antigo', dataInicio: '2026-10-05', valor: 20 },                       // formato antigo
  ]
  const r = faturasSemCartao(lista, [NUBANK, ITAU])

  it('lista só o que ainda não tem cartão: cartão sem vínculo, saída "fatura" e formato antigo', () => {
    expect(r.map(x => x.tx.id)).toEqual(['i', 'd', 'a']) // do mais antigo ao mais novo
  })
  it('o tipo define o campo gravado', () => {
    expect(r.find(x => x.tx.id === 'a')).toMatchObject({ kind: 'cartao', campo: 'cartaoId' })
    expect(r.find(x => x.tx.id === 'd')).toMatchObject({ kind: 'saida', campo: 'cartaoVinculo' })
  })
  it('sugestão vem junto, mas nada é decidido sozinho', () => {
    expect(r.find(x => x.tx.id === 'd').sugestao.cardId).toBe('c1')
    expect(r.find(x => x.tx.id === 'a').sugestao).toBeNull()
  })
  it('lista vazia ou indefinida não quebra', () => {
    expect(faturasSemCartao([], [NUBANK])).toEqual([])
    expect(faturasSemCartao(undefined, undefined)).toEqual([])
  })
})

describe('dadosDoVinculo / avisoDeDuplicidadeNoVinculo', () => {
  it('grava só o campo certo', () => {
    expect(dadosDoVinculo({ campo: 'cartaoId' }, 'c1')).toEqual({ cartaoId: 'c1' })
    expect(dadosDoVinculo({ campo: 'cartaoVinculo' }, 'c2')).toEqual({ cartaoVinculo: 'c2' })
  })
  it('avisa quando a saída "fatura" cairia numa data em que o cartão já tem fatura', () => {
    const saida = { id: 's', tipo: 'saida', descricao: 'Fatura Nubank', dataInicio: '2026-12-10', valor: 100 }
    const item = { tx: saida, kind: 'saida', campo: 'cartaoVinculo' }
    const existente = fat('x', { cartaoId: 'c1' })
    expect(avisoDeDuplicidadeNoVinculo(item, 'c1', [saida, existente])).toMatch(/já tem uma fatura/)
    expect(avisoDeDuplicidadeNoVinculo(item, 'c2', [saida, existente])).toBeNull()
    expect(avisoDeDuplicidadeNoVinculo(item, '', [saida, existente])).toBeNull()
  })
  it('lançamento de cartão não gera esse aviso', () => {
    const a = fat('a')
    expect(avisoDeDuplicidadeNoVinculo({ tx: a, kind: 'cartao', campo: 'cartaoId' }, 'c1', [a, fat('b', { cartaoId: 'c1' })])).toBeNull()
  })
})
