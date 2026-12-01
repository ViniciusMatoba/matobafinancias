import { useEffect, useMemo, useState } from 'react';
import { Link } from 'lucide-react';
import { formatBRL, formatDate } from '../../utils/formatters';
import { avisoDeDuplicidadeNoVinculo, dadosDoVinculo, faturasSemCartao, resumoDeVinculos } from '../../utils/vinculoCartao';
import { limparVoltar, marcarVoltar } from '../../utils/projecaoFoco';

const MAX_LISTA = 15;
const linkBtn = { padding: '4px 8px', borderRadius: 8, fontSize: 11, fontWeight: 600, background: 'transparent', color: 'var(--primary)', border: '1px solid var(--primary)', cursor: 'pointer' };

/**
 * Vincular lançamentos de fatura aos cartões cadastrados, UM A UM e com conferência: cada linha mostra o lançamento, o
 * cartão sugerido (só sugestão: nada é gravado sem você tocar em "Vincular") e um atalho para ver o dia na Projeção.
 * Vincular não muda datas nem valores do caixa; só liga o lançamento ao cartão (fatura, limite, histórico, avisos).
 */
export default function VincularFaturasCartao({ cards = [], transactions = [], onUpdateTransaction, onAbrirNaProjecao }) {
  const [escolhas, setEscolhas] = useState({});   // id -> cardId (o que o usuário escolheu)
  const [busy, setBusy] = useState({});
  const [erro, setErro] = useState('');
  const [feitos, setFeitos] = useState(0);
  const [todas, setTodas] = useState(false);

  useEffect(() => { limparVoltar('cartoes'); }, []);

  const itens = useMemo(() => faturasSemCartao(transactions, cards), [transactions, cards]);
  const resumo = useMemo(() => resumoDeVinculos(transactions, cards), [transactions, cards]);
  if (cards.length === 0 || (resumo.total === 0 && itens.length === 0 && feitos === 0)) return null;

  const nomeDoCartao = Object.fromEntries(cards.map(c => [c.id, c.nome]));
  const porCartaoTexto = Object.entries(resumo.porCartao).map(([id, n]) => `${nomeDoCartao[id] || 'Cartão'}: ${n}`).join(' · ');
  const retrato = (
    <p style={{ margin: '0 0 10px', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
      Lançamentos de cartão: <strong>{resumo.total}</strong> · vinculados a um cartão cadastrado: <strong>{resumo.vinculados}</strong>
      {resumo.sem > 0 ? <> · <span style={{ color: 'var(--saida)' }}>sem cartão: <strong>{resumo.sem}</strong></span></> : null}
      {resumo.orfaos > 0 ? <> · <span style={{ color: 'var(--saida)' }}>com cartão que não existe mais: <strong>{resumo.orfaos}</strong></span></> : null}
      {porCartaoTexto ? <><br />{porCartaoTexto}</> : null}
    </p>
  );

  if (itens.length === 0 && feitos === 0) {
    return (
      <div style={{ marginTop: 20 }}>
        <p style={{ margin: '0 0 6px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>🔗 Faturas e cartões</p>
        {retrato}
        <p style={{ margin: 0, fontSize: 12, color: '#10b981', fontWeight: 600 }}>✅ Todas as faturas de cartão já estão vinculadas a um cartão cadastrado.</p>
      </div>
    );
  }

  const cardIdDe = (it) => escolhas[it.tx.id] ?? it.sugestao?.cardId ?? '';

  const vincular = async (it) => {
    const cardId = cardIdDe(it);
    if (!cardId || !onUpdateTransaction || busy[it.tx.id]) return;
    setBusy(b => ({ ...b, [it.tx.id]: true }));
    setErro('');
    try {
      await onUpdateTransaction(it.tx.id, dadosDoVinculo(it, cardId));
      setFeitos(n => n + 1);
    } catch {
      setErro('Não foi possível salvar o vínculo. Verifique a conexão e tente de novo.');
    } finally {
      setBusy(b => ({ ...b, [it.tx.id]: false }));
    }
  };

  const verNaProjecao = (it) => {
    if (!onAbrirNaProjecao || !it.tx.dataInicio) return;
    marcarVoltar('cartoes');
    onAbrirNaProjecao(it.tx.dataInicio, 'vinculo');
  };

  const lista = todas ? itens : itens.slice(0, MAX_LISTA);

  return (
    <div style={{ marginTop: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <Link size={15} color="var(--primary)" />
        <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>Faturas sem cartão vinculado</p>
        {itens.length > 0 && (
          <span style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', borderRadius: 20, padding: '1px 8px', fontSize: 11, fontWeight: 700 }}>
            {itens.length}
          </span>
        )}
      </div>
      {retrato}
      <p style={{ margin: '0 0 12px', fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>
        Confira cada lançamento e escolha o cartão. O cartão sugerido é só uma sugestão: nada é salvo até você tocar em "Vincular".
        Vincular não muda datas nem valores da Projeção; só liga a fatura ao cartão (limite, histórico e avisos).
      </p>

      {feitos > 0 && (
        <p style={{ margin: '0 0 10px', fontSize: 13, color: '#10b981', fontWeight: 600 }}>
          ✅ {feitos} fatura{feitos > 1 ? 's' : ''} vinculada{feitos > 1 ? 's' : ''}.{itens.length === 0 ? ' Nada mais pendente.' : ''}
        </p>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {lista.map(it => {
          const cardId = cardIdDe(it);
          const aviso = avisoDeDuplicidadeNoVinculo(it, cardId, transactions);
          const sugerido = it.sugestao && !escolhas[it.tx.id] && it.sugestao.cardId === cardId;
          return (
            <div key={it.tx.id} style={{ background: 'var(--bg-card)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 12, padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div style={{ minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{it.tx.descricao || 'Fatura sem descrição'}</p>
                  <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)' }}>
                    {formatDate(it.tx.dataInicio)} · {formatBRL(it.tx.valor)}
                    {it.kind === 'saida' ? ' · lançada como saída' : ''}
                    {it.situacao === 'orfao' ? ' · ligada a um cartão que não existe mais' : ''}
                    {Array.isArray(it.tx.itens) && it.tx.itens.length > 0 ? ` · ${it.tx.itens.length} ite${it.tx.itens.length > 1 ? 'ns' : 'm'}` : ''}
                  </p>
                </div>
                {onAbrirNaProjecao && (
                  <button type="button" onClick={() => verNaProjecao(it)} style={{ ...linkBtn, flexShrink: 0 }}>📅 ver na Projeção</button>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <select value={cardId} onChange={e => setEscolhas(m => ({ ...m, [it.tx.id]: e.target.value }))} style={{ flex: 1, fontSize: 13 }}>
                  <option value="">Selecione o cartão…</option>
                  {cards.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select>
                <button type="button" onClick={() => vincular(it)} disabled={!cardId || busy[it.tx.id]}
                  style={{ padding: '8px 14px', borderRadius: 10, fontSize: 13, fontWeight: 600, flexShrink: 0, background: cardId ? 'var(--primary)' : 'var(--bg-surface)', color: cardId ? '#fff' : 'var(--text-muted)', border: '1px solid var(--border)', cursor: cardId ? 'pointer' : 'default' }}>
                  {busy[it.tx.id] ? '…' : 'Vincular'}
                </button>
              </div>
              {sugerido && <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)' }}>Sugerido: {it.sugestao.motivo}.</p>}
              {aviso && <p style={{ margin: 0, fontSize: 11, color: '#f59e0b', lineHeight: 1.4 }}>⚠️ {aviso}</p>}
            </div>
          );
        })}
      </div>

      {itens.length > MAX_LISTA && (
        <button type="button" onClick={() => setTodas(v => !v)} style={{ marginTop: 10, background: 'none', border: 'none', padding: 0, fontSize: 12, color: 'var(--primary)', cursor: 'pointer' }}>
          {todas ? 'Mostrar só as primeiras' : `Ver todas (${itens.length})`}
        </button>
      )}
      {erro && <p style={{ margin: '10px 0 0', fontSize: 12, color: 'var(--saida)' }}>{erro}</p>}
    </div>
  );
}
