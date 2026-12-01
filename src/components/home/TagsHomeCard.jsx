import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { formatBRL } from '../../utils/formatters';
import { computeTagStats, limitesDoMes, SEM_TAG } from '../../utils/tags';
import { eventosDaVisao, gastoNoDia, periodoTags, porDiaDaTag, rotuloParcela, VISOES_TAG, visaoValida } from '../../utils/tagsHome';
import { mesDoOrcamento, rotuloMesOrcamento } from '../../utils/orcamentoMes';

const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const dm = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
const diaSemana = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return DIAS[new Date(y, m - 1, d).getDay()];
};

const COR_NIVEL = { ok: '#10b981', alerta: '#f59e0b', estourou: '#ef4444' };
const MAX_LINHAS = 5;
const CHAVE_VISAO = 'matoba:tagsHomeVisao';

/**
 * "Gastos por tag" na Home: ranking das tags que mais pesaram no ACUMULADO DO MÊS ATÉ a data navegada (do dia 1º até a
 * data), com o limite da tag quando existe e o detalhe dia a dia ao tocar. Gasto = o que saiu da conta (mesma regra do orçamento).
 */
export default function TagsHomeCard({ transactions, tags, selectedDate, hideValues = false, onNavigateSettings }) {
  const fmt = (n) => (hideValues ? '•••' : formatBRL(n));
  const modo = 'acumulado';
  const [verTodas, setVerTodas] = useState(false);
  const [aberta, setAberta] = useState(null); // { id, ref } — ref = período/visão em que foi aberta (some se mudar)
  const [visao, setVisao] = useState(() => {
    try { return visaoValida(localStorage.getItem(CHAVE_VISAO)); } catch { return 'conta'; }
  });
  const escolherVisao = (v) => {
    setVisao(v);
    try { localStorage.setItem(CHAVE_VISAO, v); } catch { /* sem armazenamento: vale só nesta sessão */ }
  };
  const porCompra = visao === 'compra';

  const { from, to } = periodoTags(selectedDate, modo);
  const ref = `${modo}|${visao}|${from}|${to}`;

  const eventos = useMemo(() => eventosDaVisao(transactions, from, to, visao), [transactions, from, to, visao]);
  const stats = useMemo(() => computeTagStats(eventos, tags), [eventos, tags]);
  const doDia = useMemo(() => gastoNoDia(eventos, selectedDate, tags), [eventos, selectedDate, tags]);
  const limites = useMemo(
    () => Object.fromEntries(limitesDoMes(tags, stats).map(l => [l.id, l])),
    [tags, stats]
  );

  const abertaId = aberta && aberta.ref === ref ? aberta.id : null;
  const dias = useMemo(() => (abertaId ? porDiaDaTag(eventos, abertaId, tags) : []), [eventos, abertaId, tags]);
  const abertaMeta = abertaId ? stats.list.find(t => t.id === abertaId) : null;

  const rotulo = rotuloMesOrcamento(mesDoOrcamento(selectedDate));
  const ateTexto = `até ${dm(selectedDate)}`;

  const semTagsCriadas = !(tags || []).length;
  const maior = Math.max(...stats.list.map(t => t.value), 1);
  const linhas = verTodas ? stats.list : stats.list.slice(0, MAX_LINHAS);

  return (
    <>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
            🏷️ Gastos por tag{rotulo ? ` — ${rotulo}` : ''}
          </span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>acumulado do mês {ateTexto}</span>
        </div>
        <div role="group" aria-label="Como contar os gastos" style={{ display: 'flex', gap: 6, marginTop: 10 }}>
          {VISOES_TAG.map(v => {
            const ativo = v.id === visao;
            return (
              <button
                key={v.id} type="button" aria-pressed={ativo} onClick={() => escolherVisao(v.id)}
                style={{ flex: 1, padding: '6px 8px', borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: `1px solid ${ativo ? 'var(--primary)' : 'var(--border)'}`, background: ativo ? 'var(--primary)' : 'transparent', color: ativo ? '#fff' : 'var(--text-secondary)' }}
              >
                {v.label}
              </button>
            );
          })}
        </div>

        {semTagsCriadas && stats.list.length === 0 ? (
          <button
            type="button" onClick={onNavigateSettings}
            style={{ width: '100%', marginTop: 12, padding: 12, borderRadius: 12, textAlign: 'left', cursor: 'pointer', background: 'transparent', border: '1px dashed var(--border)', color: 'var(--text-secondary)', fontSize: 12 }}
          >
            Você ainda não criou tags. Toque para criar em Configurações → Tags e acompanhar os gastos por tag aqui.
          </button>
        ) : stats.list.length === 0 ? (
          <p style={{ margin: '12px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>Nenhum gasto neste período.</p>
        ) : (
          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {linhas.map(t => {
              const lim = porCompra ? null : (limites[t.id] || null); // limite da tag acompanha "Saiu da conta"
              const cor = lim ? COR_NIVEL[lim.nivel] : t.cor;
              const largura = lim ? Math.min(lim.pct, 100) : (t.value / maior) * 100;
              const noDia = doDia[t.id] || 0;
              return (
                <button
                  key={t.id} type="button" onClick={() => setAberta({ id: t.id, ref })}
                  style={{ width: '100%', background: 'none', border: 'none', padding: 0, textAlign: 'left', cursor: 'pointer' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, fontSize: 13, color: 'var(--text-primary)' }}>
                      <span style={{ width: 9, height: 9, borderRadius: '50%', background: t.cor, flexShrink: 0 }} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.label}</span>
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: lim?.nivel === 'estourou' ? 'var(--saida)' : 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                      {fmt(t.value)}
                    </span>
                  </div>
                  <div style={{ height: 6, borderRadius: 3, background: 'var(--bg-surface)', overflow: 'hidden' }}>
                    <div style={{ width: `${largura}%`, height: '100%', borderRadius: 3, background: cor, transition: 'width 0.4s' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 3, fontSize: 10, color: 'var(--text-muted)' }}>
                    <span>
                      {t.id === SEM_TAG ? 'ainda sem tag — toque para ver' : `${t.pct}% do total · ${t.count} lançamento${t.count === 1 ? '' : 's'}`}
                      {noDia > 0 ? ` · no dia +${fmt(noDia)}` : ''}
                    </span>
                    {lim && (
                      <span style={{ color: cor, fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {hideValues ? `${Math.round(lim.pct)}%` : `${formatBRL(lim.gasto)} de ${formatBRL(lim.limite)} (${Math.round(lim.pct)}%)`}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}

            {stats.list.length > MAX_LINHAS && (
              <button type="button" onClick={() => setVerTodas(v => !v)} style={{ background: 'none', border: 'none', fontSize: 12, color: 'var(--primary)', cursor: 'pointer', padding: 0, textAlign: 'left' }}>
                {verTodas ? 'Mostrar só as maiores' : `Ver todas as tags (${stats.list.length})`}
              </button>
            )}
            <p style={{ margin: 0, fontSize: 10, color: 'var(--text-muted)' }}>
              Total no período: {fmt(stats.total)} · {porCompra
                ? 'pela data da compra; parcelas contam no mesmo dia de cada mês. O limite da tag só aparece em "Saiu da conta".'
                : 'o que saiu da conta (fatura do cartão conta quando é paga).'} Aportes não entram.
            </p>
          </div>
        )}
      </div>

      {abertaMeta && (
        <div
          onClick={e => { if (e.target === e.currentTarget) setAberta(null); }}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 1000, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
        >
          <div style={{ width: '100%', maxWidth: 480, maxHeight: '80vh', overflowY: 'auto', background: 'var(--bg-card)', borderRadius: '20px 20px 0 0', padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
                <span style={{ width: 11, height: 11, borderRadius: '50%', background: abertaMeta.cor }} />
                {abertaMeta.label}
              </span>
              <button type="button" onClick={() => setAberta(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}>
                <X size={20} />
              </button>
            </div>
            <p style={{ margin: '0 0 14px', fontSize: 12, color: 'var(--text-secondary)' }}>
              {fmt(abertaMeta.value)} em {rotulo} {ateTexto} · dia a dia{porCompra ? ' · por data da compra' : ''}
            </p>
            {dias.map(d => (
              <div key={d.date} style={{ marginBottom: 12, opacity: d.date === selectedDate ? 1 : 0.92 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, color: d.date === selectedDate ? 'var(--primary)' : 'var(--text-secondary)', paddingBottom: 3, borderBottom: '1px solid var(--border)' }}>
                  <span>{diaSemana(d.date)}, {dm(d.date)}{d.date === selectedDate ? ' · dia selecionado' : ''}</span>
                  <span>{fmt(d.total)}</span>
                </div>
                {d.itens.map((i, k) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '5px 0', fontSize: 13, color: 'var(--text-primary)' }}>
                    <span style={{ minWidth: 0 }}>
                      {i.descricao}
                      {i.cartao && <span style={{ fontSize: 11, color: 'var(--cartao)' }}> 💳</span>}
                      {rotuloParcela(i.parcela) && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}> · {rotuloParcela(i.parcela)}</span>}
                      {i.dataCompra && i.dataCompra !== d.date && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}> compra {dm(i.dataCompra)}</span>}
                    </span>
                    <span style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{fmt(i.valor)}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
