import { useState, useMemo } from 'react';
import { ShieldCheck, TrendingUp, Info, Check, AlertTriangle } from 'lucide-react';
import { formatBRL } from '../../utils/formatters';
import { totalInvestidoAte } from '../../utils/investido';
import { CLASSE_POR_ID, investidoPorOrigem, itensPorOrigem, rotuloOrigem } from '../../utils/classesInvestimento';
import AportesClassifier from './AportesClassifier';
import InvestidoCard from './InvestidoCard';
import CaixinhasManager from './CaixinhasManager';
import { calcularSobraSegura, SOBRA_MINIMA } from '../../utils/projectionCalc';
import { reservaDaCaixinha, acharCaixinhaReserva } from '../../utils/caixinha';
import { ritmoDaReserva, projecaoReserva, rotuloMes } from '../../utils/reservaRitmo';


const CLASSES_LABELS = CLASSE_POR_ID;

const PERFIS = [
  { id: 'concursado', label: 'Concursado/Servidor', mesesMin: 3, mesesMax: 3, rec: 3, desc: 'Alta estabilidade — 3 meses recomendados' },
  { id: 'clt',        label: 'CLT',                 mesesMin: 4, mesesMax: 6, rec: 6, desc: 'Estabilidade moderada — 4 a 6 meses recomendados' },
  { id: 'pj',         label: 'PJ / Autônomo',       mesesMin: 6, mesesMax: 12, rec: 12, desc: 'Renda variável — 6 a 12 meses recomendados' },
];

function MultiDonut({ segments, size = 96 }) {
  const r = (size / 2) - 8;
  const circ = 2 * Math.PI * r;
  const cx = size / 2, cy = size / 2;
  const offsets = segments.map((_, i) => (segments.slice(0, i).reduce((t, x) => t + x.pct, 0) / 100) * circ);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--border)" strokeWidth="9" />
      {segments.map((s, i) => {
        const dash = (s.pct / 100) * circ;
        const el = (
          <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.cor} strokeWidth="9"
            strokeDasharray={`${dash} ${circ - dash}`}
            strokeDashoffset={-offsets[i]}
            transform={`rotate(-90 ${cx} ${cy})`}
            strokeLinecap="butt" />
        );
        return el;
      })}
    </svg>
  );
}

function DonutProgress({ pct, cor, size = 72 }) {
  const r = (size / 2) - 7;
  const circ = 2 * Math.PI * r;
  const dash = Math.min(pct / 100, 1) * circ;
  const cx = size / 2, cy = size / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--border)" strokeWidth="7" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={cor} strokeWidth="7"
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        transform={`rotate(-90 ${cx} ${cy})`}
        style={{ transition: 'stroke-dasharray 0.6s ease' }} />
      <text x={cx} y={cy + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--text-primary)">
        {Math.min(Math.round(pct), 100)}%
      </text>
    </svg>
  );
}

