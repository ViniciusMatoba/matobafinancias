import { useState } from 'react';
import { CreditCard, Plus, Trash2, Pencil } from 'lucide-react';
import VincularFaturasCartao from './VincularFaturasCartao';
import DiagnosticoFatura from './DiagnosticoFatura';
import FaturaPagaCartao from './FaturaPagaCartao';
import { formatBRL, formatBRLInput, normalizeBRLInput, parseBRLInput, numberToBRLInput, formatDate, todayStr } from '../../utils/formatters';
import { resumoDoCartao } from '../../utils/resumoCartao';

const CARD_COLORS = ['#3b82f6','#6366f1','#a855f7','#ec4899','#10b981','#f59e0b','#ef4444','#14b8a6'];

const EMPTY = { nome: '', limite: '', diaVencimento: '', diaFechamento: '', cor: CARD_COLORS[0] };

function CardForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial ? { ...initial, limite: numberToBRLInput(initial.limite) } : { ...EMPTY });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = () => {
    if (!form.nome.trim()) return;
    const limite = parseBRLInput(form.limite);
    onSave({ ...form, limite, diaVencimento: parseInt(form.diaVencimento) || 1, diaFechamento: parseInt(form.diaFechamento) || 1 });
  };

  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--primary)', borderRadius: 14, padding: 16, marginBottom: 12 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div>
          <label style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' }}>Nome do cartão</label>
          <input type="text" placeholder="Ex: Nubank, Itaú..." value={form.nome} onChange={e => set('nome', e.target.value)} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' }}>Limite (R$)</label>
            <input type="text" inputMode="decimal" placeholder="5.000,00" value={form.limite} onChange={e => set('limite', formatBRLInput(e.target.value))} onBlur={e => set('limite', normalizeBRLInput(e.target.value))} />
          </div>
          <div>
            <label style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' }}>Dia do vencimento</label>
            <input type="number" min="1" max="31" placeholder="10" value={form.diaVencimento} onChange={e => set('diaVencimento', e.target.value)} />
          </div>
        </div>
        <div>
          <label style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' }}>Dia de fechamento</label>
          <input type="number" min="1" max="31" placeholder="3" value={form.diaFechamento} onChange={e => set('diaFechamento', e.target.value)} />
        </div>
        <div>
          <label style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Cor</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {CARD_COLORS.map(c => (
              <button key={c} type="button" onClick={() => set('cor', c)} style={{
                width: 28, height: 28, borderRadius: '50%', background: c,
                border: form.cor === c ? '3px solid white' : '2px solid transparent',
                outline: form.cor === c ? `2px solid ${c}` : 'none',
              }} />
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={onCancel} style={{ flex: 1, padding: '10px', borderRadius: 10, background: 'var(--bg-surface)', color: 'var(--text-secondary)', fontSize: 14 }}>
            Cancelar
          </button>
          <button onClick={handleSave} style={{ flex: 2, padding: '10px', borderRadius: 10, background: 'var(--primary)', color: '#fff', fontSize: 14, fontWeight: 600 }}>
            Salvar cartão
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CardManager({ cards, transactions = [], onAdd, onUpdate, onRemove, onUpdateTransaction, onAbrirNaProjecao, onPagarFatura }) {
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const [pagando, setPagando] = useState(null); // id do cartão com a janela "Fatura paga" aberta
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>Meus Cartões</p>
        {!adding && (
          <button onClick={() => setAdding(true)} style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '7px 12px',
            background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)',
            borderRadius: 10, color: 'var(--primary)', fontSize: 13, fontWeight: 500,
          }}>
            <Plus size={14} /> Novo
          </button>
        )}
      </div>

      {adding && (
        <CardForm onSave={data => { onAdd(data); setAdding(false); }} onCancel={() => setAdding(false)} />
      )}

      {cards.map(card => {
        // Calcular estatísticas de limite comprometido
        const r = resumoDoCartao(card, transactions, todayStr());
        const corUso = r.pctUsado < 50 ? 'var(--entrada)' : r.pctUsado < 80 ? '#f59e0b' : 'var(--saida)';

        return editing === card.id ? (
          <CardForm
            key={card.id}
            initial={card}
            onSave={data => { onUpdate(card.id, data); setEditing(null); }}
            onCancel={() => setEditing(null)}
          />
        ) : (
          <div key={card.id} style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 14, padding: '14px', marginBottom: 10,
            borderLeft: `4px solid ${card.cor || 'var(--primary)'}`,
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: `${card.cor}22`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CreditCard size={18} color={card.cor} />
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{card.nome}</p>
                  <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)' }}>
                    Vence dia {card.diaVencimento} · Fecha dia {card.diaFechamento}
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button onClick={() => setEditing(card.id)} style={{ background: 'none', color: 'var(--text-muted)', display: 'flex', padding: 4 }}><Pencil size={14} /></button>
                <button onClick={() => onRemove(card.id)} style={{ background: 'none', color: 'var(--saida)', display: 'flex', padding: 4 }}><Trash2 size={14} /></button>
              </div>
            </div>

            {/* Nova seção detalhada de limite e comprometimentos */}
            <div style={{
              display: 'flex', flexDirection: 'column', gap: 6,
              background: 'var(--bg-surface)', borderRadius: 10, padding: '10px 12px',
              fontSize: 11, color: 'var(--text-secondary)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Limite Total:</span>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{formatBRL(card.limite || 0)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700 }}>
                <span style={{ color: 'var(--text-primary)' }}>Total utilizado:</span>
                <span style={{ color: corUso }}>{formatBRL(r.utilizado)}{r.limite > 0 ? ` (${r.pctUsado}%)` : ''}</span>
              </div>
              {r.limite > 0 && (
                <div style={{ height: 4, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${r.pctUsado}%`, background: corUso, transition: 'width 0.3s' }} />
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Fatura atual (vence {formatDate(r.vencimento)}):</span>
                <span style={{ fontWeight: 600, color: 'var(--saida)' }}>{formatBRL(r.faturaAtual)}</span>
              </div>
              {r.emAtraso > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Faturas anteriores em aberto:</span>
                  <span style={{ fontWeight: 600, color: '#f59e0b' }}>{formatBRL(r.emAtraso)}</span>
                </div>
              )}
              {r.futuro > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Parcelas e compras futuras:</span>
                  <span style={{ color: 'var(--text-muted)' }}>{formatBRL(r.futuro)}</span>
                </div>
              )}
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                borderTop: '1px solid var(--border)', paddingTop: 6, marginTop: 2,
                fontSize: 12, fontWeight: 700
              }}>
                <span style={{ color: 'var(--text-primary)' }}>Limite disponível:</span>
                <span style={{ color: r.estourou ? 'var(--saida)' : 'var(--entrada)' }}>{formatBRL(r.disponivel)}</span>
              </div>
              {r.estourou && (
                <p style={{ margin: 0, fontSize: 10, color: 'var(--saida)' }}>⚠️ O total utilizado passou do limite cadastrado.</p>
              )}
            </div>
            {onPagarFatura && (
              <button type="button" onClick={() => setPagando(card.id)}
                style={{ marginTop: 10, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px 12px', borderRadius: 10, fontSize: 13, fontWeight: 700, background: 'rgba(16,185,129,0.12)', color: '#10b981', border: '1px solid rgba(16,185,129,0.4)', cursor: 'pointer' }}>
                ✅ Fatura paga{r.emAtraso > 0 ? ` · ${formatBRL(r.emAtraso)} em aberto` : ''}
              </button>
            )}
            <DiagnosticoFatura card={card} transactions={transactions} onAbrirNaProjecao={onAbrirNaProjecao} />
          </div>
        );
      })}

      {cards.length === 0 && !adding && (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, margin: '20px 0' }}>
          Nenhum cartão cadastrado
        </p>
      )}

      {pagando && cards.find(c => c.id === pagando) && (
        <FaturaPagaCartao card={cards.find(c => c.id === pagando)} transactions={transactions} onPagarFatura={onPagarFatura} onClose={() => setPagando(null)} />
      )}
      <VincularFaturasCartao cards={cards} transactions={transactions} onUpdateTransaction={onUpdateTransaction} onAbrirNaProjecao={onAbrirNaProjecao} />
    </div>
  );
}
