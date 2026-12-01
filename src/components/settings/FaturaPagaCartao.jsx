import { useMemo, useState } from 'react';
import { X, CheckCircle } from 'lucide-react';
import { formatBRL, formatDate, todayStr } from '../../utils/formatters';
import { faturasEmAbertoNoPassado, lerValorPago } from '../../utils/faturasPagasCartao';

/**
 * "Fatura paga": registra o pagamento de faturas que já venceram e ainda constam em aberto no cartão.
 * NÃO debita a conta de novo: a fatura já está no saldo na data do vencimento; marcar como paga só a CONFIRMA
 * (com a data e o valor do pagamento, que por padrão são os da própria fatura). Mudar o valor corrige só a diferença.
 */
export default function FaturaPagaCartao({ card, transactions = [], onPagarFatura, onClose }) {
  const hoje = todayStr();
  const lista = useMemo(() => faturasEmAbertoNoPassado(card, transactions, hoje), [card, transactions, hoje]);
  const [campos, setCampos] = useState({});        // chave -> { valor, data }
  const [busy, setBusy] = useState('');
  const [confirmandoTodas, setConfirmandoTodas] = useState(false);
  const [feitos, setFeitos] = useState(0);

  const chave = (f) => `${f.tx.id}|${f.date}`;
  const campo = (f) => ({ valor: campos[chave(f)]?.valor ?? String(f.valor.toFixed(2)), data: campos[chave(f)]?.data ?? f.date });
  const set = (f, parte) => setCampos(c => ({ ...c, [chave(f)]: { ...campo(f), ...parte } }));

  const pagar = async (f) => {
    const { valor, data } = campo(f);
    const v = lerValorPago(valor);
    if (!v || !data || data > hoje || busy) return;
    setBusy(chave(f));
    const ok = await onPagarFatura(f.item, f.date, { paymentDate: data, valor: v });
    setBusy('');
    if (ok) setFeitos(n => n + 1);
  };

  // Em lote só as faturas reais (cada uma altera só o próprio documento); parcelas projetadas ficam uma a uma
  const reais = lista.filter(f => !f.virtual);
  const pagarTodasReais = async () => {
    setBusy('lote');
    let n = 0;
    for (const f of reais) {
      const ok = await onPagarFatura(f.item, f.date, { paymentDate: f.date, valor: f.valor });
      if (ok) n += 1;
    }
    setFeitos(x => x + n);
    setConfirmandoTodas(false);
    setBusy('');
  };

  const entrada = { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 8px', fontSize: 13, color: 'var(--text-primary)', minWidth: 0 };

  return (
    <div onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.72)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: 480, maxHeight: '88vh', overflowY: 'auto', background: 'var(--bg-card)', borderRadius: '20px 20px 0 0', padding: '20px 20px 32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>✅ Fatura paga — {card.nome}</p>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}><X size={20} /></button>
        </div>
        <p style={{ margin: '0 0 12px', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          Faturas que já venceram e ainda estão em aberto. <strong>Marcar como paga não debita a conta de novo</strong>: a fatura já está no seu
          saldo na data do vencimento, então o pagamento só confirma. Se o valor pago foi diferente, ajuste o campo: só a diferença muda o saldo.
        </p>

        {feitos > 0 && <p style={{ margin: '0 0 10px', fontSize: 13, color: '#10b981', fontWeight: 600 }}>✅ {feitos} fatura{feitos > 1 ? 's' : ''} marcada{feitos > 1 ? 's' : ''} como paga{feitos > 1 ? 's' : ''}.</p>}

        {lista.length === 0 ? (
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>Nenhuma fatura vencida em aberto neste cartão.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {lista.map(f => {
              const c = campo(f);
              const invalido = !lerValorPago(c.valor) || !c.data || c.data > hoje;
              return (
                <div key={chave(f)} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '10px 12px' }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                    Venceu em {formatDate(f.date)} · {formatBRL(f.valor)}
                  </p>
                  <p style={{ margin: '0 0 8px', fontSize: 11, color: 'var(--text-muted)' }}>
                    {f.descricao}{f.itens > 0 ? ` · ${f.itens} ite${f.itens > 1 ? 'ns' : 'm'}` : ''}{f.virtual ? ' · parcela projetada (vira um pagamento no lugar da projeção)' : ''}
                  </p>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <label style={{ fontSize: 10, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 2 }}>
                      Valor pago
                      <input type="text" inputMode="decimal" value={c.valor} onChange={e => set(f, { valor: e.target.value })} style={{ ...entrada, width: 100 }} />
                    </label>
                    <label style={{ fontSize: 10, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 2 }}>
                      Data do pagamento
                      <input type="date" max={hoje} value={c.data} onChange={e => set(f, { data: e.target.value })} style={{ ...entrada, colorScheme: 'dark' }} />
                    </label>
                    <button type="button" onClick={() => pagar(f)} disabled={invalido || !!busy}
                      style={{ marginLeft: 'auto', alignSelf: 'flex-end', display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', borderRadius: 10, border: 'none', fontSize: 13, fontWeight: 700, background: invalido ? 'var(--border)' : '#10b981', color: '#fff', cursor: invalido ? 'default' : 'pointer', opacity: busy ? 0.6 : 1 }}>
                      <CheckCircle size={15} /> {busy === chave(f) ? '…' : 'Paga'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {reais.length > 1 && (
          <div style={{ marginTop: 14 }}>
            {!confirmandoTodas ? (
              <button type="button" onClick={() => setConfirmandoTodas(true)} disabled={!!busy}
                style={{ padding: '8px 12px', borderRadius: 10, fontSize: 12, fontWeight: 600, background: 'transparent', color: 'var(--primary)', border: '1px solid var(--primary)', cursor: 'pointer' }}>
                Marcar as {reais.length} faturas reais como pagas (na data e no valor de cada uma)
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Confirmar {reais.length} faturas? O saldo não muda.</span>
                <button type="button" onClick={pagarTodasReais} disabled={!!busy}
                  style={{ padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 700, background: '#10b981', color: '#fff', border: 'none', cursor: 'pointer', opacity: busy ? 0.6 : 1 }}>
                  {busy === 'lote' ? 'Marcando…' : 'Sim, marcar'}
                </button>
                <button type="button" onClick={() => setConfirmandoTodas(false)} disabled={!!busy}
                  style={{ padding: '7px 12px', borderRadius: 8, fontSize: 12, background: 'none', color: 'var(--text-secondary)', border: '1px solid var(--border)', cursor: 'pointer' }}>
                  Cancelar
                </button>
              </div>
            )}
            <p style={{ margin: '6px 0 0', fontSize: 10, color: 'var(--text-muted)' }}>Parcelas projetadas ficam uma a uma, para cada pagamento ser conferido.</p>
          </div>
        )}
      </div>
    </div>
  );
}