export default function InvestimentosScreen({ transactions, wallets, goals, config, onSaveConfig, onAddGoal, onUpdateGoal, onRemoveGoal, onUpdateMany, onAdd, onRemove }) {
  const today = new Date().toISOString().slice(0, 10);

  // ── Config persistida ────────────────────────────────────────────────────────
  const inv = config?.investimentos || {};
  const [perfil,        setPerfil]       = useState(inv.perfil        || '');
  const [mesesMeta,     setMesesMeta]    = useState(inv.mesesMeta     || 0);
  const [despesasMens,  setDespesasMens] = useState(inv.despesasMens  || 0);
  const [reservaEscolhida, setReservaEscolhida] = useState(inv.reservaGoalId || '');
  // Sem escolha explícita, vale a caixinha de nome "Reserva de Emergência" (mesma regra da Home)
  const reservaGoalId = reservaEscolhida || acharCaixinhaReserva(goals, null)?.id || '';

  // ── Sugestão automática de despesas fixas mensais ────────────────────────────
  const despesasSugeridas = useMemo(() => {
    if (!transactions?.length) return 0;
    // usa valor direto das recorrentes
    const recorrentes = transactions.filter(t =>
      (t.frequencia === 'mensal' || t.frequencia === 'quinzenal' || t.frequencia === 'semanal') &&
      ['fixo', 'saida', 'cartao'].includes(t.tipo)
    );
    const soma = recorrentes.reduce((acc, t) => acc + (Number(t.valor) || 0), 0);
    return Math.round(soma);
  }, [transactions]);

  // ── Saldo acumulado da caixinha de reserva ───────────────────────────────────
  // Mesmo número da tela Metas: lançamentos ligados à caixinha por metaId (saída subtrai, o resto soma)
  const reservaAtual = useMemo(
    () => reservaDaCaixinha(transactions, goals, reservaGoalId),
    [reservaGoalId, goals, transactions]
  );

  // ── Sobra segura (valor disponível para poupar) ──────────────────────────────
  // `investivel` já é 0 quando a sobra está abaixo do mínimo (SOBRA_MINIMA); `proxima` é a próxima data em que ela cresce
  const sobraInfo = useMemo(
    () => calcularSobraSegura(transactions || [], wallets || [], 45),
    [transactions, wallets]
  );
  const sobraSegura = sobraInfo.investivel;

  // ── Derived ──────────────────────────────────────────────────────────────────
  const perfilObj     = PERFIS.find(p => p.id === perfil);
  const metaTotal     = (despesasMens || despesasSugeridas) * (mesesMeta || (perfilObj?.rec || 0));
  const reservaPct    = metaTotal > 0 ? (reservaAtual / metaTotal) * 100 : 0;
  const reservaCompleta = reservaAtual >= metaTotal && metaTotal > 0;
  const faltaReserva  = Math.max(metaTotal - reservaAtual, 0);

  // Projeção no ritmo REAL de aportes (mediana dos últimos 3 meses completos da caixinha de reserva)
  const ritmoReserva = useMemo(
    () => ritmoDaReserva({ transactions, goalId: reservaGoalId, hoje: today }),
    [transactions, reservaGoalId, today]
  );
  const projecaoRitmo = projecaoReserva({ falta: faltaReserva, ritmoMensal: ritmoReserva.ritmoMensal, hoje: today });

  const aporteRecomendado = sobraSegura;
  const aporteReserva     = reservaCompleta ? 0 : aporteRecomendado * 0.6;
  const aporteInvest      = reservaCompleta ? aporteRecomendado : aporteRecomendado * 0.4;

  // ── Total investido (exceto reserva) ─────────────────────────────────────────
  const totalInvestido = useMemo(() => totalInvestidoAte(transactions, today), [transactions, today]);

  // ── Alocação por classe de investimento ──────────────────────────────────────
  // Por origem: a reserva e as demais caixinhas aparecem como tal (antes caíam em "Outro"); já inclui resgates e rendimentos
  const alocacaoPorClasse = useMemo(() => {
    const totals = investidoPorOrigem(transactions || [], today, reservaGoalId || null);
    const total = Object.values(totals).reduce((a, b) => a + b, 0);
    if (total <= 0) return { total: 0, segments: [] };
    const segments = Object.entries(totals)
      .filter(([, v]) => v > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([classe, valor]) => {
        const pct = (valor / total) * 100;
        const seg = { classe, valor, pct, cor: classe === 'reserva' ? '#22c55e' : (CLASSES_LABELS[classe]?.cor || '#6b7280'), label: rotuloOrigem(classe) };
        return seg;
      });
    return { total, segments };
  }, [transactions, today, reservaGoalId]);

  // Configuração feita uma vez: depois de salva, a tela só mostra um resumo com "Editar"
  const configurado = !!(inv.perfil && inv.mesesMeta > 0 && inv.despesasMens > 0);
  const [editandoConfig, setEditandoConfig] = useState(!configurado);
  const [erroConfig, setErroConfig] = useState('');
  const [aberto, setAberto] = useState(null); // 'classificar' | null — editor de classificação dentro de "Total investido"
  const [classeAberta, setClasseAberta] = useState(null);

  const handleSave = () => {
    const despVal = despesasMens || despesasSugeridas;
    const meses = mesesMeta || (perfilObj?.rec || 0);
    if (!perfil) { setErroConfig('Escolha o tipo de trabalho.'); return; }
    if (!(meses >= 1)) { setErroConfig('Informe quantos meses de reserva você quer (1 ou mais).'); return; }
    if (!(despVal > 0)) { setErroConfig('Informe suas despesas fixas mensais.'); return; }
    setErroConfig('');
    onSaveConfig({
      investimentos: {
        ...inv,
        perfil,
        mesesMeta: meses,
        despesasMens: despVal,
        reservaGoalId,
      }
    });
    setEditandoConfig(false);
  };

  const cancelarEdicao = () => {
    setPerfil(inv.perfil || ''); setMesesMeta(inv.mesesMeta || 0);
    setDespesasMens(inv.despesasMens || 0); setReservaEscolhida(inv.reservaGoalId || '');
    setErroConfig(''); setEditandoConfig(false);
  };

  // Escolher a caixinha da reserva em "Suas caixinhas" já grava (a configuração fica fechada depois de salva)
  const usarComoReserva = (id) => {
    setReservaEscolhida(id);
    onSaveConfig({ investimentos: { ...inv, reservaGoalId: id } });
  };

  const hasSetup = perfil && (mesesMeta || perfilObj?.rec) && (despesasMens || despesasSugeridas);

  // Alocação: por classe, o que compõe cada uma (aportes por descrição, resgates e rendimentos)
  const itensDaClasse = useMemo(() => itensPorOrigem(transactions || [], today, reservaGoalId || null), [transactions, today, reservaGoalId]);

  const configCard = (
        <div style={{ background: 'var(--bg-surface)', borderRadius: 16, padding: 16, border: '1px solid var(--border)' }}>
          <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
            <ShieldCheck size={14} style={{ marginRight: 6, verticalAlign: 'middle', color: '#10b981' }} />
            Reserva de Emergência
          </p>

          {/* Perfil */}
          <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Tipo de trabalho</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
            {PERFIS.map(p => (
              <button key={p.id} onClick={() => {
                setPerfil(p.id);
                if (!mesesMeta) setMesesMeta(p.rec);
              }} style={{
                padding: '10px 14px', borderRadius: 12, textAlign: 'left', cursor: 'pointer',
                background: perfil === p.id ? 'rgba(16,185,129,0.12)' : 'var(--bg-primary)',
                border: `1px solid ${perfil === p.id ? '#10b981' : 'var(--border)'}`,
                color: 'var(--text-primary)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{p.label}</span>
                  {perfil === p.id && <Check size={14} color="#10b981" />}
                </div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.desc}</span>
              </button>
            ))}
          </div>

          {/* Meses */}
          {perfilObj && (
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                Meses de reserva — recomendado para o seu perfil: {perfilObj.mesesMin === perfilObj.mesesMax ? perfilObj.rec : `${perfilObj.mesesMin} a ${perfilObj.mesesMax}`}
              </label>
              <input
                type="number" min="1" max="120" step="1" inputMode="numeric"
                value={mesesMeta || ''}
                placeholder={String(perfilObj.rec)}
                onChange={e => setMesesMeta(Math.max(0, Math.floor(Number(e.target.value)) || 0))}
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: 12, fontSize: 14,
                  background: 'var(--bg-primary)', border: '1px solid var(--border)',
                  color: 'var(--text-primary)', boxSizing: 'border-box',
                }} />
            </div>
          )}

          {/* Despesas mensais */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
              Despesas fixas mensais
              {despesasSugeridas > 0 && !despesasMens && (
                <span style={{ marginLeft: 6, fontSize: 11, color: '#6366f1', cursor: 'pointer' }}
                  onClick={() => setDespesasMens(despesasSugeridas)}>
                  (usar sugestão: {formatBRL(despesasSugeridas)})
                </span>
              )}
            </label>
            <input
              type="number" min="0" inputMode="numeric"
              value={despesasMens || ''}
              placeholder={despesasSugeridas > 0 ? `Sugerido: ${formatBRL(despesasSugeridas)}` : 'R$ 0,00'}
              onChange={e => setDespesasMens(Number(e.target.value))}
              style={{
                width: '100%', padding: '10px 14px', borderRadius: 12, fontSize: 14,
                background: 'var(--bg-primary)', border: '1px solid var(--border)',
                color: 'var(--text-primary)', boxSizing: 'border-box',
              }} />
          </div>

          {/* Caixinha vinculada */}
          {goals?.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                Caixinha da reserva de emergência
              </label>
              <select value={reservaEscolhida} onChange={e => setReservaEscolhida(e.target.value)}
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: 12, fontSize: 13,
                  background: 'var(--bg-primary)', border: '1px solid var(--border)',
                  color: 'var(--text-primary)', boxSizing: 'border-box',
                }}>
                <option value="">— Nenhuma vinculada —</option>
                {goals.map(g => (
                  <option key={g.id} value={g.id}>{g.nome}</option>
                ))}
              </select>
            </div>
          )}

          {/* Aviso onde guardar */}
          <div style={{
            background: 'rgba(99,102,241,0.08)', borderRadius: 10, padding: '10px 12px',
            border: '1px solid rgba(99,102,241,0.2)', marginBottom: 14,
          }}>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              <Info size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} />
              <strong>Onde guardar:</strong> prefira conta corrente ou caixinha com resgate imediato (ex: CDB diário, Tesouro Selic).
              Nunca imobilize a reserva em investimentos sem liquidez imediata.
            </p>
          </div>

          {erroConfig && (
            <p style={{ margin: '0 0 10px', fontSize: 12, color: 'var(--saida, #ef4444)' }}>{erroConfig}</p>
          )}
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={handleSave} style={{
              flex: 1, padding: '12px', borderRadius: 12, fontSize: 14, fontWeight: 700,
              background: 'var(--primary)', color: '#fff', border: 'none', cursor: 'pointer',
            }}>
              Salvar configuração
            </button>
            {configurado && (
              <button onClick={cancelarEdicao} style={{
                padding: '12px 16px', borderRadius: 12, fontSize: 14, cursor: 'pointer',
                background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)',
              }}>
                Cancelar
              </button>
            )}
          </div>
        </div>
  );

  return (
    <div style={{ flex: 1, overflowY: 'auto', background: 'var(--bg-primary)', paddingBottom: 96 }}>
      {/* Header */}
      <div style={{ padding: '20px 20px 0', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 38, height: 38, borderRadius: 12, background: 'linear-gradient(135deg,#10b981,#059669)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <TrendingUp size={20} color="#fff" />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>Investimentos</h1>
          <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)' }}>Planejamento e alocação</p>
        </div>
      </div>

      <div style={{ padding: '16px 16px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>

        {/* Primeira vez: a configuração vem antes, pois sem ela não há progresso para mostrar */}
        {!configurado && configCard}

        {/* ── Card: Progresso da reserva ──────────────────────────────────────── */}
        {hasSetup && (
          <div style={{ background: 'var(--bg-surface)', borderRadius: 16, padding: 16, border: `1px solid ${reservaCompleta ? 'rgba(16,185,129,0.4)' : 'var(--border)'}` }}>
            {reservaCompleta ? (
              <div style={{ textAlign: 'center', padding: '8px 0' }}>
                <div style={{ fontSize: 36, marginBottom: 8 }}>🎉</div>
                <p style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 700, color: '#10b981' }}>
                  Reserva de emergência completa!
                </p>
                <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--text-secondary)' }}>
                  Você atingiu {formatBRL(metaTotal)}. Agora 100% da sua sobra vai para investimentos.
                </p>
                <div style={{ background: 'rgba(16,185,129,0.1)', borderRadius: 12, padding: '12px 16px', border: '1px solid rgba(16,185,129,0.3)' }}>
                  <p style={{ margin: '0 0 4px', fontSize: 12, color: 'var(--text-muted)' }}>Disponível para investir por mês</p>
                  <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#10b981' }}>{formatBRL(aporteInvest)}</p>
                </div>
              </div>
            ) : (
              <>
                <p style={{ margin: '0 0 14px', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                  Progresso da reserva
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                  <DonutProgress pct={reservaPct} cor="#10b981" size={80} />
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: '0 0 2px', fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' }}>
                      {formatBRL(reservaAtual)}
                    </p>
                    <p style={{ margin: '0 0 6px', fontSize: 12, color: 'var(--text-muted)' }}>
                      de {formatBRL(metaTotal)} ({mesesMeta || perfilObj?.rec} meses × {formatBRL(despesasMens || despesasSugeridas)})
                    </p>
                    <p style={{ margin: 0, fontSize: 12, color: '#f59e0b' }}>
                      Falta {formatBRL(faltaReserva)}
                    </p>
                  </div>
                </div>

                {!reservaGoalId && (
                  <p style={{ margin: '0 0 12px', fontSize: 12, color: '#f59e0b', lineHeight: 1.5 }}>
                    ⚠️ Nenhuma caixinha está marcada como reserva, por isso o valor está zerado. Em "Suas caixinhas", toque em "Usar na reserva" na caixinha certa.
                  </p>
                )}

                {/* Distribuição recomendada */}
                <div style={{ background: 'var(--bg-primary)', borderRadius: 12, padding: 12, marginBottom: 12 }}>
                  <p style={{ margin: '0 0 10px', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
                    Distribuição recomendada da sobra mensal ({formatBRL(sobraSegura)})
                  </p>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                    <div style={{ flex: 6, background: 'rgba(16,185,129,0.15)', borderRadius: 8, padding: '8px 10px', textAlign: 'center' }}>
                      <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)' }}>Reserva (60%)</p>
                      <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#10b981' }}>{formatBRL(aporteReserva)}</p>
                    </div>
                    <div style={{ flex: 4, background: 'rgba(99,102,241,0.12)', borderRadius: 8, padding: '8px 10px', textAlign: 'center' }}>
                      <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)' }}>Investir (40%)</p>
                      <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--primary)' }}>{formatBRL(aporteInvest)}</p>
                    </div>
                  </div>

                  {/* Barra proporcional */}
                  <div style={{ display: 'flex', borderRadius: 6, overflow: 'hidden', height: 8 }}>
                    <div style={{ flex: 6, background: '#10b981' }} />
                    <div style={{ flex: 4, background: 'var(--primary)' }} />
                  </div>
                </div>

                {sobraSegura === 0 && (
                  <p style={{ margin: '0 0 8px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
                    Sem sobra segura para investir hoje (menos de {formatBRL(SOBRA_MINIMA)} livres nos próximos 45 dias).
                  </p>
                )}
                {sobraInfo.proxima && (
                  <p style={{ margin: '0 0 8px', fontSize: 12, color: 'var(--text-secondary)', textAlign: 'center' }}>
                    📈 A partir de {sobraInfo.proxima.data.slice(8, 10)}/{sobraInfo.proxima.data.slice(5, 7)} a sobra segura sobe para {formatBRL(sobraInfo.proxima.valor)}
                  </p>
                )}

                {/* Estimativa de conclusão: a principal é no seu ritmo real; a da sugestão vem logo abaixo */}
                {faltaReserva > 0 && (
                  <div style={{ textAlign: 'center' }}>
                    {projecaoRitmo.semRitmo ? (
                      <p style={{ margin: '0 0 4px', fontSize: 12, color: 'var(--text-muted)' }}>
                        ⏱ Sem aportes na reserva nos últimos meses — ainda não dá para projetar quando ela completa.
                      </p>
                    ) : (
                      <p style={{ margin: '0 0 4px', fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
                        ⏱ No seu ritmo ({formatBRL(ritmoReserva.ritmoMensal)}/mês{ritmoReserva.mesesBase === 1 ? ', só 1 mês de histórico' : ''}):{' '}
                        {projecaoRitmo.maisDeDezAnos
                          ? 'mais de 10 anos para completar a reserva'
                          : `${projecaoRitmo.meses} ${projecaoRitmo.meses === 1 ? 'mês' : 'meses'} — ${rotuloMes(projecaoRitmo.previsto)}`}
                      </p>
                    )}
                    {aporteReserva > 0 && (
                      <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)' }}>
                        Se você aportar a sugestão ({formatBRL(aporteReserva)}/mês): {Math.ceil(faltaReserva / aporteReserva)} {Math.ceil(faltaReserva / aporteReserva) === 1 ? 'mês' : 'meses'}
                      </p>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Configuração já salva: só um resumo com "Editar" (o formulário abre no mesmo lugar) */}
        {configurado && (editandoConfig ? configCard : (
          <div style={{ background: 'var(--bg-surface)', borderRadius: 16, padding: '12px 16px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldCheck size={16} style={{ color: '#10b981', flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                {PERFIS.find(p => p.id === inv.perfil)?.label || 'Perfil'} · {inv.mesesMeta} {inv.mesesMeta === 1 ? 'mês' : 'meses'} de reserva
              </p>
              <p style={{ margin: '2px 0 0', fontSize: 11, color: 'var(--text-muted)' }}>
                Despesas fixas {formatBRL(inv.despesasMens)}/mês{inv.reservaGoalId ? ` · caixinha: ${goals?.find(g => g.id === inv.reservaGoalId)?.nome || '—'}` : ' · sem caixinha vinculada'}
              </p>
            </div>
            <button type="button" onClick={() => setEditandoConfig(true)} style={{ fontSize: 12, fontWeight: 600, padding: '6px 12px', borderRadius: 8, background: 'transparent', color: 'var(--primary)', border: '1px solid var(--primary)', cursor: 'pointer' }}>
              Editar
            </button>
          </div>
        ))}

        {/* ── Card: Total investido (com edição da classificação) ───────────── */}
        {totalInvestido > 0 && (
          <div style={{ background: 'var(--bg-surface)', borderRadius: 16, padding: 16, border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                <TrendingUp size={14} style={{ marginRight: 6, verticalAlign: 'middle', color: 'var(--investimento)' }} />
                Total investido
              </p>
              <button type="button" onClick={() => setAberto(a => (a === 'classificar' ? null : 'classificar'))}
                style={{ fontSize: 12, fontWeight: 600, padding: '6px 12px', borderRadius: 8, background: 'transparent', color: 'var(--primary)', border: '1px solid var(--primary)', cursor: 'pointer' }}>
                {aberto === 'classificar' ? 'Fechar' : 'Editar'}
              </button>
            </div>
            <p style={{ margin: '8px 0 0', fontSize: 26, fontWeight: 800, color: 'var(--investimento)' }}>
              {formatBRL(totalInvestido)}
            </p>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>
              Aportes menos resgates, mais os rendimentos que você atualizou
            </p>
            {aberto === 'classificar' && (
              <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                <p style={{ margin: '0 0 10px', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  Corrija o tipo de cada investimento (Ações, FIIs, Renda Fixa, Caixinha, Outro...). Aportes com a mesma descrição mudam juntos.
                </p>
                <AportesClassifier transactions={transactions} onUpdateMany={onUpdateMany} embutido />
              </div>
            )}
          </div>
        )}

        {/* ── Card: Alocação por classe, separada por tipo de investimento ───── */}
        {alocacaoPorClasse.total > 0 && (
          <div style={{ background: 'var(--bg-surface)', borderRadius: 16, padding: 16, border: '1px solid var(--border)' }}>
            <p style={{ margin: '0 0 14px', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
              Alocação por classe
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
              <MultiDonut segments={alocacaoPorClasse.segments} size={110} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {alocacaoPorClasse.segments.map(s => {
                const aberta = classeAberta === s.classe;
                const itens = itensDaClasse[s.classe] || [];
                return (
                  <div key={s.classe} style={{ borderRadius: 12, background: 'var(--bg-card)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                    <button type="button" onClick={() => setClasseAberta(aberta ? null : s.classe)}
                      style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
                      <span style={{ width: 10, height: 10, borderRadius: 3, background: s.cor, flexShrink: 0 }} />
                      <span style={{ flex: 1, fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{s.label}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{Math.round(s.pct)}%</span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{formatBRL(s.valor)}</span>
                      <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{aberta ? '▲' : '▼'}</span>
                    </button>
                    {aberta && (
                      <div style={{ padding: '0 12px 10px 32px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {itens.length === 0 && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Sem detalhes.</span>}
                        {itens.map(i => (
                          <div key={i.chave} style={{ display: 'flex', gap: 8, fontSize: 12, color: 'var(--text-secondary)' }}>
                            <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {i.descricao}{i.quantidade > 1 ? ` (${i.quantidade})` : ''}
                            </span>
                            <strong style={{ color: i.total >= 0 ? 'var(--text-primary)' : 'var(--saida)' }}>{i.total < 0 ? '−' : ''}{formatBRL(Math.abs(i.total))}</strong>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <p style={{ margin: '12px 0 0', fontSize: 11, color: 'var(--text-muted)', textAlign: 'center' }}>
              Toque em um tipo para ver o que compõe. Para trocar o tipo de um investimento, use "Editar" em Total investido.
            </p>
          </div>
        )}

        <InvestidoCard transactions={transactions} goals={goals} reservaGoalId={reservaGoalId || null} onAdd={onAdd} onRemove={onRemove} />

        {/* ── Caixinhas: criar, editar, excluir e escolher a da reserva ─────── */}
        <div style={{ background: 'var(--bg-surface)', borderRadius: 16, padding: 16, border: '1px solid var(--border)' }}>
          <CaixinhasManager
            goals={goals} transactions={transactions} reservaGoalId={reservaGoalId}
            onAddGoal={onAddGoal} onUpdateGoal={onUpdateGoal}
            onRemoveGoal={async (id) => { await onRemoveGoal(id); if (id === reservaGoalId) usarComoReserva(''); }}
            onUsarComoReserva={usarComoReserva}
            onUpdateMany={onUpdateMany}
            onVinculado={(id) => { if (!reservaGoalId) usarComoReserva(id); }}
          />
        </div>

        {/* ── Aviso quando não configurado ─────────────────────────────────── */}
        {!hasSetup && (
          <div style={{ background: 'rgba(245,158,11,0.08)', borderRadius: 14, padding: 16, border: '1px solid rgba(245,158,11,0.25)', textAlign: 'center' }}>
            <AlertTriangle size={24} color="#f59e0b" style={{ marginBottom: 8 }} />
            <p style={{ margin: '0 0 6px', fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>
              Configure sua reserva de emergência
            </p>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Selecione seu perfil e informe suas despesas mensais para ver a recomendação de aporte personalizada.
            </p>
          </div>
        )}

      </div>
    </div>
  );
}
