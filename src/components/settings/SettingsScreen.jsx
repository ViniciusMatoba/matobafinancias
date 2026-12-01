import { useState } from 'react';
import { LogOut, User, Shield, ChevronDown, ChevronUp, Download, HelpCircle } from 'lucide-react';
import HelpModal from '../shared/HelpModal';
import { useToast } from '../shared/Toast';
import { triggerUpdate } from '../../hooks/useVersionCheck';
import { doc, collection, setDoc, deleteDoc, Timestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { expandOccurrences } from '../../utils/projectionCalc';
import { TYPE_CONFIG } from '../../utils/formatters';
import CardManager from './CardManager';
import WalletManager from './WalletManager';
import BudgetSettings from './BudgetSettings';
import NotificationSettings from './NotificationSettings';
import TelegramSettings from './TelegramSettings';
import WebhookSettings from './WebhookSettings';
import TagSettings from './TagSettings';
import FaturasDuplicadasSettings from './FaturasDuplicadasSettings';
import { lerVoltar, lerVoltarDuplicidades } from '../../utils/projecaoFoco';
import { useInstallPrompt } from '../../hooks/useInstallPrompt';
import { APP_VERSION, CHANGELOG } from '../../utils/version';


export default function SettingsScreen({ user, cards, wallets, goals, transactions, config, onSaveConfig, onAddCard, onUpdateCard, onRemoveCard, onAddWallet, onUpdateWallet, onRemoveWallet, onLogout, onResetTour, onUpdateApp, onUpdateTransaction, onUpdateManyTransactions, onAbrirNaProjecao, onPagarFatura }) {
  const [helpOpen, setHelpOpen] = useState(false);
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [cardsOpen, setCardsOpen] = useState(() => lerVoltar() === 'cartoes'); // volta aberta depois de ir à Projeção
  const [walletsOpen, setWalletsOpen] = useState(false);
  const [tagsOpen, setTagsOpen] = useState(false);
  const [duplicidadesOpen, setDuplicidadesOpen] = useState(() => lerVoltarDuplicidades()); // volta aberta depois de ir à Projeção
  const [notifsOpen, setNotifsOpen] = useState(false);
  const [telegramOpen, setTelegramOpen] = useState(false);
  const [webhookOpen, setWebhookOpen] = useState(false);
  const [updatesOpen, setUpdatesOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [investidor10Url, setInvestidor10Url] = useState(config?.investidor10Url || '');
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState('');
  const [csvModal, setCsvModal] = useState(false);
  // Período padrão do CSV: mês atual completo
  const _nowIso = new Date().toISOString().slice(0, 7);
  const [csvFrom, setCsvFrom] = useState(`${_nowIso}-01`);
  const [csvTo, setCsvTo] = useState(() => {
    const [y, m] = _nowIso.split('-').map(Number);
    const last = new Date(y, m, 0).getDate();
    return `${_nowIso}-${String(last).padStart(2, '0')}`;
  });
  const { prompt: deferredPrompt, handleInstall } = useInstallPrompt();
  const { showToast, ToastNode } = useToast();

  const restoreTimestamp = (val) => {
    if (!val) return val;
    if (typeof val === 'object' && val.seconds !== undefined) {
      return new Timestamp(val.seconds, val.nanoseconds || 0);
    }
    if (typeof val === 'string') {
      const d = new Date(val);
      if (!isNaN(d.getTime())) {
        return Timestamp.fromDate(d);
      }
    }
    return val;
  };

  const handleExportJSON = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      version: '1.0',
      transactions: transactions || [],
      cards: cards || [],
      wallets: wallets || [],
      goals: goals || [],
      config: config || {},
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `matoba_backup_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportJSON = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const fileText = await file.text();
      const data = JSON.parse(fileText);

      if (!data.transactions || !Array.isArray(data.transactions) ||
          !data.cards || !Array.isArray(data.cards) ||
          !data.wallets || !Array.isArray(data.wallets) ||
          !data.goals || !Array.isArray(data.goals) ||
          !data.config || typeof data.config !== 'object') {
        showToast('Arquivo de backup inválido. Chaves obrigatórias ausentes.', 'error');
        return;
      }

      const confirm = window.confirm(
        'Aviso Importante:\n\n' +
        'Todos os seus dados atuais (transações, cartões, carteiras, metas e configurações) serão ' +
        'substituídos pelos dados deste arquivo de backup.\n\n' +
        'Deseja prosseguir?'
      );
      if (!confirm) return;

      setImporting(true);
      setImportMessage('Limpando dados antigos...');

      const deletePromises = [];
      transactions.forEach(t => {
        deletePromises.push(deleteDoc(doc(db, `transactions/${user.uid}/entries`, t.id)));
      });
      cards.forEach(c => {
        deletePromises.push(deleteDoc(doc(db, `cards/${user.uid}/list`, c.id)));
      });
      wallets.forEach(w => {
        deletePromises.push(deleteDoc(doc(db, 'wallets', w.id)));
      });
      goals.forEach(g => {
        deletePromises.push(deleteDoc(doc(db, 'goals', g.id)));
      });

      await Promise.all(deletePromises);

      setImportMessage('Importando novos registros...');
      const writePromises = [];

      data.transactions.forEach(t => {
        const { id, criadoEm, ...txData } = t;
        const ref = id ? doc(db, `transactions/${user.uid}/entries`, id) : doc(collection(db, `transactions/${user.uid}/entries`));
        writePromises.push(setDoc(ref, { 
          ...txData, 
          uid: user.uid,
          criadoEm: criadoEm ? restoreTimestamp(criadoEm) : null
        }));
      });

      data.cards.forEach(c => {
        const { id, criadoEm, ...cardData } = c;
        const ref = id ? doc(db, `cards/${user.uid}/list`, id) : doc(collection(db, `cards/${user.uid}/list`));
        writePromises.push(setDoc(ref, { 
          ...cardData, 
          uid: user.uid,
          criadoEm: criadoEm ? restoreTimestamp(criadoEm) : null
        }));
      });

      data.wallets.forEach(w => {
        const { id, criadoEm, ...walletData } = w;
        const ref = id ? doc(db, 'wallets', id) : doc(collection(db, 'wallets'));
        writePromises.push(setDoc(ref, { 
          ...walletData, 
          userId: user.uid,
          criadoEm: criadoEm ? restoreTimestamp(criadoEm) : null
        }));
      });

      data.goals.forEach(g => {
        const { id, criadoEm, ...goalData } = g;
        const ref = id ? doc(db, 'goals', id) : doc(collection(db, 'goals'));
        writePromises.push(setDoc(ref, { 
          ...goalData, 
          userId: user.uid,
          criadoEm: criadoEm ? restoreTimestamp(criadoEm) : null
        }));
      });

      const configRef = doc(db, `config/${user.uid}`);
      writePromises.push(setDoc(configRef, { ...data.config, userId: user.uid }));

      await Promise.all(writePromises);

      setImporting(false);
      showToast('Backup restaurado com sucesso!', 'success');
    } catch (err) {
      console.error('Erro na importação de backup:', err);
      setImporting(false);
      showToast('Ocorreu um erro ao restaurar o backup: ' + err.message, 'error');
    }
  };

  // ── Exportar CSV com ocorrências expandidas por período ──────────────────────
  const handleExportCSV = () => {
    if (!csvFrom || !csvTo || csvFrom > csvTo) {
      showToast('Período inválido. Verifique as datas.', 'error');
      return;
    }

    const DAY_NAMES = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
    const escape = (s) => `"${String(s || '').replace(/"/g, '""')}"`;

    const rows = [
      'Data,DiaSemana,Tipo,Descricao,Categoria,Valor,FrequenciaOriginal,Conferido',
    ];

    transactions.forEach(tx => {
      // Cartão com itens individuais — expande cada item
      if (tx.tipo === 'cartao' && tx.itens?.length > 0) {
        tx.itens.forEach(item => {
          // Determina em quais meses do período o item cai
          if (item.isParcelado) {
            const startParc = item.parcelaAtual || 1;
            const remaining = (item.totalParcelas || 1) - startParc + 1;
            for (let i = 0; i < remaining; i++) {
              const [y, m] = item.dataCompra.split('-').map(Number);
              const pd = new Date(y, m - 1 + i, 15); // dia 15 do mês da parcela
              const dateStr = pd.toISOString().slice(0, 10);
              if (dateStr < csvFrom || dateStr > csvTo) continue;
              const dow = DAY_NAMES[pd.getDay()];
              const valor = (Number(item.valor) || 0).toFixed(2);
              rows.push([
                dateStr, dow, 'cartao',
                escape(item.descricao || tx.descricao),
                item.categoria || tx.categoria || '',
                valor, 'parcelado', tx.conferido ? 'sim' : 'nao',
              ].join(','));
            }
          } else {
            const dateStr = item.dataCompra || tx.dataInicio;
            if (!dateStr || dateStr < csvFrom || dateStr > csvTo) return;
            const pd = new Date(dateStr + 'T12:00:00');
            const dow = DAY_NAMES[pd.getDay()];
            const valor = (Number(item.valor) || 0).toFixed(2);
            rows.push([
              dateStr, dow, 'cartao',
              escape(item.descricao || tx.descricao),
              item.categoria || tx.categoria || '',
              valor, 'unico', tx.conferido ? 'sim' : 'nao',
            ].join(','));
          }
        });
        return; // itens do cartão já processados acima
      }

      // Demais transações — expande ocorrências no período
      const occs = expandOccurrences(tx, csvFrom, csvTo);
      occs.forEach(occ => {
        const pd  = new Date(occ.date + 'T12:00:00');
        const dow = DAY_NAMES[pd.getDay()];
        const cfg = TYPE_CONFIG[tx.tipo];
        const valor = (occ.valor || 0).toFixed(2);
        const conferido = tx.frequencia === 'unico'
          ? (tx.conferido ? 'sim' : 'nao')
          : (tx.conferidos?.includes(occ.date) ? 'sim' : 'nao');
        rows.push([
          occ.date, dow,
          tx.tipo,
          escape(tx.descricao || cfg?.label || ''),
          tx.categoria || '',
          valor,
          tx.frequencia || 'unico',
          conferido,
        ].join(','));
      });
    });

    // BOM para Excel abrir com acentos corretamente
    const bom = '﻿';
    const blob = new Blob([bom + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `matoba_${csvFrom}_a_${csvTo}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setCsvModal(false);
    showToast(`CSV exportado: ${rows.length - 1} registros`);
  };

  return (
    <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 90 }}>
      <div style={{ padding: '20px 20px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>Configurações</h1>
          <button onClick={() => setHelpOpen(true)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', padding: 4 }} title="Ajuda">
            <HelpCircle size={17} />
          </button>
        </div>

        {/* Perfil */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 14, padding: '14px', marginBottom: 20,
        }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #6366f1, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <User size={22} color="#fff" />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ margin: '0 0 2px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>Conta</p>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)' }}>{user?.email || user?.displayName}</p>
          </div>
          <button
            onClick={onLogout}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px',
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
              borderRadius: 10, color: 'var(--saida)', fontSize: 13, fontWeight: 500,
            }}
          >
            <LogOut size={14} /> Sair
          </button>
        </div>

        {/* Orçamento — expansível */}
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 14, marginBottom: 16, overflow: 'hidden',
        }}>
          <button
            onClick={() => setBudgetOpen(o => !o)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '14px 16px', background: 'none', textAlign: 'left',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 18 }}>💰</span>
              <div style={{ textAlign: 'left' }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', display: 'block' }}>
                  Divisão de Orçamento
                </span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  Modelo de Alocação por Percentual
                </span>
              </div>
            </div>
            {budgetOpen ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
          </button>
          {budgetOpen && (
            <div style={{ padding: '0 16px 16px', borderTop: '1px solid var(--border)' }}>
              <div style={{ paddingTop: 14 }}>
                <BudgetSettings config={config} onSave={onSaveConfig} />
              </div>
            </div>
          )}
        </div>

        {/* Cartões — expansível */}
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 14, marginBottom: 16, overflow: 'hidden',
        }}>
          <button
            onClick={() => setCardsOpen(o => !o)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '14px 16px', background: 'none',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 18 }}>💳</span>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                Cartões de Crédito
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {cards.length > 0 && (
                <span style={{ fontSize: 12, color: 'var(--text-muted)', background: 'var(--bg-surface)', borderRadius: 6, padding: '2px 7px' }}>
                  {cards.length}
                </span>
              )}
              {cardsOpen ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
            </div>
          </button>
          {cardsOpen && (
            <div style={{ padding: '0 16px 16px', borderTop: '1px solid var(--border)' }}>
              <div style={{ paddingTop: 14 }}>
                <CardManager cards={cards} transactions={transactions} onAdd={onAddCard} onUpdate={onUpdateCard} onRemove={onRemoveCard} onUpdateTransaction={onUpdateTransaction} onAbrirNaProjecao={onAbrirNaProjecao} onPagarFatura={onPagarFatura} />
              </div>
            </div>
          )}
        </div>

        {/* Carteiras — expansível */}
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 14, marginBottom: 16, overflow: 'hidden',
        }}>
          <button
            onClick={() => setWalletsOpen(o => !o)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '14px 16px', background: 'none',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 18 }}>🏦</span>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                Contas e Carteiras
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {wallets?.length > 0 && (
                <span style={{ fontSize: 12, color: 'var(--text-muted)', background: 'var(--bg-surface)', borderRadius: 6, padding: '2px 7px' }}>
                  {wallets.length}
                </span>
              )}
              {walletsOpen ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
            </div>
          </button>
          {walletsOpen && (
            <div style={{ padding: '0 16px 16px', borderTop: '1px solid var(--border)' }}>
              <div style={{ paddingTop: 14 }}>
                <WalletManager wallets={wallets || []} transactions={transactions} onAdd={onAddWallet} onUpdate={onUpdateWallet} onRemove={onRemoveWallet} />
              </div>
            </div>
          )}
        </div>

        {/* Tags de despesas — card */}
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 14, marginBottom: 16, overflow: 'hidden',
        }}>
          <button
            type="button"
            onClick={() => setTagsOpen(o => !o)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '14px 16px', background: 'none',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 18 }}>🏷️</span>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                Tags
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {config?.tags?.length > 0 && (
                <span style={{ fontSize: 12, color: 'var(--text-muted)', background: 'var(--bg-surface)', borderRadius: 6, padding: '2px 7px' }}>
                  {config.tags.length}
                </span>
              )}
              {tagsOpen ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
            </div>
          </button>
          {tagsOpen && (
            <div style={{ padding: '0 16px 16px', borderTop: '1px solid var(--border)' }}>
              <div style={{ paddingTop: 14 }}>
                <TagSettings
                  tags={config?.tags || []}
                  transactions={transactions || []}
                  onSaveConfig={onSaveConfig}
                  onUpdateMany={onUpdateManyTransactions}
                />
              </div>
            </div>
          )}
        </div>

        {/* Verificar duplicidades de fatura — card */}
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 14, marginBottom: 16, overflow: 'hidden',
        }}>
          <button
            type="button"
            onClick={() => setDuplicidadesOpen(o => !o)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '14px 16px', background: 'none',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 18 }}>🔎</span>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                Verificar duplicidades de fatura
              </span>
            </div>
            {duplicidadesOpen ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
          </button>
          {duplicidadesOpen && (
            <div style={{ padding: '0 16px 16px', borderTop: '1px solid var(--border)' }}>
              <div style={{ paddingTop: 14 }}>
                <FaturasDuplicadasSettings
                  transactions={transactions || []}
                  onUpdateMany={onUpdateManyTransactions}
                  onAbrirNaProjecao={onAbrirNaProjecao}
                />
              </div>
            </div>
          )}
        </div>

        {/* Notificações Push — card */}
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 14, marginBottom: 16, overflow: 'hidden',
        }}>
          <button
            onClick={() => setNotifsOpen(o => !o)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '14px 16px', background: 'none',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 18 }}>🔔</span>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                Notificações Push
              </span>
            </div>
            {notifsOpen ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
          </button>
          {notifsOpen && (
            <div style={{ padding: '0 16px 16px', borderTop: '1px solid var(--border)' }}>
              <div style={{ paddingTop: 14 }}>
                <NotificationSettings
                  user={user}
                  cards={cards}
                  transactions={transactions}
                  config={config}
                  onSavePrefs={onSaveConfig}
                />
              </div>
            </div>
          )}
        </div>

        {/* Bot do Telegram — card separado */}
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 14, marginBottom: 16, overflow: 'hidden',
        }}>
          <button
            onClick={() => setTelegramOpen(o => !o)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '14px 16px', background: 'none',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {/* Ícone Telegram */}
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#229ED9">
                <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
              </svg>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                Bot do Telegram
              </span>
            </div>
            {telegramOpen ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
          </button>
          {telegramOpen && (
            <div style={{ padding: '0 16px 16px', borderTop: '1px solid var(--border)' }}>
              <div style={{ paddingTop: 14 }}>
                <TelegramSettings
                  user={user}
                  config={config}
                  onSavePrefs={onSaveConfig}
                />
              </div>
            </div>
          )}
        </div>

        {/* Integração Webhook (Automação) — card separado */}
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 14, marginBottom: 16, overflow: 'hidden',
        }}>
          <button
            type="button"
            onClick={() => setWebhookOpen(o => !o)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '14px 16px', background: 'none', border: 'none', cursor: 'pointer'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 18 }}>⚡</span>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                Integração via Webhook
              </span>
            </div>
            {webhookOpen ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
          </button>
          {webhookOpen && (
            <div style={{ padding: '0 16px 16px', borderTop: '1px solid var(--border)' }}>
              <div style={{ paddingTop: 14 }}>
                <WebhookSettings user={user} />
              </div>
            </div>
          )}
        </div>

        {/* Investidor 10 — link da carteira */}
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 14, marginBottom: 16, padding: '14px 16px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: 18 }}>📈</span>
            <div>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', display: 'block' }}>
                Investidor 10
              </span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Cole a URL da sua carteira para acesso rápido na Home
              </span>
            </div>
          </div>
          <input
            type="url"
            placeholder="https://investidor10.com.br/carteira/..."
            value={investidor10Url}
            onChange={e => setInvestidor10Url(e.target.value)}
            style={{
              width: '100%', padding: '10px 12px', borderRadius: 10,
              background: 'var(--bg-surface)', border: '1px solid var(--border)',
              color: 'var(--text-primary)', fontSize: 13, boxSizing: 'border-box',
            }}
          />
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button
              type="button"
              onClick={() => {
                onSaveConfig({ investidor10Url: investidor10Url.trim() });
              }}
              style={{
                flex: 1, padding: '9px', borderRadius: 10, fontSize: 13, fontWeight: 600,
                background: 'rgba(168,85,247,0.12)', border: '1px solid rgba(168,85,247,0.3)',
                color: 'var(--investimento)', cursor: 'pointer',
              }}
            >
              Salvar
            </button>
            {investidor10Url && (
              <button
                type="button"
                onClick={() => window.open(investidor10Url.trim() || 'https://investidor10.com.br', '_blank')}
                style={{
                  padding: '9px 14px', borderRadius: 10, fontSize: 13, fontWeight: 600,
                  background: 'var(--bg-surface)', border: '1px solid var(--border)',
                  color: 'var(--text-secondary)', cursor: 'pointer',
                }}
              >
                Testar
              </button>
            )}
          </div>
        </div>

        {/* Notas de Atualização — card expansível */}
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 14, marginBottom: 16, overflow: 'hidden',
        }}>
          <button
            type="button"
            onClick={() => setUpdatesOpen(o => !o)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '14px 16px', background: 'none', border: 'none', cursor: 'pointer'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 18 }}>🆕</span>
              <div style={{ textAlign: 'left' }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', display: 'block' }}>
                  Notas de Atualização
                </span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  Versão v{APP_VERSION} ativa
                </span>
              </div>
            </div>
            {updatesOpen ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
          </button>
          {updatesOpen && (
            <div style={{ padding: '16px', borderTop: '1px solid var(--border)', background: 'var(--bg-surface)', fontSize: 12, lineHeight: 1.5, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Botão de Forçar Atualização */}
              <button
                type="button"
                onClick={onUpdateApp || triggerUpdate}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  padding: '10px 14px', borderRadius: 10,
                  background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.3)',
                  color: 'var(--primary)', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                  width: '100%', marginBottom: 4, transition: 'all 0.2s'
                }}
              >
                🔄 Atualizar Aplicativo Agora
              </button>

              {/* Histórico completo — fonte única: src/utils/version.js */}
              {CHANGELOG.map((ch, idx) => (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--primary)', background: 'rgba(99,102,241,0.1)', padding: '1px 5px', borderRadius: 4 }}>
                      v{ch.version}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{ch.date}</span>
                  </div>
                  <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 3 }}>
                    {ch.changes.map((it, itemIdx) => (
                      <li key={itemIdx} style={{ fontSize: 12 }}>{it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* PWA Install Button */}
        {deferredPrompt && (
          <button
            onClick={handleInstall}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              padding: '14px', marginBottom: 16, borderRadius: 14,
              background: 'linear-gradient(135deg, #6366f1, #a855f7)', border: 'none',
              color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(99,102,241,0.3)'
            }}
          >
            <Download size={18} />
            Instalar Aplicativo (App Nativo)
          </button>
        )}

        {/* Backup e Exportação — card expansível */}
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 14, marginBottom: 16, overflow: 'hidden',
        }}>
          <button
            type="button"
            onClick={() => setBackupOpen(o => !o)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '14px 16px', background: 'none', border: 'none', cursor: 'pointer'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 18 }}>💾</span>
              <div style={{ textAlign: 'left' }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', display: 'block' }}>
                  Backup e Exportação
                </span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  JSON Portátil & CSV Planilha
                </span>
              </div>
            </div>
            {backupOpen ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
          </button>
          {backupOpen && (
            <div style={{ padding: '16px', borderTop: '1px solid var(--border)', background: 'var(--bg-surface)', fontSize: 12, lineHeight: 1.5, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Exporte ou importe todos os dados do seu aplicativo (transações, cartões, contas e configurações) em formato JSON seguro, ou exporte suas transações brutas em formato CSV para o Excel.
              </p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {/* Exportar JSON */}
                <button
                  type="button"
                  onClick={handleExportJSON}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    padding: '12px', borderRadius: 10,
                    background: 'var(--bg-card)', border: '1px solid var(--border)',
                    color: 'var(--text-primary)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                  }}
                >
                  <Download size={16} /> Exportar Backup (JSON)
                </button>

                {/* Importar JSON */}
                <label
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    padding: '12px', borderRadius: 10,
                    background: 'var(--bg-card)', border: '1px solid var(--border)',
                    color: 'var(--text-primary)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                    textAlign: 'center'
                  }}
                >
                  <Download size={16} style={{ transform: 'rotate(180deg)' }} /> Importar Backup (JSON)
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportJSON}
                    style={{ display: 'none' }}
                  />
                </label>

                {/* Exportar CSV — abre modal de período */}
                <button
                  type="button"
                  onClick={() => setCsvModal(true)}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    padding: '12px', borderRadius: 10,
                    background: 'var(--bg-card)', border: '1px solid var(--border)',
                    color: 'var(--text-primary)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                  }}
                >
                  <Download size={16} /> Exportar Planilha (CSV)
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Reiniciar Tour Guiado */}
        <button
          type="button"
          onClick={onResetTour}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            padding: '14px', marginBottom: 16, borderRadius: 14,
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            color: 'var(--text-secondary)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
            transition: 'background 0.2s, border-color 0.2s'
          }}
        >
          <span>🚀</span> Reiniciar Tour do Aplicativo
        </button>

        {/* Nota de segurança */}
        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: 10,
          background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)',
          borderRadius: 12, padding: '12px 14px', marginBottom: 8,
        }}>
          <Shield size={14} color="var(--primary)" style={{ marginTop: 1 }} />
          <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            Seus dados são armazenados de forma segura no Firebase e sincronizados apenas para sua conta.
          </p>
        </div>
      </div>

      {/* Overlay de Importação */}
      {importing && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 99999,
          background: 'rgba(10, 15, 30, 0.9)', backdropFilter: 'blur(8px)',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', gap: 24,
        }}>
          <div style={{
            width: 64, height: 64, borderRadius: 18,
            background: 'linear-gradient(135deg, var(--primary), var(--investimento))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 32px rgba(99, 102, 241, 0.3)',
          }}>
            <span style={{ fontSize: 32 }}>💾</span>
          </div>
          <div style={{ position: 'relative', width: 44, height: 44 }}>
            <div style={{
              position: 'absolute', inset: 0, borderRadius: '50%',
              border: '3px solid rgba(99,102,241,0.12)',
            }} />
            <div style={{
              position: 'absolute', inset: 0, borderRadius: '50%',
              border: '3px solid transparent',
              borderTopColor: 'var(--primary)',
              animation: 'mf-spin-backup 0.75s linear infinite',
            }} />
          </div>
          <div style={{ textAlign: 'center', padding: '0 40px' }}>
            <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
              Restaurando Backup
            </p>
            <p style={{ margin: '6px 0 0', fontSize: 12, color: 'var(--text-secondary)' }}>
              {importMessage}
            </p>
          </div>
          <style>{`
            @keyframes mf-spin-backup { to { transform: rotate(360deg); } }
          `}</style>
        </div>
      )}
      {/* Modal de seleção de período para exportar CSV */}
      {csvModal && (
        <div
          onClick={e => { if (e.target === e.currentTarget) setCsvModal(false); }}
          style={{
            position: 'fixed', inset: 0, zIndex: 200,
            background: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(2px)',
            display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
          }}
        >
          <div style={{
            width: '100%', maxWidth: 480,
            background: 'var(--bg-card)', borderRadius: '20px 20px 0 0',
            padding: '20px 20px 40px',
            boxShadow: '0 -8px 40px rgba(0,0,0,0.5)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
              <span style={{ fontSize: 22 }}>📊</span>
              <div>
                <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
                  Exportar Planilha (CSV)
                </p>
                <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)' }}>
                  Ocorrências reais expandidas por período
                </p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6, textTransform: 'uppercase' }}>
                  Data início
                </label>
                <input
                  type="date"
                  value={csvFrom}
                  onChange={e => setCsvFrom(e.target.value)}
                  style={{
                    width: '100%', boxSizing: 'border-box',
                    background: 'var(--bg-surface)', border: '1px solid var(--border)',
                    borderRadius: 10, padding: '10px 12px',
                    fontSize: 14, color: 'var(--text-primary)', colorScheme: 'dark',
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6, textTransform: 'uppercase' }}>
                  Data fim
                </label>
                <input
                  type="date"
                  value={csvTo}
                  onChange={e => setCsvTo(e.target.value)}
                  style={{
                    width: '100%', boxSizing: 'border-box',
                    background: 'var(--bg-surface)', border: '1px solid var(--border)',
                    borderRadius: 10, padding: '10px 12px',
                    fontSize: 14, color: 'var(--text-primary)', colorScheme: 'dark',
                  }}
                />
              </div>
            </div>

            <p style={{ margin: '0 0 16px', fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>
              O CSV incluirá <strong>todas as ocorrências reais</strong> (mensalidades, parcelas, etc.)
              dentro do período selecionado — uma linha por ocorrência, com data efetiva.
            </p>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                onClick={() => setCsvModal(false)}
                style={{
                  flex: 1, padding: '12px', borderRadius: 12,
                  background: 'var(--bg-surface)', border: '1px solid var(--border)',
                  color: 'var(--text-secondary)', fontSize: 14, fontWeight: 600, cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleExportCSV}
                style={{
                  flex: 2, padding: '12px', borderRadius: 12, border: 'none',
                  background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                  color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}
              >
                <Download size={16} /> Baixar CSV
              </button>
            </div>
          </div>
        </div>
      )}

      {ToastNode}
      <HelpModal screen="settings" open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
