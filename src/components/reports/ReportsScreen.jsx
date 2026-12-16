import { useState, useMemo, useEffect } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { formatBRL } from '../../utils/formatters';
import { expandOccurrences } from '../../utils/projectionCalc';
import { expandDespesas } from '../../utils/despesas';
import { expandGastos } from '../../utils/gastos';
import { PERCENTUAL_CATEGORIES, CATEGORY_ORDER } from '../../utils/categories';
import { TrendingUp, TrendingDown, Calendar, DollarSign, Download, ArrowLeft, Printer, HelpCircle } from 'lucide-react';
import HelpModal from '../shared/HelpModal';
import { tagsById, computeTagStats, SEM_TAG, limitesDoMes } from '../../utils/tags';
import AssinaturasTab from './AssinaturasTab';
import ParcelasTab from './ParcelasTab';
import TagLancamentos from './TagLancamentos';
import { ehResgate } from '../../utils/investido';
import { compararPeriodos } from '../../utils/resumoPainel';

/** Variação contra o período anterior. `bom` = direção boa (receita sobe, gasto desce); a cor segue isso. */
function Variacao({ v, bom, rotulo }) {
  if (!v) return null;
  if (v.direcao === 'igual') return <p style={{ margin: '4px 0 0', fontSize: 10, color: 'var(--text-muted)' }}>= igual {rotulo}</p>;
  const cor = v.direcao === bom ? 'var(--entrada)' : 'var(--saida)';
  const seta = v.direcao === 'sobe' ? '↑' : '↓';
  return (
    <p style={{ margin: '4px 0 0', fontSize: 10, color: cor, fontWeight: 600 }}>
      {seta} {v.pct == null ? formatBRL(Math.abs(v.delta)) : Math.abs(v.pct) < 1 ? '<1%' : `${Math.abs(Math.round(v.pct))}%`}{' '}
      <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>{rotulo}</span>
    </p>
  );
}

const TABS = {
  RESUMO: 'resumo',
  CATEGORIAS: 'categorias',
  TAGS: 'tags',
  ASSINATURAS: 'assinaturas',
  PARCELAS: 'parcelas',
  TOP_GASTOS: 'top_gastos',
  EVOLUCAO: 'evolucao',
};

const TAB_LABELS = {
  resumo: 'Resumo',
  categorias: 'Categorias',
  tags: 'Tags',
  assinaturas: 'Assinaturas',
  parcelas: 'Parcelas',
  top_gastos: 'Top Gastos',
  evolucao: 'Evolução',
};


const MONTH_NAMES_SHORT = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];

function getMonthRange(offset) {
  const d = new Date();
  const target = new Date(d.getFullYear(), d.getMonth() + offset, 1);
  const y = target.getFullYear();
  const m = target.getMonth();
  const from = `${y}-${String(m+1).padStart(2,'0')}-01`;
  const lastDay = new Date(y, m+1, 0).getDate();
  const to = `${y}-${String(m+1).padStart(2,'0')}-${String(lastDay).padStart(2,'0')}`;
  return { from, to, label: `${MONTH_NAMES_SHORT[m]}/${String(y).slice(2)}` };
}

