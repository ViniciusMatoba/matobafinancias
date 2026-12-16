import { useState } from 'react';
import { formatBRL } from '../../utils/formatters';
import { PERCENTUAL_CATEGORIES } from '../../utils/categories';
import { lancamentosDaTag, rotuloParcela } from '../../utils/tagsHome';

const LIMITE = 20;
const dataBR = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;

/** Lista, um a um, os lançamentos de uma tag (aba Tags do Painel). */
export default function TagLancamentos({ eventos, tagId, tags }) {
  const [verTodos, setVerTodos] = useState(false);
  const itens = lancamentosDaTag(eventos, tagId, tags);
  const visiveis = verTodos ? itens : itens.slice(0, LIMITE);

  return (
    <div style={{ marginTop: 10, borderTop: '1px solid var(--border)', paddingTop: 8 }}>
      <p style={{ margin: '0 0 4px', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
        Lançamentos · data da compra ou do pagamento
      </p>
      {visiveis.map((i, k) => {
        const cat = i.categoria ? PERCENTUAL_CATEGORIES[i.categoria] : null;
        const parcela = rotuloParcela(i.parcela);
        return (
          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '6px 0', borderBottom: k < visiveis.length - 1 ? '1px solid var(--border)' : 'none' }}>
            <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--text-primary)' }}>{i.descricao}</p>
              <p style={{ margin: '1px 0 0', fontSize: 10, color: 'var(--text-muted)' }}>
                {dataBR(i.data)}
                {i.semDataCompra ? ' (fatura; sem data da compra)' : ''}
                {i.cartao ? ' · 💳 cartão' : ''}
                {parcela ? ` · ${parcela}` : ''}
                {cat ? <span style={{ color: cat.color }}> · {cat.icon} {cat.label}</span> : ''}
              </p>
            </div>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{formatBRL(i.valor)}</span>
          </div>
        );
      })}
      {itens.length > LIMITE && (
        <button type="button" onClick={() => setVerTodos(v => !v)} style={{ marginTop: 6, padding: 0, background: 'none', border: 'none', fontSize: 12, color: 'var(--primary)', cursor: 'pointer' }}>
          {verTodos ? 'Mostrar menos' : `Ver todos (${itens.length})`}
        </button>
      )}
    </div>
  );
}
