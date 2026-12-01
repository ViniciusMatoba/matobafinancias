import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import { formatBRL, todayStr } from '../../utils/formatters';
import { saldoCaixinha } from '../../utils/caixinha';
import { caixinhaSemVinculo } from '../../utils/classesInvestimento';

const CORES = ['#3b82f6', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#06b6d4'];

const campo = {
  width: '100%', padding: '9px 12px', borderRadius: 10, fontSize: 13,
  background: 'var(--bg-primary)', border: '1px solid var(--border)',
  color: 'var(--text-primary)', boxSizing: 'border-box',
};

/**
 * Criar, renomear (nome e meta) e excluir caixinhas. Uma caixinha é só um destino de aportes (`metaId`) com nome,
 * cor e meta opcional; o saldo vem dos lançamentos (`saldoCaixinha`). Excluir NÃO apaga os aportes já feitos.
 */
export default function CaixinhasManager({ goals, transactions, reservaGoalId, onAddGoal, onUpdateGoal, onRemoveGoal, onUsarComoReserva, onUpdateMany, onVinculado }) {
  const semVinculo = useMemo(
    () => caixinhaSemVinculo({ transactions, goals, hoje: todayStr() }),
    [transactions, goals]
  );
  const [vinculando, setVinculando] = useState(false);
  const vincular = async (goalId) => {
    setVinculando(true);
    try {
      await onUpdateMany(semVinculo.ids.map(id => ({ id, data: { metaId: goalId } })));
      if (onVinculado) onVinculado(goalId);
    }
    catch (e) { console.error('[CaixinhasManager]', e); setErro('Não foi possível vincular. Tente de novo.'); }
    finally { setVinculando(false); }
  };
  const [aberto, setAberto] = useState(null); // null | 'novo' | id da caixinha em edição
  const [nome, setNome] = useState('');
  const [meta, setMeta] = useState('');
  const [cor, setCor] = useState(CORES[0]);
  const [erro, setErro] = useState('');

  const abrir = (g) => {
    setErro('');
    if (g) { setAberto(g.id); setNome(g.nome || ''); setMeta(g.metaFinal ? String(g.metaFinal) : ''); setCor(g.cor || CORES[0]); }
    else { setAberto('novo'); setNome(''); setMeta(''); setCor(CORES[(goals?.length || 0) % CORES.length]); }
  };
  const fechar = () => { setAberto(null); setErro(''); };

  const salvar = async () => {
    const n = nome.trim();
    if (!n) { setErro('Informe o nome da caixinha.'); return; }
    const valorMeta = Number(String(meta).replace(',', '.')) || 0;
    if (valorMeta < 0) { setErro('A meta não pode ser negativa.'); return; }
    try {
      if (aberto === 'novo') await onAddGoal({ nome: n, cor, metaFinal: valorMeta, dataAlvo: null });
      else await onUpdateGoal(aberto, { nome: n, cor, metaFinal: valorMeta });
      fechar();
    } catch (e) {
      console.error('[CaixinhasManager]', e);
      setErro('Não foi possível salvar. Tente de novo.');
    }
  };

  const excluir = async (g) => {
    const qtd = (transactions || []).filter(t => t.metaId === g.id).length;
    const aviso = qtd > 0
      ? `Excluir a caixinha "${g.nome}"?\n\nOs ${qtd} lançamento(s) vinculados continuam existindo (não são apagados), mas deixam de ter caixinha.`
      : `Excluir a caixinha "${g.nome}"?`;
    if (!window.confirm(aviso)) return;
    try { await onRemoveGoal(g.id); fechar(); } catch (e) { console.error('[CaixinhasManager]', e); setErro('Não foi possível excluir. Tente de novo.'); }
  };

  const formulario = (
    <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 12, padding: 12, marginTop: 8 }}>
      <input value={nome} onChange={e => setNome(e.target.value)} placeholder="Nome (ex: Reserva de Emergência)" style={{ ...campo, marginBottom: 8 }} />
      <input type="number" min="0" inputMode="decimal" value={meta} onChange={e => setMeta(e.target.value)}
        placeholder="Meta em R$ (opcional)" style={{ ...campo, marginBottom: 8 }} />
      <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
        {CORES.map(c => (
          <button key={c} type="button" onClick={() => setCor(c)} aria-label={`Cor ${c}`}
            style={{ width: 24, height: 24, borderRadius: 12, background: c, cursor: 'pointer', border: cor === c ? '2px solid var(--text-primary)' : '2px solid transparent' }} />
        ))}
      </div>
      {erro && <p style={{ margin: '0 0 8px', fontSize: 12, color: 'var(--saida, #ef4444)' }}>{erro}</p>}
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" onClick={salvar} style={{ flex: 1, padding: '9px', borderRadius: 10, border: 'none', background: 'var(--primary)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <Check size={14} /> Salvar
        </button>
        <button type="button" onClick={fechar} style={{ padding: '9px 14px', borderRadius: 10, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-secondary)', fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
          <X size={14} /> Cancelar
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Suas caixinhas</span>
        {aberto === null && (
          <button type="button" onClick={() => abrir(null)} style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
            <Plus size={13} /> Nova caixinha
          </button>
        )}
      </div>

      {(!goals || goals.length === 0) && aberto === null && (
        <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)' }}>
          Nenhuma caixinha ainda. Crie uma (por exemplo, a Reserva de Emergência) para destinar aportes a ela.
        </p>
      )}

      {(goals || []).map(g => (
        <div key={g.id} style={{ borderBottom: '1px solid var(--border)', padding: '8px 0' }}>
          {aberto === g.id ? formulario : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 10, height: 10, borderRadius: 5, background: g.cor || CORES[0], flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                  {g.nome}{reservaGoalId === g.id ? ' · reserva' : ''}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                  {formatBRL(saldoCaixinha(transactions || [], g.id))}{g.metaFinal > 0 ? ` de ${formatBRL(g.metaFinal)}` : ' · sem meta'}
                </div>
              </div>
              {reservaGoalId !== g.id && onUsarComoReserva && (
                <button type="button" onClick={() => onUsarComoReserva(g.id)} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-secondary)', fontSize: 11, padding: '4px 8px', cursor: 'pointer' }}>
                  Usar na reserva
                </button>
              )}
              <button type="button" aria-label="Editar caixinha" onClick={() => abrir(g)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: 4 }}><Pencil size={15} /></button>
              <button type="button" aria-label="Excluir caixinha" onClick={() => excluir(g)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: 4 }}><Trash2 size={15} /></button>
            </div>
          )}
        </div>
      ))}

      {aberto === 'novo' && formulario}

      {/* Investido como "Caixinha / resgate imediato" sem caixinha ligada: aparece aqui e pode ser vinculado */}
      {semVinculo.ids.length > 0 && Math.abs(semVinculo.valor) > 0.004 && (
        <div style={{ borderBottom: '1px solid var(--border)', padding: '8px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 10, height: 10, borderRadius: 5, background: '#14b8a6', flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Caixinha / resgate imediato</div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                {formatBRL(semVinculo.valor)} · ainda não ligado a uma caixinha
              </div>
            </div>
          </div>
          {onUpdateMany && (goals || []).length > 0 && (
            <select
              value="" disabled={vinculando}
              onChange={e => e.target.value && vincular(e.target.value)}
              style={{ ...campo, marginTop: 8 }}
            >
              <option value="">Vincular a uma caixinha…</option>
              {goals.map(g => <option key={g.id} value={g.id}>{g.nome}</option>)}
            </select>
          )}
          {(goals || []).length === 0 && (
            <p style={{ margin: '6px 0 0', fontSize: 11, color: 'var(--text-muted)' }}>
              Crie uma caixinha acima para poder vincular este valor a ela.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