export default function ReportsScreen({ transactions, wallets = [], cards = [], config, onSaveConfig, onNavigate }) {
  const [helpOpen, setHelpOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(TABS.RESUMO);
  const [period, setPeriod] = useState('current_month');
  const [expandedTag, setExpandedTag] = useState(null);

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Define as datas com base no período selecionado
  useEffect(() => {
    const d = new Date();
    const year = d.getFullYear();
    const month = d.getMonth(); // 0-indexed

    Promise.resolve().then(() => {
      if (period === 'current_month') {
        const firstDay = `${year}-${String(month + 1).padStart(2, '0')}-01`;
        const lastDay = new Date(year, month + 1, 0).getDate();
        const lastDayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
        setFromDate(firstDay);
        setToDate(lastDayStr);
      } else if (period === 'last_month') {
        const prevMonth = month === 0 ? 11 : month - 1;
        const prevYear = month === 0 ? year - 1 : year;
        const firstDay = `${prevYear}-${String(prevMonth + 1).padStart(2, '0')}-01`;
        const lastDay = new Date(prevYear, prevMonth + 1, 0).getDate();
        const lastDayStr = `${prevYear}-${String(prevMonth + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
        setFromDate(firstDay);
        setToDate(lastDayStr);
      } else if (period === 'last_3_months') {
        const prev3 = new Date(year, month - 2, 1);
        const firstDay = `${prev3.getFullYear()}-${String(prev3.getMonth() + 1).padStart(2, '0')}-01`;
        const lastDay = new Date(year, month + 1, 0).getDate();
        const lastDayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
        setFromDate(firstDay);
        setToDate(lastDayStr);
      } else if (period === 'current_year') {
        setFromDate(`${year}-01-01`);
        setToDate(`${year}-12-31`);
      }
    });
  }, [period]);

  // Ocorrências do período
  const periodOccs = useMemo(() => {
    if (!fromDate || !toDate) return [];
    return transactions.flatMap(tx =>
      expandOccurrences(tx, fromDate, toDate).map(o => ({ ...o, tx }))
    );
  }, [transactions, fromDate, toDate]);

  // Gasto = o que SAIU DA CONTA (expandGastos): fatura do cartão na data em que foi paga (ou no vencimento, enquanto
  // não paga). As compras do período pela data da compra aparecem à parte, em comprasCartao.
  const periodDespesas = useMemo(() => {
    if (!fromDate || !toDate) return [];
    return expandGastos(transactions, fromDate, toDate);
  }, [transactions, fromDate, toDate]);

  // Resumo Geral: receitas, gastos (quando aconteceram) e o que efetivamente saiu do caixa
  const statsGerais = useMemo(() => {
    let entradas = 0;
    let saiuCaixa = 0;

    periodOccs.forEach(o => {
      if (ehResgate(o.tx)) {
        // resgate é dinheiro seu voltando do investimento: não é receita nem gasto
      } else if (o.tx.tipo === 'entrada') {
        entradas += o.valor;
      } else {
        saiuCaixa += o.valor;
      }
    });

    // Aporte NÃO é gasto: só move dinheiro da conta para o investimento (continua seu). Fica numa linha própria.
    const gastos = periodDespesas.filter(e => e.tipo !== 'investimento').reduce((s, e) => s + e.valor, 0);
    // Compras feitas no cartão no período (pela data da compra): entram no gasto quando a fatura é paga
    const comprasCartao = expandDespesas(transactions, fromDate, toDate).filter(e => e.tipo === 'cartao').reduce((s, e) => s + e.valor, 0);
    const investido = periodDespesas.filter(e => e.tipo === 'investimento').reduce((s, e) => s + e.valor, 0);

    return {
      entradas,
      gastos,
      comprasCartao,
      investido,
      saiuCaixa,
      liquido: entradas - gastos,
    };
  }, [periodOccs, periodDespesas, transactions, fromDate, toDate]);

  // Comparação com o período anterior (mesmo tamanho) e indicadores do Resumo
  const comparacao = useMemo(
    () => (fromDate && toDate ? compararPeriodos(transactions, fromDate, toDate) : null),
    [transactions, fromDate, toDate]
  );
  const rotuloAnterior = comparacao?.periodoAnterior.meses === 1 ? 'vs. mês anterior' : 'vs. período anterior';

  // Distribuição de Despesas por Categoria (Divisão Percentual)
  const categoryStats = useMemo(() => {
    const stats = {};
    Object.keys(PERCENTUAL_CATEGORIES).forEach(catId => {
      stats[catId] = { id: catId, label: PERCENTUAL_CATEGORIES[catId].label, value: 0, budget: 0, color: PERCENTUAL_CATEGORIES[catId].color, icon: PERCENTUAL_CATEGORIES[catId].icon };
    });
    stats['outros'] = { id: 'outros', label: 'Outros', value: 0, budget: 0, color: '#94a3b8', icon: '❓' };

    periodDespesas.forEach(e => {
      const cat = e.categoria || 'outros';
      if (!stats[cat]) stats[cat] = { id: cat, label: 'Outros', value: 0, budget: 0, color: '#94a3b8', icon: '❓' };
      stats[cat].value += e.valor;
    });

    // Quantidade de meses no filtro para ratear o orçamento
    const monthsCount = (() => {
      if (!fromDate || !toDate) return 1;
      const start = new Date(fromDate);
      const end = new Date(toDate);
      const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + 1;
      return Math.max(1, months);
    })();

    Object.keys(stats).forEach(catId => {
      if (catId === 'outros') return;
      const pct = config?.budgetPcts?.[catId] || PERCENTUAL_CATEGORIES[catId]?.defaultPct || 10;
      stats[catId].budget = ((config?.rendaMensal || 0) * pct / 100) * monthsCount;
    });

    return Object.values(stats).filter(s => s.value > 0 || s.budget > 0);
  }, [periodDespesas, config, fromDate, toDate]);

  // Despesas por tag (investimento não recebe tag e fica de fora)
  const tagMap = useMemo(() => tagsById(config?.tags), [config?.tags]);
  const tagStats = useMemo(() => computeTagStats(periodDespesas, config?.tags), [periodDespesas, config?.tags]);
  // Limite mensal por tag (opcional): só faz sentido quando o período analisado é um mês
  const periodoEhMes = period === 'current_month' || period === 'last_month';
  const limitesTags = useMemo(() => (periodoEhMes ? limitesDoMes(config?.tags, tagStats) : []), [periodoEhMes, config?.tags, tagStats]);

  // Lista dos Top 10 maiores gastos individuais (na data em que aconteceram)
  const topExpenses = useMemo(() => {
    return [...periodDespesas]
      .sort((a, b) => b.valor - a.valor)
      .slice(0, 10)
      .map(e => ({ descricao: e.descricao || 'Despesa', date: e.date, valor: e.valor, categoria: e.categoria || 'outros' }));
  }, [periodDespesas]);

  // Exportar o período em CSV: despesas na data em que aconteceram (compra/parcela) e entradas na data de recebimento
  const handleExportCSV = () => {
    let csv = '﻿'; // BOM para Excel abrir caracteres especiais sem corromper
    const walletsMap = Object.fromEntries(wallets.map(w => [w.id, w.nome]));
    const q = (s) => `"${String(s || '').replace(/"/g, '""')}"`;
    csv += 'Data,Tipo,Categoria,Descricao,Valor,Carteira,Conferido,Parcela,Tag\n';
    const tagNome = (id) => tagMap[id]?.label || '';
    const catNome = (cat) => (cat ? (PERCENTUAL_CATEGORIES[cat]?.label || 'Outros') : 'Sem Categoria');
    const conferidoDe = (tx, date) => (tx.conferido || tx.conferidos?.includes(date) ? 'Sim' : 'Não');

    const linhas = [];
    periodOccs.forEach(o => {
      if (o.tx.tipo !== 'entrada' || ehResgate(o.tx)) return;
      const tx = o.tx;
      linhas.push({ date: o.date, csv: `${o.date},Entrada,${catNome(tx.categoria)},${q(tx.descricao)},${o.valor.toFixed(2)},${q(walletsMap[tx.carteiraId])},${conferidoDe(tx, o.date)},,${q(tagNome(tx.tag))}` });
    });
    periodDespesas.forEach(e => {
      linhas.push({ date: e.date, csv: `${e.date},${e.tipo === 'cartao' ? 'Cartão' : 'Saída'},${catNome(e.categoria)},${q(e.descricao)},${e.valor.toFixed(2)},${q(walletsMap[e.tx.carteiraId])},${conferidoDe(e.tx, e.date)},${e.parcela || ''},${q(tagNome(e.tag))}` });
    });
    linhas.sort((a, b) => a.date.localeCompare(b.date));
    csv += linhas.map(l => l.csv).join('\n') + (linhas.length ? '\n' : '');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `relatorio_financeiro_${fromDate}_a_${toDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const chartData = useMemo(() => {
    return categoryStats
      .filter(c => c.value > 0)
      .map(c => ({
        name: c.label,
        value: c.value,
        color: c.color
      }));
  }, [categoryStats]);

  // Evolução mensal: últimos 3 meses por categoria (o que saiu da conta em cada mês)
  const evolutionData = useMemo(() => {
    const months = [-2, -1, 0].map(getMonthRange);
    const porMes = months.map(({ from, to }) => expandGastos(transactions, from, to));
    return {
      months,
      rows: CATEGORY_ORDER.map(catId => {
        const cat = PERCENTUAL_CATEGORIES[catId];
        const values = porMes.map(eventos => eventos.reduce((s, e) => (e.categoria === catId ? s + e.valor : s), 0));
        return { catId, label: cat.label, icon: cat.icon, color: cat.color, values };
      }),
      totals: porMes.map(eventos => eventos.reduce((s, e) => s + e.valor, 0)),
    };
  }, [transactions]);

  // Gráfico de evolução: últimos 6 meses com entradas, saídas e saldo
  const chartEvolutionData = useMemo(() => {
    const FAR_PAST = '2020-01-01';
    return [-5,-4,-3,-2,-1,0].map(offset => {
      const { from, to, label } = getMonthRange(offset);
      let entradas = 0, saidas = 0;
      transactions.forEach(tx => {
        expandOccurrences(tx, from, to).forEach(occ => {
          if (occ.sinal > 0) entradas += occ.valor;
          else saidas += occ.valor;
        });
      });
      // Saldo acumulado até o fim do mês
      let saldo = 0;
      transactions.forEach(tx => {
        expandOccurrences(tx, FAR_PAST, to).forEach(occ => { saldo += occ.sinal * occ.valor; });
      });
      return { label, entradas: Math.round(entradas * 100) / 100, saidas: Math.round(saidas * 100) / 100, saldo: Math.round(saldo * 100) / 100 };
    });
  }, [transactions]);

  return (
    <>
      {/* Visualização de Tela Normal */}
      <div className="no-print" style={{ flex: 1, overflowY: 'auto', paddingBottom: 90, background: 'var(--bg-primary)' }}>
        
        {/* CSS para esconder elementos não-desejados na impressão e gerenciar quebras */}
        <style>{`
          @media print {
            body {
              background: #fff !important;
              color: #000 !important;
            }
            .no-print {
              display: none !important;
            }
            .print-only {
              display: block !important;
            }
          }
        `}</style>

        {/* Cabeçalho fixo no topo */}
        <div style={{ padding: '20px 20px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button 
              onClick={() => onNavigate('home')} 
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', padding: 6, borderRadius: 8, color: 'var(--text-secondary)', display: 'flex', cursor: 'pointer' }}
            >
              <ArrowLeft size={16} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>Relatórios</h1>
              <button onClick={() => setHelpOpen(true)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', padding: 4 }} title="Ajuda">
                <HelpCircle size={17} />
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => window.print()}
              style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px',
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: 10, color: 'var(--text-primary)', fontSize: 12, fontWeight: 600, cursor: 'pointer'
              }}
              title="Gerar relatório impresso ou salvar em PDF A4"
            >
              <Printer size={14} /> PDF
            </button>
            <button
              onClick={handleExportCSV}
              style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px',
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: 10, color: 'var(--text-primary)', fontSize: 12, fontWeight: 600, cursor: 'pointer'
              }}
            >
              <Download size={14} /> Planilha
            </button>
          </div>
        </div>

        {/* Seletor de Período */}
        <div style={{ padding: '16px 20px 0' }}>
          <div style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 14, padding: '14px', display: 'flex', flexDirection: 'column', gap: 12
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={16} color="var(--primary)" />
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Período de Análise</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
              <button
                onClick={() => setPeriod('current_month')}
                style={{
                  padding: '10px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                  background: period === 'current_month' ? 'var(--primary)' : 'var(--bg-surface)',
                  border: '1px solid var(--border)', color: period === 'current_month' ? '#fff' : 'var(--text-primary)',
                  cursor: 'pointer'
                }}
              >
                Mês Atual
              </button>
              <button
                onClick={() => setPeriod('last_month')}
                style={{
                  padding: '10px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                  background: period === 'last_month' ? 'var(--primary)' : 'var(--bg-surface)',
                  border: '1px solid var(--border)', color: period === 'last_month' ? '#fff' : 'var(--text-primary)',
                  cursor: 'pointer'
                }}
              >
                Mês Anterior
              </button>
              <button
                onClick={() => setPeriod('last_3_months')}
                style={{
                  padding: '10px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                  background: period === 'last_3_months' ? 'var(--primary)' : 'var(--bg-surface)',
                  border: '1px solid var(--border)', color: period === 'last_3_months' ? '#fff' : 'var(--text-primary)',
                  cursor: 'pointer'
                }}
              >
                Últimos 3 Meses
              </button>
              <button
                onClick={() => setPeriod('current_year')}
                style={{
                  padding: '10px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                  background: period === 'current_year' ? 'var(--primary)' : 'var(--bg-surface)',
                  border: '1px solid var(--border)', color: period === 'current_year' ? '#fff' : 'var(--text-primary)',
                  cursor: 'pointer'
                }}
              >
                Ano Atual
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 4 }}>
              <div>
                <label style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>Data Início</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={e => { setPeriod('custom'); setFromDate(e.target.value); }}
                  style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12, colorScheme: 'dark' }}
                />
              </div>
              <div>
                <label style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>Data Fim</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={e => { setPeriod('custom'); setToDate(e.target.value); }}
                  style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12, colorScheme: 'dark' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Tabs Internas */}
        <div style={{ padding: '16px 20px 0', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {Object.values(TABS).map(t => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              style={{
                flex: '1 1 auto', padding: '9px 6px', borderRadius: 10, fontSize: 11, fontWeight: 600,
                background: activeTab === t ? 'var(--bg-card)' : 'transparent',
                border: activeTab === t ? '1px solid var(--border)' : '1px solid transparent',
                color: activeTab === t ? 'var(--primary)' : 'var(--text-secondary)',
                cursor: 'pointer', transition: 'all 0.2s', whiteSpace: 'nowrap',
              }}
            >
              {TAB_LABELS[t]}
            </button>
          ))}
        </div>

        {/* Conteúdo da Tab: RESUMO */}
        {activeTab === TABS.RESUMO && (
          <div style={{ padding: '16px 20px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Cards de Saldo */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <div style={{ width: 24, height: 24, borderRadius: 6, background: 'rgba(16,185,129,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <TrendingUp size={14} color="#10b981" />
                  </div>
                  <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Receitas</span>
                </div>
                <p style={{ margin: 0, fontSize: 17, fontWeight: 700, color: 'var(--entrada)' }}>
                  {formatBRL(statsGerais.entradas)}
                </p>
                <Variacao v={comparacao?.entradas} bom="sobe" rotulo={rotuloAnterior} />
              </div>

              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <div style={{ width: 24, height: 24, borderRadius: 6, background: 'rgba(239,68,68,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <TrendingDown size={14} color="#ef4444" />
                  </div>
                  <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Gastos</span>
                </div>
                <p style={{ margin: 0, fontSize: 17, fontWeight: 700, color: 'var(--saida)' }}>
                  {formatBRL(statsGerais.gastos)}
                </p>
                <Variacao v={comparacao?.gastos} bom="desce" rotulo={rotuloAnterior} />
                <p style={{ margin: '4px 0 0', fontSize: 10, color: 'var(--text-muted)' }}>
                  Saiu do caixa: {formatBRL(statsGerais.saiuCaixa)}
                </p>
                {statsGerais.comprasCartao > 0 && (
                  <p style={{ margin: '2px 0 0', fontSize: 10, color: 'var(--cartao)' }}>
                    💳 Compras no cartão no período: {formatBRL(statsGerais.comprasCartao)}
                  </p>
                )}
                {statsGerais.investido > 0 && (
                  <p style={{ margin: '2px 0 0', fontSize: 10, color: 'var(--investimento)' }}>
                    💰 Investido: {formatBRL(statsGerais.investido)} (não é gasto)
                  </p>
                )}
              </div>
            </div>

            {/* Card de Balanço Líquido */}
            <div style={{
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: 14, padding: '14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(99,102,241,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <DollarSign size={18} color="var(--primary)" />
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Resultado do Período</p>
                  <p style={{ margin: 0, fontSize: 10, color: 'var(--text-muted)' }}>Receitas − gastos do período (aportes não contam como gasto)</p>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: 18, fontWeight: 700, color: statsGerais.liquido >= 0 ? 'var(--entrada)' : 'var(--saida)' }}>
                  {formatBRL(statsGerais.liquido)}
                </span>
                <Variacao v={comparacao?.liquido} bom="sobe" rotulo={rotuloAnterior} />
              </div>
            </div>

            {/* Indicadores do período */}
            {comparacao && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '10px' }}>
                  <p style={{ margin: 0, fontSize: 10, color: 'var(--text-muted)' }}>Poupança</p>
                  <p style={{ margin: '3px 0 0', fontSize: 15, fontWeight: 700, color: comparacao.atual.taxaPoupanca == null ? 'var(--text-muted)' : comparacao.atual.taxaPoupanca >= 0 ? 'var(--entrada)' : 'var(--saida)' }}>
                    {comparacao.atual.taxaPoupanca == null ? '—' : `${Math.round(comparacao.atual.taxaPoupanca)}%`}
                  </p>
                  <p style={{ margin: '2px 0 0', fontSize: 9, color: 'var(--text-muted)' }}>da receita sobrou</p>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '10px' }}>
                  <p style={{ margin: 0, fontSize: 10, color: 'var(--text-muted)' }}>Média por dia</p>
                  <p style={{ margin: '3px 0 0', fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
                    {formatBRL(comparacao.atual.mediaDiaria)}
                  </p>
                  <p style={{ margin: '2px 0 0', fontSize: 9, color: 'var(--text-muted)' }}>em {comparacao.atual.dias} dias</p>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '10px', minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 10, color: 'var(--text-muted)' }}>Maior gasto</p>
                  <p style={{ margin: '3px 0 0', fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
                    {comparacao.atual.maiorGasto ? formatBRL(comparacao.atual.maiorGasto.valor) : '—'}
                  </p>
                  <p style={{ margin: '2px 0 0', fontSize: 9, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {comparacao.atual.maiorGasto?.descricao || 'sem gastos'}
                  </p>
                </div>
              </div>
            )}

            {/* Gráfico de Pizza Distribuição */}
            {chartData.length > 0 ? (
              <div style={{
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: 16, padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12
              }}>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', alignSelf: 'flex-start' }}>Distribuição dos Gastos</p>
                <div style={{ width: '100%', height: 200 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(val) => formatBRL(Number(val))} 
                        contentStyle={{ background: 'rgba(15,23,42,0.95)', border: '1px solid var(--border)', borderRadius: 8, color: '#fff', fontSize: 11 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Legendas customizadas */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, width: '100%', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                  {chartData.slice(0, 6).map((c, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)' }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: c.color }} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c.name}: {formatBRL(c.value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '30px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                Nenhum gasto registrado neste período para gerar o gráfico.
              </div>
            )}
          </div>
        )}

        {/* Conteúdo da Tab: CATEGORIAS */}
        {activeTab === TABS.CATEGORIAS && (
          <div style={{ padding: '16px 20px 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <p style={{ margin: '0 0 4px', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              Comparativo de despesas reais em relação ao teto planejado do orçamento (**Divisão Percentual**):
            </p>

            {categoryStats.map(cat => {
              const pct = cat.budget > 0 ? Math.min(100, Math.round((cat.value / cat.budget) * 100)) : 0;
              const excede = cat.value > cat.budget && cat.budget > 0;
              return (
                <div key={cat.id} style={{
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderRadius: 14, padding: '12px 14px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 16 }}>{cat.icon}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{cat.label}</span>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, color: excede ? 'var(--saida)' : 'var(--text-secondary)' }}>
                      {pct}%
                    </span>
                  </div>

                  {/* Barra de progresso */}
                  <div style={{ width: '100%', height: 7, borderRadius: 4, background: 'var(--bg-surface)', overflow: 'hidden', marginBottom: 8 }}>
                    <div style={{
                      width: `${pct}%`, height: '100%', borderRadius: 4,
                      background: excede ? 'var(--saida)' : cat.color,
                      transition: 'width 0.4s ease-in-out'
                    }} />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
                    <span>Gasto: <strong style={{ color: 'var(--text-primary)' }}>{formatBRL(cat.value)}</strong></span>
                    {cat.budget > 0 && (
                      <span>Teto: <strong>{formatBRL(cat.budget)}</strong></span>
                    )}
                  </div>

                  {/* Principais tags dentro da categoria */}
                  {tagStats.catTags[cat.id] && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                      {Object.entries(tagStats.catTags[cat.id])
                        .sort((a, b) => b[1] - a[1])
                        .slice(0, 3)
                        .map(([tagId, value]) => (
                          <span key={tagId} style={{
                            fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 12,
                            background: `${tagMap[tagId].cor}22`, color: tagMap[tagId].cor,
                          }}>
                            🏷 {tagMap[tagId].label} · {formatBRL(value)}
                          </span>
                        ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Conteúdo da Tab: TAGS */}
        {activeTab === TABS.TAGS && (
          <div style={{ padding: '16px 20px 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {!(config?.tags?.length > 0) ? (
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '24px 18px', textAlign: 'center' }}>
                <p style={{ margin: '0 0 6px', fontSize: 28 }}>🏷️</p>
                <p style={{ margin: '0 0 6px', fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>Você ainda não criou tags</p>
                <p style={{ margin: '0 0 14px', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  Com tags (Mercado, Streaming, Transporte…) você vê aqui para onde o dinheiro vai, além das categorias do orçamento.
                </p>
                {onNavigate && (
                  <button onClick={() => onNavigate('settings')} style={{
                    padding: '9px 16px', borderRadius: 10, fontSize: 12, fontWeight: 600,
                    background: 'var(--primary)', color: '#fff', border: 'none', cursor: 'pointer',
                  }}>
                    Criar tags em Configurações
                  </button>
                )}
              </div>
            ) : (limitesTags.length === 0 && tagStats.list.length === 0) ? (
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '30px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                Nenhuma despesa registrada neste período.
              </div>
            ) : (
              <>
                {limitesTags.length > 0 && (
                  <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '12px 14px' }}>
                    <p style={{ margin: '0 0 8px', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>Limites do mês</p>
                    {limitesTags.map(l => {
                      const cor = l.nivel === 'estourou' ? '#ef4444' : l.nivel === 'alerta' ? '#f59e0b' : '#10b981';
                      return (
                        <div key={l.id} style={{ marginBottom: 10 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                              <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: l.cor, marginRight: 6 }} />
                              {l.label}
                            </span>
                            <span style={{ color: cor, fontWeight: 700 }}>{Math.round(l.pct)}%</span>
                          </div>
                          <div style={{ width: '100%', height: 7, borderRadius: 4, background: 'var(--bg-surface)', overflow: 'hidden' }}>
                            <div style={{ width: `${Math.min(l.pct, 100)}%`, height: '100%', borderRadius: 4, background: cor }} />
                          </div>
                          <p style={{ margin: '4px 0 0', fontSize: 11, color: 'var(--text-muted)' }}>
                            {formatBRL(l.gasto)} de {formatBRL(l.limite)}
                            {l.nivel === 'estourou' ? ` — passou ${formatBRL(l.gasto - l.limite)}` : ` — restam ${formatBRL(l.limite - l.gasto)}`}
                          </p>
                        </div>
                      );
                    })}
                    <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)' }}>Gasto = o que saiu da conta no mês (a fatura do cartão conta quando é paga). Defina ou mude os limites em Configurações → Tags.</p>
                  </div>
                )}

                <p style={{ margin: '0 0 4px', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  Despesas do período por tag — <strong>{formatBRL(tagStats.total)}</strong> no total. Toque numa tag para ver as categorias e os lançamentos. Investimentos não entram aqui.
                </p>

                {tagStats.list.map(t => {
                  const open = expandedTag === t.id;
                  return (
                    <div key={t.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
                      <button
                        type="button"
                        onClick={() => setExpandedTag(open ? null : t.id)}
                        style={{ width: '100%', padding: '12px 14px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                            <span style={{ width: 10, height: 10, borderRadius: 3, background: t.cor, flexShrink: 0 }} />
                            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflowWrap: 'anywhere' }}>
                              {t.label}
                            </span>
                          </div>
                          <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)' }}>{t.pct}%</span>
                        </div>
                        <div style={{ width: '100%', height: 7, borderRadius: 4, background: 'var(--bg-surface)', overflow: 'hidden', marginBottom: 8 }}>
                          <div style={{ width: `${t.pct}%`, height: '100%', borderRadius: 4, background: t.cor, transition: 'width 0.4s ease-in-out' }} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
                          <span>Gasto: <strong style={{ color: 'var(--text-primary)' }}>{formatBRL(t.value)}</strong></span>
                          <span>{t.count} lançamento{t.count > 1 ? 's' : ''}</span>
                        </div>
                      </button>

                      {open && (
                        <div style={{ borderTop: '1px solid var(--border)', padding: '10px 14px', background: 'var(--bg-surface)' }}>
                          {t.catList.map(({ cat, value }) => {
                            const c = PERCENTUAL_CATEGORIES[cat];
                            return (
                              <div key={cat} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '3px 0', color: 'var(--text-secondary)' }}>
                                <span>{c ? `${c.icon} ${c.label}` : '❓ Outros'}</span>
                                <strong style={{ color: 'var(--text-primary)' }}>{formatBRL(value)}</strong>
                              </div>
                            );
                          })}
                          <TagLancamentos eventos={periodDespesas} tagId={t.id} tags={config?.tags} />
                          {t.id === SEM_TAG && onNavigate && (
                            <button onClick={() => onNavigate('settings')} style={{
                              marginTop: 8, padding: '7px 12px', borderRadius: 8, fontSize: 11, fontWeight: 600,
                              background: 'var(--primary)', color: '#fff', border: 'none', cursor: 'pointer',
                            }}>
                              Classificar em Configurações → Tags
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </>
            )}
          </div>
        )}

        {/* Conteúdo da Tab: ASSINATURAS (independe do período: olha os últimos 6 meses) */}
        {activeTab === TABS.ASSINATURAS && (
          <AssinaturasTab transactions={transactions} config={config} onSaveConfig={onSaveConfig} />
        )}

        {/* Conteúdo da Tab: PARCELAS (independe do período: olha o que ainda falta pagar) */}
        {activeTab === TABS.PARCELAS && (
          <ParcelasTab transactions={transactions} cards={cards} />
        )}

        {/* Conteúdo da Tab: TOP_GASTOS */}
        {activeTab === TABS.TOP_GASTOS && (
          <div style={{ padding: '16px 20px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <p style={{ margin: '0 0 4px', fontSize: 12, color: 'var(--text-secondary)' }}>
              Os 10 maiores gastos individuais do período (incluindo compras parceladas e itens avulsos de cartões):
            </p>

            {topExpenses.length > 0 ? (
              topExpenses.map((exp, idx) => {
                const cat = PERCENTUAL_CATEGORIES[exp.categoria] || {};
                return (
                  <div key={idx} style={{
                    background: 'var(--bg-card)', border: '1px solid var(--border)',
                    borderRadius: 12, padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10
                  }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: 8,
                      background: 'var(--bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      <span style={{ fontSize: 14 }}>{cat.icon || '❓'}</span>
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {exp.descricao}
                      </p>
                      <p style={{ margin: 0, fontSize: 10, color: 'var(--text-muted)' }}>
                        {exp.date.slice(8, 10)}/{exp.date.slice(5, 7)} · {cat.label || 'Outros'}
                      </p>
                    </div>

                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--saida)', flexShrink: 0 }}>
                      -{formatBRL(exp.valor)}
                    </span>
                  </div>
                );
              })
            ) : (
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '30px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                Nenhuma despesa registrada no período.
              </div>
            )}
          </div>
        )}

        {/* ── Aba Evolução: comparação dos últimos 3 meses por categoria ── */}
        {activeTab === TABS.EVOLUCAO && (
          <div style={{ padding: '16px 20px 24px' }}>
            {/* Gráfico de evolução — últimos 6 meses */}
            <p style={{ margin: '0 0 8px', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
              📊 Fluxo dos últimos 6 meses
            </p>
            <ResponsiveContainer width="100%" height={220}>
              <ComposedChart data={chartEvolutionData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 9, fill: 'var(--text-muted)' }} tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} width={38} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }}
                  formatter={(value, name) => [
                    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value),
                    name === 'entradas' ? 'Entradas' : name === 'saidas' ? 'Saídas' : 'Saldo',
                  ]}
                />
                <Legend formatter={v => v === 'entradas' ? 'Entradas' : v === 'saidas' ? 'Saídas' : 'Saldo'} iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="entradas" fill="#10b981" opacity={0.75} radius={[4,4,0,0]} />
                <Bar dataKey="saidas"   fill="#ef4444" opacity={0.75} radius={[4,4,0,0]} />
                <Line dataKey="saldo" stroke="var(--primary)" strokeWidth={2} dot={{ r: 3 }} type="monotone" />
              </ComposedChart>
            </ResponsiveContainer>

            <p style={{ margin: '20px 0 8px', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
              📋 Comparativo por categoria (últimos 3 meses)
            </p>
            <p style={{ margin: '0 0 12px', fontSize: 12, color: 'var(--text-secondary)' }}>
              ↑↓ indica tendência vs mês anterior.
            </p>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', padding: '8px 6px', color: 'var(--text-muted)', fontWeight: 600, borderBottom: '1px solid var(--border)', width: '35%' }}>
                      Categoria
                    </th>
                    {evolutionData.months.map((m, i) => (
                      <th key={i} style={{ textAlign: 'right', padding: '8px 6px', color: 'var(--text-muted)', fontWeight: 600, borderBottom: '1px solid var(--border)' }}>
                        {m.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {evolutionData.rows.map(row => (
                    <tr key={row.catId} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '10px 6px', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 14 }}>{row.icon}</span>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{row.label}</span>
                      </td>
                      {row.values.map((val, i) => {
                        const prev = i > 0 ? row.values[i - 1] : null;
                        const trend = prev !== null && prev > 0
                          ? ((val - prev) / prev * 100)
                          : null;
                        return (
                          <td key={i} style={{ textAlign: 'right', padding: '10px 6px', verticalAlign: 'middle' }}>
                            <span style={{ fontWeight: 600, color: val > 0 ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                              {val > 0 ? formatBRL(val) : '—'}
                            </span>
                            {trend !== null && val > 0 && (
                              <span style={{
                                display: 'block', fontSize: 10, fontWeight: 600,
                                color: trend > 0 ? 'var(--saida)' : '#10b981',
                              }}>
                                {trend > 0 ? '↑' : '↓'} {Math.abs(Math.round(trend))}%
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  {/* Linha de total */}
                  <tr style={{ background: 'var(--bg-card)' }}>
                    <td style={{ padding: '10px 6px', fontWeight: 700, color: 'var(--text-primary)' }}>
                      Total Despesas
                    </td>
                    {evolutionData.totals.map((total, i) => {
                      const prev = i > 0 ? evolutionData.totals[i - 1] : null;
                      const trend = prev !== null && prev > 0 ? ((total - prev) / prev * 100) : null;
                      return (
                        <td key={i} style={{ textAlign: 'right', padding: '10px 6px' }}>
                          <span style={{ fontWeight: 700, color: 'var(--saida)' }}>{formatBRL(total)}</span>
                          {trend !== null && (
                            <span style={{ display: 'block', fontSize: 10, fontWeight: 600, color: trend > 0 ? 'var(--saida)' : '#10b981' }}>
                              {trend > 0 ? '↑' : '↓'} {Math.abs(Math.round(trend))}%
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ── Seção Especial de Impressão (Exclusiva do PDF / Papel A4) ──────────── */}
      <div className="print-only" style={{ display: 'none' }}>
        <style>{`
          @media print {
            body {
              background: #fff !important;
              color: #000 !important;
            }
            .print-container {
              padding: 24px;
              font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
              color: #111;
            }
            .print-header {
              border-bottom: 2px solid #222;
              padding-bottom: 12px;
              margin-bottom: 24px;
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
            }
            .print-title {
              font-size: 26px;
              font-weight: 700;
              margin: 0;
              color: #1a202c;
            }
            .print-subtitle {
              font-size: 13px;
              color: #4a5568;
              margin: 3px 0 0 0;
            }
            .print-dates {
              font-size: 11px;
              color: #718096;
              margin-top: 5px;
            }
            .print-summary-grid {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 16px;
              margin-bottom: 28px;
            }
            .print-summary-card {
              border: 1px solid #cbd5e0;
              padding: 14px;
              border-radius: 8px;
              background-color: #f7fafc;
            }
            .print-summary-label {
              font-size: 10px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              color: #4a5568;
              display: block;
              margin-bottom: 4px;
            }
            .print-summary-val {
              font-size: 18px;
              font-weight: 700;
            }
            .print-section-title {
              font-size: 15px;
              font-weight: 700;
              text-transform: uppercase;
              border-bottom: 1px solid #a0aec0;
              padding-bottom: 5px;
              margin: 28px 0 12px 0;
              page-break-after: avoid;
            }
            .print-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 24px;
            }
            .print-table th, .print-table td {
              border: 1px solid #e2e8f0;
              padding: 8px 10px;
              text-align: left;
              font-size: 11px;
            }
            .print-table th {
              background-color: #edf2f7;
              font-weight: 600;
              color: #2d3748;
            }
            .print-table tr:nth-of-type(even) {
              background-color: #f7fafc;
            }
          }
        `}</style>
        <div className="print-container">
          <div className="print-header">
            <div>
              <h1 className="print-title">Matoba Finanças</h1>
              <p className="print-subtitle">Relatório Financeiro Consolidado</p>
              <p className="print-dates">Período de Análise: {fromDate?.split('-').reverse().join('/')} até {toDate?.split('-').reverse().join('/')}</p>
            </div>
            <div style={{ textAlign: 'right', fontSize: 10, color: '#718096' }}>
              Gerado em: {new Date().toLocaleDateString('pt-BR')} às {new Date().toLocaleTimeString('pt-BR')}
            </div>
          </div>

          {/* Grid de Resumo */}
          <div className="print-summary-grid">
            <div className="print-summary-card">
              <span className="print-summary-label">Total Receitas</span>
              <strong className="print-summary-val" style={{ color: '#2f855a' }}>{formatBRL(statsGerais.entradas)}</strong>
            </div>
            <div className="print-summary-card">
              <span className="print-summary-label">Total Gastos</span>
              <strong className="print-summary-val" style={{ color: '#c53030' }}>{formatBRL(statsGerais.gastos)}</strong>
              <span className="print-summary-label" style={{ fontSize: 10 }}>Saiu do caixa: {formatBRL(statsGerais.saiuCaixa)}{statsGerais.investido > 0 ? ` · Investido: ${formatBRL(statsGerais.investido)}` : ''}</span>
            </div>
            <div className="print-summary-card">
              <span className="print-summary-label">Balanço Líquido</span>
              <strong className="print-summary-val" style={{ color: statsGerais.liquido >= 0 ? '#2f855a' : '#c53030' }}>{formatBRL(statsGerais.liquido)}</strong>
            </div>
          </div>

          {/* Distribuição por Categoria */}
          <h2 className="print-section-title">Distribuição por Categoria (Divisão Percentual)</h2>
          <table className="print-table">
            <thead>
              <tr>
                <th style={{ width: '40%' }}>Categoria</th>
                <th style={{ width: '15%' }}>Percentual Alocado</th>
                <th style={{ width: '20%' }}>Despesa Real</th>
                <th style={{ width: '20%' }}>Orçamento Teto</th>
                <th style={{ width: '15%' }}>Uso (%)</th>
              </tr>
            </thead>
            <tbody>
              {categoryStats.map(cat => {
                const pct = cat.budget > 0 ? Math.min(100, Math.round((cat.value / cat.budget) * 100)) : 0;
                return (
                  <tr key={cat.id}>
                    <td>{cat.icon} {cat.label}</td>
                    <td>{config?.budgetPcts?.[cat.id] || PERCENTUAL_CATEGORIES[cat.id]?.defaultPct || 10}%</td>
                    <td>{formatBRL(cat.value)}</td>
                    <td>{cat.budget > 0 ? formatBRL(cat.budget) : 'N/A'}</td>
                    <td style={{ fontWeight: 600, color: cat.value > cat.budget && cat.budget > 0 ? '#c53030' : '#2d3748' }}>{pct}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Top 10 Maiores Gastos */}
          <h2 className="print-section-title">Maiores Despesas do Período</h2>
          <table className="print-table">
            <thead>
              <tr>
                <th style={{ width: '10%' }}>#</th>
                <th style={{ width: '20%' }}>Data</th>
                <th style={{ width: '25%' }}>Categoria</th>
                <th style={{ width: '30%' }}>Descrição</th>
                <th style={{ width: '15%' }}>Valor</th>
              </tr>
            </thead>
            <tbody>
              {topExpenses.map((exp, idx) => (
                <tr key={idx}>
                  <td>{idx + 1}</td>
                  <td>{exp.date.split('-').reverse().join('/')}</td>
                  <td>{PERCENTUAL_CATEGORIES[exp.categoria]?.label || 'Outros'}</td>
                  <td>{exp.descricao}</td>
                  <td style={{ fontWeight: 600, color: '#c53030' }}>{formatBRL(exp.valor)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Ocorrências Expandidas Completa */}
          <h2 className="print-section-title" style={{ pageBreakBefore: 'always' }}>Extrato de Lançamentos Expandido</h2>
          <table className="print-table">
            <thead>
              <tr>
                <th style={{ width: '15%' }}>Data</th>
                <th style={{ width: '15%' }}>Fluxo</th>
                <th style={{ width: '25%' }}>Categoria</th>
                <th style={{ width: '30%' }}>Descrição</th>
                <th style={{ width: '15%' }}>Valor</th>
              </tr>
            </thead>
            <tbody>
              {periodOccs.sort((a,b) => a.date.localeCompare(b.date)).map((o, idx) => {
                const typeLabel = o.tx.tipo === 'entrada' ? 'Entrada' : 'Saída';
                const catLabel = o.tx.categoria ? (PERCENTUAL_CATEGORIES[o.tx.categoria]?.label || 'Outros') : 'Sem Categoria';
                return (
                  <tr key={idx}>
                    <td>{o.date.split('-').reverse().join('/')}</td>
                    <td style={{ fontWeight: 500, color: o.tx.tipo === 'entrada' ? '#2f855a' : '#c53030' }}>{typeLabel}</td>
                    <td>{catLabel}</td>
                    <td>{o.tx.descricao || 'Lançamento'}</td>
                    <td style={{ fontWeight: 600, color: o.tx.tipo === 'entrada' ? '#2f855a' : '#c53030' }}>
                      {o.tx.tipo === 'entrada' ? '+' : '-'}{formatBRL(o.valor)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    <HelpModal screen="reports" open={helpOpen} onClose={() => setHelpOpen(false)} />
    </>
  );
}
