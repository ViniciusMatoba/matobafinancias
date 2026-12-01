import { useMemo, useState } from 'react';
import { formatBRL, formatDate, todayStr } from '../../utils/formatters';
import { diagnosticoDaFatura, ROTULO_STATUS } from '../../utils/diagnosticoFatura';
import { marcarVoltar } from '../../utils/projecaoFoco';

const COR = { atual: '#10b981', futura: 'var(--text-muted)', passada: '#f59e0b', paga: 'var(--text-muted)' };

/**
 * "Por que a Fatura Atual está assim?": lista as faturas vinculadas a este cartão e diz se cada uma entra ou não.
 * Só lê e explica; não altera nada.
 */
export default function DiagnosticoFatura({ card, transactions = [], onAbrirNaProjecao }) {
  const [aberto, setAberto] = useState(false);
  const d = useMemo(() => diagnosticoDaFatura(card, transactions, todayStr()), [card, transactions]);
  const fora = d.foraDoVencimento.length;

  return (
    <div style={{ marginTop: 8 }}>
      {fora > 0 && (
        <p style={{ margin: '0 0 6px', fontSize: 11, color: '#f59e0b', lineHeight: 1.5 }}>
          ⚠️ {fora} fatura{fora > 1 ? 's' : ''} deste cartão com data diferente do vencimento (dia {card.diaVencimento}): entra{fora > 1 ? 'm' : ''} nos valores acima, mas não aparece{fora > 1 ? 'm' : ''} no selo "Vence" da Projeção nem na fatura do formulário e do bot.
        </p>
      )}
      <button type="button" onClick={() => setAberto(v => !v)}
        style={{ background: 'none', border: 'none', padding: 0, fontSize: 11, color: 'var(--primary)', cursor: 'pointer' }}>
        {aberto ? 'Esconder' : 'Ver como a Fatura Atual é calculada'}
      </button>
      {aberto && (
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>
            Fatura atual: vencimento em <strong>{formatDate(d.vencimento)}</strong> ({formatBRL(d.faturaAtual)}). Entram as faturas vinculadas a este cartão, ainda não pagas, cujo vencimento cai no ciclo (do vencimento anterior até este).
          </p>
          {d.linhas.length === 0 && (
            <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)' }}>Nenhuma fatura vinculada a este cartão a partir do mês anterior.</p>
          )}
          {d.linhas.map(l => (
            <div key={l.tx.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start', borderTop: '1px solid var(--border)', paddingTop: 6 }}>
              <div style={{ minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 12, color: 'var(--text-primary)' }}>
                  {formatDate(l.data)} · {formatBRL(l.valor)} <span style={{ color: 'var(--text-muted)' }}>· {l.tx.descricao || 'Fatura'}</span>
                </p>
                <p style={{ margin: 0, fontSize: 11, color: COR[l.status] }}>
                  {ROTULO_STATUS[l.status]}
                  {l.foraDoDia && l.status !== 'paga' ? ` · data diferente do vencimento do cartão (seria ${formatDate(l.esperado)})` : ''}
                </p>
              </div>
              {onAbrirNaProjecao && (
                <button type="button" onClick={() => { marcarVoltar('cartoes'); onAbrirNaProjecao(l.data, 'vinculo'); }}
                  style={{ flexShrink: 0, padding: '3px 8px', borderRadius: 8, fontSize: 10, fontWeight: 600, background: 'transparent', color: 'var(--primary)', border: '1px solid var(--primary)', cursor: 'pointer' }}>
                  📅 Projeção
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
