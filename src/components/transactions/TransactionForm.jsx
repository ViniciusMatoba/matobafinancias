import { useState, useMemo, useEffect, useRef } from 'react';
import { TYPE_CONFIG, FREQ_LABELS, todayStr, formatBRL, formatBRLInput, normalizeBRLInput, parseBRLInput, numberToBRLInput, addMonths, addDays, addWeeks } from '../../utils/formatters';
import { CLASSES_INVESTIMENTO } from '../../utils/classesInvestimento';
import { PERCENTUAL_CATEGORIES, CATEGORY_OPTIONS, TIPOS_COM_CATEGORIA, getAutoCategory } from '../../utils/categories';
import { AlertCircle, History, Trash2, Plus, Pencil } from 'lucide-react';
import { calcFaturaCard } from '../../utils/projectionCalc';
import { expandGastos } from '../../utils/gastos';
import { addTagToList, tagIdSet, tagsById, isSimilarDesc, normalizeText as normTag } from '../../utils/tags';
import TagPicker from '../shared/TagPicker';
import ResgateFields from './ResgateFields';
import { ehResgate } from '../../utils/investido';

const TIPOS = Object.entries(TYPE_CONFIG).map(([id, cfg]) => ({ id, ...cfg }));
const FREQS = Object.entries(FREQ_LABELS).map(([id, label]) => ({ id, label }));

function sameMoney(a, b) {
  return Math.abs((Number(a) || 0) - (Number(b) || 0)) < 0.01;
}

function hasSameDate(tx, tipo, dataInicio, itens) {
  if (tx.dataInicio === dataInicio) return true;
  if (tipo !== 'cartao') return false;
  const itemDates = new Set(itens.map(item => item.dataCompra).filter(Boolean));
  return tx.itens?.some(item => itemDates.has(item.dataCompra)) || false;
}

function hasSimilarItem(tx, itens) {
  if (!tx.itens?.length || !itens.length) return false;
  return itens.some(newItem => {
    const newValue = parseBRLInput(newItem.valor);
    return tx.itens.some(oldItem =>
      oldItem.dataCompra === newItem.dataCompra &&
      (
        isSimilarDesc(oldItem.descricao, newItem.descricao) ||
        sameMoney(oldItem.valor, newValue)
      )
    );
  });
}

const EMPTY = {
  tipo: 'saida',
  descricao: '',
  valor: '',
  dataInicio: todayStr(),
  frequencia: 'unico',
  parcelaAtual: '',
  totalParcelas: '',
  dataFim: '',
  cartaoId: '',
  carteiraId: '',
  metaId: '',
  categoria: '',
  classeInvestimento: '',
  tag: '',
};


const EMPTY_ITEM = { descricao: '', valor: '', categoria: '', tag: '', dataCompra: todayStr(), isParcelado: false, parcelaAtual: '', totalParcelas: '', conferido: false };

export default function TransactionForm({ onSave, onCancel, initial, cards, wallets, goals, transactions = [], config, onSaveConfig, occDate = null }) {
  const [form, setForm] = useState(initial ? {
    ...EMPTY, ...initial,
    // um resgate é gravado como entrada marcada; no formulário ele volta a ser o tipo "Resgate"
    tipo: ehResgate(initial) ? 'resgate' : initial.tipo,
    // diário: stored value is valor/30, so reconstitute the monthly amount for editing
    valor: initial.tipo === 'diario'
      ? numberToBRLInput(parseFloat((initial.valor * 30).toFixed(2)))
      : numberToBRLInput(initial.valor),
    totalParcelas: initial.totalParcelas ? String(initial.totalParcelas) : '',
    parcelaAtual: initial.parcelaAtual ? String(initial.parcelaAtual) : '',
    tag: initial.tag || '',
    // dataFim already comes from ...initial spread above
  } : { ...EMPTY });

  // Itens da fatura (apenas para cartão)
  const [itens, setItens] = useState(
    initial?.itens?.map(item => ({
      ...item,
      valor: numberToBRLInput(item.valor),
    })) || []
  );
  const [novoItem, setNovoItem] = useState({ ...EMPTY_ITEM });
  const [editItemIdx, setEditItemIdx] = useState(null);

  // Edição de UMA ocorrência de um lançamento recorrente: permite mover só essa ocorrência para outra data
  const ehOcorrencia = !!occDate && !!initial?.id && ['semanal', 'mensal', 'parcelado'].includes(initial.frequencia);
  const [dataOcorrencia, setDataOcorrencia] = useState(occDate || '');

  // Toggle do campo "Até quando": 'data' = date picker | 'qtde' = quantidade de repetições
  const [dataFimMode, setDataFimMode] = useState('data');
  const [dataFimQtde, setDataFimQtde] = useState('');

  // Sincroniza o valor total da fatura com a soma dos itens do cartão
  useEffect(() => {
    if (form.tipo === 'cartao' && itens.length > 0) {
      const sum = itens.reduce((s, item) => s + parseBRLInput(item.valor), 0);
      Promise.resolve().then(() => {
        setForm(f => ({ ...f, valor: numberToBRLInput(sum) }));
      });
    }
  }, [itens, form.tipo]);

  const [erro, setErro] = useState('');
  const [dupChoice, setDupChoice] = useState(null);      // null | 'overwrite' | 'keep'
  const [overwriteTarget, setOverwriteTarget] = useState(null);

  const clearDuplicateChoice = () => {
    setDupChoice(null);
    setOverwriteTarget(null);
  };

  const set = (key, value) => {
    setErro('');
    if (['tipo', 'descricao', 'valor', 'dataInicio', 'frequencia'].includes(key)) {
      clearDuplicateChoice();
    }
    // Ao mudar frequência, resetar modo/qtde do dataFim
    if (key === 'frequencia' || key === 'tipo') {
      setDataFimMode('data');
      setDataFimQtde('');
    }
    setForm(f => ({ ...f, [key]: value }));
  };

  const dupMatch = useMemo(() => {
    if (initial) return null; // modo edicao: nao verifica
    const desc = form.descricao.trim();
    const valor = parseBRLInput(form.valor);
    const hasComparableItem = form.tipo === 'cartao' && itens.length > 0;

    if (desc.length < 2 && !valor && !hasComparableItem) return null;

    return transactions.find(tx => {
      if (tx.tipo !== form.tipo) return false;
      if (!hasSameDate(tx, form.tipo, form.dataInicio, itens)) return false;

      if (hasComparableItem && hasSimilarItem(tx, itens)) return true;
      if (desc.length >= 2 && isSimilarDesc(tx.descricao, desc)) return true;
      return !!valor && sameMoney(tx.valor, valor);
    }) || null;
  }, [form.tipo, form.descricao, form.valor, form.dataInicio, itens, transactions, initial]);

  const setTipo = (tipo) => {
    setErro('');
    clearDuplicateChoice();
    const auto = getAutoCategory(tipo);
    setForm(f => ({
      ...f, tipo,
      categoria: auto || (TIPOS_COM_CATEGORIA.includes(tipo) ? f.categoria : ''),
    }));
  };

  // Derivadas do tipo (antes dos memos que as usam)
  const tipoConfig = TYPE_CONFIG[form.tipo];
  const needsCat = TIPOS_COM_CATEGORIA.includes(form.tipo);
  const autocat = getAutoCategory(form.tipo);
  const selectedCat = autocat
    ? PERCENTUAL_CATEGORIES[autocat]
    : (form.categoria ? PERCENTUAL_CATEGORIES[form.categoria] : null);

  // Modo com itens: cartão com pelo menos 1 item adicionado
  const useItens = form.tipo === 'cartao' && itens.length > 0;
  const totalItens = itens.reduce((s, item) => s + parseBRLInput(item.valor), 0);

  // ── Histórico ──────────────────────────────────────────────────────────────
  const sortedHistory = useMemo(() =>
    [...transactions].sort((a, b) => {
      const ta = a.criadoEm?.toMillis?.() ?? a.dataInicio ?? '';
      const tb = b.criadoEm?.toMillis?.() ?? b.dataInicio ?? '';
      return tb > ta ? 1 : -1;
    }),
    [transactions]
  );

  // ── Tags ───────────────────────────────────────────────────────────────────
  const tagsList = useMemo(() => config?.tags || [], [config?.tags]);
  const tagIds = useMemo(() => tagIdSet(tagsList), [tagsList]);

  const tagMap = useMemo(() => tagsById(tagsList), [tagsList]);

  const createTag = (label) => {
    const { tags: next, tag } = addTagToList(tagsList, label);
    if (tag && next !== tagsList) Promise.resolve(onSaveConfig?.({ tags: next })).catch(() => {});
    return tag;
  };

  // descrição normalizada → tag usada por último (só tags que ainda existem)
  const tagByDesc = useMemo(() => {
    const map = new Map();
    const learn = (desc, tag) => {
      if (!desc || !tag || !tagIds.has(tag)) return;
      const key = normTag(desc);
      if (!map.has(key)) map.set(key, tag);
    };
    for (const tx of sortedHistory) {
      learn(tx.descricao, tx.tag);
      if (Array.isArray(tx.itens)) tx.itens.forEach(it => learn(it.descricao, it.tag));
    }
    return map;
  }, [sortedHistory, tagIds]);
  // ── fim Tags ───────────────────────────────────────────────────────────────

  const pastDescriptions = useMemo(() => {
    const seen = new Set();
    const result = [];
    for (const tx of sortedHistory) {
      if (tx.tipo === form.tipo && tx.descricao && !seen.has(tx.descricao)) {
        seen.add(tx.descricao);
        result.push(tx.descricao);
        if (result.length >= 30) break;
      }
    }
    return result;
  }, [sortedHistory, form.tipo]);

  const pastItemDescriptions = useMemo(() => {
    const seen = new Set();
    const result = [];
    for (const tx of sortedHistory) {
      if (tx.itens?.length) {
        for (const item of tx.itens) {
          if (item.descricao && !seen.has(item.descricao)) {
            seen.add(item.descricao);
            result.push(item.descricao);
            if (result.length >= 30) break;
          }
        }
      }
      if (result.length >= 30) break;
    }
    return result;
  }, [sortedHistory]);

  const suggestedCat = useMemo(() => {
    const desc = form.descricao.trim().toLowerCase();
    if (!desc || autocat || !needsCat || useItens) return null;
    const match = sortedHistory.find(
      tx => tx.descricao?.trim().toLowerCase() === desc && tx.categoria && TIPOS_COM_CATEGORIA.includes(tx.tipo)
    );
    if (!match) return null;
    return match.categoria !== form.categoria ? match.categoria : null;
  }, [form.descricao, form.categoria, sortedHistory, autocat, needsCat, useItens]);

  // Sugestão de categoria para o item em edição
  const novoItemSuggestedCat = useMemo(() => {
    const desc = novoItem.descricao.trim().toLowerCase();
    if (!desc) return null;
    for (const tx of sortedHistory) {
      if (tx.itens?.length) {
        const match = tx.itens.find(i => i.descricao?.trim().toLowerCase() === desc && i.categoria);
        if (match) return match.categoria !== novoItem.categoria ? match.categoria : null;
      }
    }
    return null;
  }, [novoItem.descricao, novoItem.categoria, sortedHistory]);
  // ── fim Histórico ──────────────────────────────────────────────────────────

  const addItem = () => {
    const v = parseBRLInput(novoItem.valor);
    if (!v || isNaN(v)) return;
    clearDuplicateChoice();
    if (editItemIdx !== null) {
      setItens(prev => {
        const next = [...prev];
        next[editItemIdx] = { ...novoItem };
        return next;
      });
      setEditItemIdx(null);
    } else {
      setItens(prev => [...prev, { ...novoItem }]);
    }
    setNovoItem({ ...EMPTY_ITEM });
  };

  const editFormRef = useRef(null);

  const editItem = (idx) => {
    setNovoItem({ ...itens[idx], dataCompra: itens[idx].dataCompra || todayStr() });
    setEditItemIdx(idx);
  };

  // Rola até o formulário de edição após o estado atualizar (modal tem scroll próprio)
  useEffect(() => {
    if (editItemIdx !== null && editFormRef.current) {
      editFormRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [editItemIdx]);

  const removeItem = (idx) => {
    clearDuplicateChoice();
    if (editItemIdx === idx) {
      setNovoItem({ ...EMPTY_ITEM });
      setEditItemIdx(null);
    } else if (editItemIdx !== null && editItemIdx > idx) {
      setEditItemIdx(editItemIdx - 1);
    }
    setItens(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Bloquear se duplicata não resolvida
    if (dupMatch && dupChoice === null) {
      setErro('Escolha o que fazer com o lançamento similar antes de continuar.');
      return;
    }

    let valor;
    let itensToSave = null;

    valor = parseBRLInput(form.valor);
    if (!valor || isNaN(valor)) { setErro('Informe o valor principal válido.'); return; }

    // Fatura de cartão precisa de um cartão cadastrado: sem ele o lançamento não entra na fatura, no limite nem nos avisos
    if (form.tipo === 'cartao' && cards?.length > 0 && !cards.some(c => c.id === form.cartaoId)) {
      setErro('Selecione o cartão desta fatura (em Cartão de crédito) antes de salvar.');
      return;
    }

    if (useItens) {
      itensToSave = itens.map(item => {
        const pAtual = parseInt(item.parcelaAtual) || 0;
        const pTotal = parseInt(item.totalParcelas) || 0;
        const isParc = item.isParcelado || (pAtual >= 1 && pTotal >= 2);
        return {
          descricao: item.descricao.trim() || 'Item',
          valor: parseBRLInput(item.valor),
          categoria: item.categoria || null,
          tag: tagIds.has(item.tag) ? item.tag : null,
          dataCompra: item.dataCompra,
          conferido: item.conferido || false,
          ...(isParc ? {
            isParcelado: true,
            parcelaAtual: pAtual || 1,
            totalParcelas: pTotal || 1,
          } : {})
        };
      });
      // Cartão com itens: todos os itens precisam de categoria
      const itensSemCat = itensToSave.filter(i => !i.categoria);
      if (itensSemCat.length > 0) {
        setErro(`${itensSemCat.length} item(ns) sem categoria. Classifique todos antes de continuar.`);
        return;
      }
    } else {
      if (needsCat && !autocat && !form.categoria) {
        setErro('Selecione uma categoria antes de continuar.');
        return;
      }
    }

    let finalValor = valor;
    let finalFreq = form.tipo === 'diario' ? 'diario' : form.frequencia;
    let finalDataFim = form.dataFim;

    if (form.tipo === 'diario') {
      finalValor = parseFloat((valor / 30).toFixed(2));
      // Se vazio → sem data de fim (para sempre); se preenchido → usa o valor
      finalDataFim = form.dataFim || null;
    }

    const autocatVal = getAutoCategory(form.tipo);

    const data = {
      tipo: form.tipo,
      descricao: form.descricao.trim() || TYPE_CONFIG[form.tipo].label,
      valor: finalValor,
      dataInicio: form.dataInicio,
      frequencia: finalFreq,
      categoria: itensToSave ? null : (autocatVal || form.categoria || null),
      // null explícito para que editar e remover a tag limpe o campo no Firestore
      tag: (form.tipo !== 'cartao' && needsCat && tagIds.has(form.tag)) ? form.tag : null,
    };

    if (itensToSave) data.itens = itensToSave;

    if (finalFreq === 'parcelado') {
      data.totalParcelas = parseInt(form.totalParcelas) || 1;
      if (form.parcelaAtual) data.parcelaAtual = parseInt(form.parcelaAtual);
    } else if (['diario', 'semanal', 'mensal'].includes(finalFreq)) {
      // Sempre inclui dataFim (null = sem fim). Sem isso, updateDoc mantém o valor antigo.
      data.dataFim = finalDataFim || null;
    }

    if (form.tipo === 'cartao' && form.cartaoId) {
      data.cartaoId = form.cartaoId;
    }

    if (form.tipo !== 'cartao' && form.carteiraId) {
      data.carteiraId = form.carteiraId;
    }

    if (form.tipo === 'investimento' && form.metaId) {
      data.metaId = form.metaId;
    }

    if (form.tipo === 'investimento' && form.classeInvestimento) {
      data.classeInvestimento = form.classeInvestimento;
    }

    // Substituir lançamento similar existente
    if (dupChoice === 'overwrite' && overwriteTarget?.id) {
      data._overwriteId = overwriteTarget.id;
    }

    if (ehOcorrencia && dataOcorrencia && dataOcorrencia !== occDate) data._novaData = dataOcorrencia;

    onSave(data);
  };

  // Aviso de orçamento: considera o gasto no mês em que ele SAI DA CONTA (fatura no vencimento/pagamento, cada parcela
  // na fatura em que cai), igual à Home.
  const budgetWarnings = useMemo(() => {
    if (!config || form.tipo === 'entrada') return [];

    const income = Number(config.rendaMensal) || 0;
    if (income <= 0) return [];

    const dataRef = form.dataInicio || todayStr();
    const refMonth = dataRef.slice(0, 7);
    const monthRange = (m) => {
      const [y, mo] = m.split('-').map(Number);
      return [`${m}-01`, `${m}-${String(new Date(y, mo, 0).getDate()).padStart(2, '0')}`];
    };
    const NOMES_MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    const mesLabel = (m) => `${NOMES_MES[Number(m.slice(5, 7)) - 1]}/${m.slice(2, 4)}`;

    const limits = {};
    Object.entries(config.budgetPcts || {}).forEach(([catId, pct]) => {
      limits[catId] = (income * (Number(pct) || 0)) / 100;
    });

    // O que este lançamento adiciona, por mês e categoria
    const adicionado = {};
    const add = (mes, cat, v) => {
      if (!adicionado[mes]) adicionado[mes] = {};
      adicionado[mes][cat] = (adicionado[mes][cat] || 0) + v;
    };

    if (form.tipo === 'cartao') {
      const rascunho = {
        id: '__rascunho__', tipo: 'cartao', frequencia: 'unico', cartaoId: form.cartaoId || '',
        dataInicio: dataRef,
        itens: itens.map(item => {
          const pAtual = parseInt(item.parcelaAtual) || 0;
          const pTotal = parseInt(item.totalParcelas) || 0;
          const parcelado = !!item.isParcelado || (pAtual >= 1 && pTotal >= 2);
          return {
            descricao: item.descricao,
            valor: parseBRLInput(item.valor) || 0,
            categoria: item.categoria,
            dataCompra: item.dataCompra,
            ...(parcelado ? { isParcelado: true, parcelaAtual: pAtual || 1, totalParcelas: pTotal || 1 } : {}),
          };
        }),
      };
      const de  = monthRange(addMonths(`${refMonth}-01`, -3).slice(0, 7))[0];
      const ate = monthRange(addMonths(`${refMonth}-01`, 3).slice(0, 7))[1];
      // o gasto vale no mês em que a fatura SAI da conta (vencimento/pagamento), inclusive as parcelas seguintes
      expandGastos([rascunho], de, ate)
        .filter(e => e.categoria)
        .forEach(e => add(e.date.slice(0, 7), e.categoria, e.valor));
    } else {
      const cat = form.categoria || (form.tipo === 'investimento' ? 'liberdade' : null);
      if (cat) add(refMonth, cat, parseBRLInput(form.valor) || 0);
    }

    const meses = Object.keys(adicionado).sort();
    if (meses.length === 0) return [];

    const outros = transactions.filter(tx => !(initial && tx.id === initial.id));
    const warnings = [];
    meses.forEach(mes => {
      const [de, ate] = monthRange(mes);
      const noBanco = {};
      expandGastos(outros, de, ate).forEach(e => {
        if (e.categoria) noBanco[e.categoria] = (noBanco[e.categoria] || 0) + e.valor;
      });

      Object.entries(adicionado[mes]).forEach(([catId, valToAdd]) => {
        const limit = limits[catId] || 0;
        if (limit <= 0) return;

        const currentSpent = noBanco[catId] || 0;
        const projected = currentSpent + valToAdd;

        if (projected > limit) {
          const catConfig = PERCENTUAL_CATEGORIES[catId];
          warnings.push({
            mes,
            mesLabel: mesLabel(mes),
            catId,
            label: catConfig?.label || catId,
            icon: catConfig?.icon || '⚠️',
            color: catConfig?.color || 'var(--saida)',
            limit,
            currentSpent,
            projected,
            excess: projected - limit,
          });
        }
      });
    });

    return warnings;
  }, [config, form.tipo, form.valor, form.dataInicio, form.categoria, form.cartaoId, itens, transactions, initial]);

  // Seletor de tipo (compartilhado com o formulário de resgate)
  const seletorTipo = (
    <div>
      <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Tipo</label>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {TIPOS.map(t => (
          <button key={t.id} type="button" onClick={() => setTipo(t.id)} style={{
            padding: '6px 12px', borderRadius: 20, fontSize: 13, fontWeight: 500,
            border: `1px solid ${form.tipo === t.id ? t.color : 'var(--border)'}`,
            background: form.tipo === t.id ? t.bg : 'transparent',
            color: form.tipo === t.id ? t.color : 'var(--text-secondary)',
            transition: 'all 0.15s',
          }}>
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );

  // Resgate tem formulário próprio (sem categoria, tag nem frequência)
  if (form.tipo === 'resgate') {
    return (
      <ResgateFields
        seletorTipo={seletorTipo}
        initial={initial}
        transactions={transactions}
        goals={goals}
        config={config}
        valorInicial={form.valor}
        dataInicial={form.dataInicio}
        onSave={onSave}
        onCancel={onCancel}
        cor={tipoConfig.color}
        corFundo={tipoConfig.bg}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

      {seletorTipo}

      {/* Descrição */}
      <div>
        <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>
          {form.tipo === 'cartao' ? 'Nome da fatura' : 'Descrição'}
          <span style={{ color: 'var(--text-muted)', marginLeft: 4 }}>(opcional)</span>
        </label>
        <input
          type="text" list="tx-desc-history" placeholder={tipoConfig.label}
          value={form.descricao}
          onChange={e => {
            const val = e.target.value;
            set('descricao', val);
            // Reset escolha de duplicata ao alterar descrição
            if (dupChoice !== null) { setDupChoice(null); setOverwriteTarget(null); }
            
            // Autocompletar Inteligente
            if (!form.categoria && val.trim().length >= 3) {
              const desc = val.trim().toLowerCase();
              const match = sortedHistory.find(
                tx => tx.descricao?.trim().toLowerCase() === desc && tx.categoria && TIPOS_COM_CATEGORIA.includes(tx.tipo)
              );
              if (match) {
                setForm(f => ({ ...f, categoria: match.categoria }));
              }
            }

            // Tag automática: descrição idêntica a uma já classificada
            if (!form.tag && val.trim().length >= 3) {
              const tagMatch = tagByDesc.get(normTag(val));
              if (tagMatch) setForm(f => ({ ...f, tag: tagMatch }));
            }
          }}
          maxLength={60} autoComplete="off"
        />
        {pastDescriptions.length > 0 && (
          <datalist id="tx-desc-history">
            {pastDescriptions.map(desc => <option key={desc} value={desc} />)}
          </datalist>
        )}

        {/* ── Banner de duplicata ────────────────────────────────────────── */}
        {dupMatch && dupChoice === null && (
          <div style={{
            marginTop: 8, padding: '10px 12px', borderRadius: 10,
            background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.35)',
          }}>
            <p style={{ margin: '0 0 4px', fontSize: 12, fontWeight: 600, color: '#d97706' }}>
              ⚠️ Lançamento similar já existe
            </p>
            <p style={{ margin: '0 0 10px', fontSize: 12, color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>"{dupMatch.descricao}"</strong>
              {' — '}{dupMatch.dataInicio?.split('-').reverse().join('/') || 'mesma data'}{' — '}{formatBRL(dupMatch.valor)}
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button"
                onClick={() => { setDupChoice('overwrite'); setOverwriteTarget(dupMatch); }}
                style={{
                  flex: 1, padding: '8px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                  background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                  color: 'var(--saida)', cursor: 'pointer',
                }}>
                Substituir existente
              </button>
              <button type="button"
                onClick={() => setDupChoice('keep')}
                style={{
                  flex: 1, padding: '8px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                  background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)',
                  color: 'var(--primary)', cursor: 'pointer',
                }}>
                Manter ambos
              </button>
            </div>
          </div>
        )}

        {/* Confirmação: substituir escolhido */}
        {dupChoice === 'overwrite' && overwriteTarget && (
          <div style={{
            marginTop: 8, display: 'flex', alignItems: 'center', gap: 8,
            padding: '8px 12px', borderRadius: 10,
            background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
          }}>
            <span style={{ fontSize: 13 }}>⚠️</span>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--saida)', flex: 1 }}>
              Irá substituir: <strong>"{overwriteTarget.descricao}"</strong>
            </p>
            <button type="button"
              onClick={() => { setDupChoice(null); setOverwriteTarget(null); }}
              style={{ fontSize: 11, color: 'var(--text-muted)', background: 'none', padding: '2px 6px', border: '1px solid var(--border)', borderRadius: 6, cursor: 'pointer' }}>
              Cancelar
            </button>
          </div>
        )}
        {/* ── fim Banner ────────────────────────────────────────────────── */}

        {suggestedCat && PERCENTUAL_CATEGORIES[suggestedCat] && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8, marginTop: 6,
            padding: '8px 12px', borderRadius: 10,
            background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)',
          }}>
            <History size={13} color="var(--primary)" />
            <span style={{ flex: 1, fontSize: 12, color: 'var(--text-secondary)' }}>
              Usado antes como{' '}
              <strong style={{ color: 'var(--text-primary)' }}>
                {PERCENTUAL_CATEGORIES[suggestedCat].icon} {PERCENTUAL_CATEGORIES[suggestedCat].label}
              </strong>
            </span>
            <button type="button" onClick={() => set('categoria', suggestedCat)} style={{
              fontSize: 12, fontWeight: 700, color: 'var(--primary)', background: 'none',
              padding: '2px 6px', border: '1px solid rgba(99,102,241,0.4)', borderRadius: 6,
            }}>Usar</button>
          </div>
        )}
      </div>

      {/* Valor principal */}
      <div>
        <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>
          {form.tipo === 'cartao'
            ? 'Valor Total da Fatura (R$)'
            : form.tipo === 'diario'
              ? 'Estimativa mensal (R$)'
              : 'Valor (R$)'}
        </label>
        <input
          type="text" inputMode="decimal" placeholder="0,00"
          value={form.valor} onChange={e => set('valor', formatBRLInput(e.target.value))}
          onBlur={e => set('valor', normalizeBRLInput(e.target.value))}
          required style={{ fontSize: 22, fontWeight: 600, color: tipoConfig.color, letterSpacing: 0.5 }}
        />
        {/* Hint em tempo real para o diário */}
        {form.tipo === 'diario' && parseBRLInput(form.valor) > 0 && (
          <p style={{ margin: '6px 0 0', fontSize: 12, color: 'var(--diario, #f59e0b)', textAlign: 'center' }}>
            = {formatBRL(parseBRLInput(form.valor) / 30)} <span style={{ color: 'var(--text-muted)' }}>por dia</span>
          </p>
        )}
      </div>

      {/* Data desta ocorrência (só ao editar uma ocorrência de lançamento recorrente) */}
      {ehOcorrencia && (
        <div style={{ padding: 12, borderRadius: 12, border: '1px solid var(--primary)', background: 'rgba(99,102,241,0.08)' }}>
          <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6, display: 'block' }}>
            Data desta ocorrência ({occDate.split('-').reverse().join('/')})
          </label>
          <input type="date" value={dataOcorrencia} onChange={e => setDataOcorrencia(e.target.value)} style={{ colorScheme: 'dark' }} />
          <p style={{ margin: '6px 0 0', fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>
            Muda o dia só desta ocorrência ("apenas nesta") ou o dia fixo dela em diante ("nesta e nas futuras"). Dia 29 a 31 vai para o último dia dos meses mais curtos.
          </p>
        </div>
      )}

      {/* Data de início */}
      <div>
        <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>
          {form.tipo === 'diario' ? 'A partir de' : form.frequencia === 'unico' ? 'Data' : ehOcorrencia ? 'Início da série (vale só para "em todas as ocorrências")' : 'Data de início'}
        </label>
        <input type="date" value={form.dataInicio}
          onChange={e => {
            set('dataInicio', e.target.value);
            // Recalcula dataFim se for parcelado com total já preenchido
            if (form.frequencia === 'parcelado' && parseInt(form.totalParcelas) > 0) {
              const pAtual = parseInt(form.parcelaAtual) || 1;
              const total  = parseInt(form.totalParcelas);
              set('dataFim', addMonths(e.target.value, total - pAtual));
            }
          }}
          required style={{ colorScheme: 'dark' }} />
      </div>

      {/* Campo dataFim exclusivo para o tipo diário */}
      {form.tipo === 'diario' && (() => {
        // Calcula a data fim quando no modo "qtde" — diário usa dias
        const qtdeNum = parseInt(dataFimQtde) || 0;
        const calcFimDiario = dataFimMode === 'qtde' && qtdeNum > 0 && form.dataInicio
          ? addDays(form.dataInicio, qtdeNum - 1)
          : null;
        const fmtData = (d) => {
          if (!d) return '';
          const [y, m, day] = d.split('-');
          const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
          return `${Number(day)} de ${MESES[Number(m)-1]} de ${y}`;
        };
        return (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <label style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Vigente até <span style={{ color: 'var(--text-muted)' }}>(vazio = sem fim)</span>
              </label>
              {/* Toggle Data / Qtde */}
              <div style={{ display: 'flex', background: 'var(--bg-surface)', borderRadius: 8, padding: 2, gap: 2 }}>
                {['data','qtde'].map(mode => (
                  <button key={mode} type="button"
                    onClick={() => { setDataFimMode(mode); if (mode === 'data') setDataFimQtde(''); }}
                    style={{
                      fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 6, border: 'none', cursor: 'pointer',
                      background: dataFimMode === mode ? 'var(--primary)' : 'transparent',
                      color: dataFimMode === mode ? '#fff' : 'var(--text-muted)',
                    }}>
                    {mode === 'data' ? '📅 Data' : '🔢 Qtde'}
                  </button>
                ))}
              </div>
            </div>
            {dataFimMode === 'data' ? (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input type="date" value={form.dataFim} min={form.dataInicio}
                  onChange={e => set('dataFim', e.target.value)}
                  style={{ colorScheme: 'dark', flex: 1 }} />
                {form.dataFim && (
                  <button type="button" onClick={() => set('dataFim', '')}
                    style={{ padding: '8px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                      background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
                      color: 'var(--saida)', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                    ✕ Sem fim
                  </button>
                )}
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input type="number" min="1" max="3650" placeholder="Ex: 30"
                    value={dataFimQtde}
                    onChange={e => {
                      setDataFimQtde(e.target.value);
                      const n = parseInt(e.target.value) || 0;
                      if (n > 0 && form.dataInicio) set('dataFim', addDays(form.dataInicio, n - 1));
                      else set('dataFim', '');
                    }}
                    style={{ flex: 1 }} />
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>dias</span>
                </div>
                {calcFimDiario && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6,
                    padding: '7px 10px', borderRadius: 8,
                    background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
                    <span style={{ fontSize: 13 }}>📅</span>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      Vigente até <strong style={{ color: 'var(--diario, #f59e0b)' }}>{fmtData(calcFimDiario)}</strong>
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })()}

      {form.tipo === 'diario' && (
        <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10, padding: '10px 12px', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          💡 O valor é dividido por 30 e aparece como previsão diária na projeção.
          Cada dia à meia-noite o contador reinicia — os gastos reais do dia são registrados separadamente como <strong style={{ color: 'var(--text-primary)' }}>Saídas</strong>.
        </div>
      )}

      {/* Frequência */}
      {form.tipo !== 'diario' && (
        <div>
          <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>Frequência</label>
          <select value={form.frequencia} onChange={e => set('frequencia', e.target.value)}>
            {FREQS.map(f => <option key={f.id} value={f.id}>{f.label}</option>)}
          </select>
        </div>
      )}

      {form.tipo !== 'diario' && form.frequencia === 'parcelado' && (() => {
        // Calcula data da última parcela em tempo real
        const parcAtual  = parseInt(form.parcelaAtual) || 1;
        const total      = parseInt(form.totalParcelas) || 0;
        const dataInicio = form.dataInicio || todayStr();
        const mesesRestantes = total > 0 ? total - parcAtual : 0;
        const dataFimCalc = total > 0 ? addMonths(dataInicio, mesesRestantes) : null;

        const fmtMesAno = (d) => {
          if (!d) return '';
          const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
          const [y, m] = d.split('-').map(Number);
          return `${MESES[m - 1]}/${y}`;
        };

        return (
          <div>
            <div style={{ display: 'flex', gap: 10 }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>Parcela atual</label>
                <input type="number" min="1" max="120" placeholder="Ex: 1" value={form.parcelaAtual}
                  onChange={e => set('parcelaAtual', e.target.value)} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>Total de parcelas</label>
                <input type="number" min="2" max="120" placeholder="Ex: 12" value={form.totalParcelas}
                  onChange={e => {
                    set('totalParcelas', e.target.value);
                    // Auto-preenche dataFim com a data da última parcela
                    const n = parseInt(e.target.value) || 0;
                    if (n > 0 && form.dataInicio) {
                      const pAtual = parseInt(form.parcelaAtual) || 1;
                      set('dataFim', addMonths(form.dataInicio, n - pAtual));
                    }
                  }} required />
              </div>
            </div>
            {/* Data final calculada */}
            {dataFimCalc && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 6, marginTop: 6,
                padding: '7px 10px', borderRadius: 8,
                background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)',
              }}>
                <span style={{ fontSize: 14 }}>📅</span>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  Última parcela em{' '}
                  <strong style={{ color: 'var(--primary)' }}>{fmtMesAno(dataFimCalc)}</strong>
                  {total > 0 && (
                    <span style={{ color: 'var(--text-muted)', marginLeft: 4 }}>
                      · parcela {parcAtual} de {total}
                    </span>
                  )}
                </span>
              </div>
            )}
          </div>
        );
      })()}

      {form.tipo !== 'diario' && ['diario', 'semanal', 'mensal'].includes(form.frequencia) && (() => {
        // Calcula a data fim de acordo com a frequência e quantidade
        const qtdeNum = parseInt(dataFimQtde) || 0;
        const calcFimFreq = dataFimMode === 'qtde' && qtdeNum > 0 && form.dataInicio
          ? form.frequencia === 'mensal'  ? addMonths(form.dataInicio, qtdeNum - 1)
          : form.frequencia === 'semanal' ? addWeeks(form.dataInicio, qtdeNum - 1)
          : addDays(form.dataInicio, qtdeNum - 1)
          : null;
        const freqLabel = form.frequencia === 'mensal' ? 'meses'
          : form.frequencia === 'semanal' ? 'semanas' : 'dias';
        const fmtMesAno = (d) => {
          if (!d) return '';
          const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
          const [y, m, day] = d.split('-').map(Number);
          return form.frequencia === 'mensal'
            ? `${MESES[m-1]}/${y}`
            : `${String(day).padStart(2,'0')}/${String(m).padStart(2,'0')}/${y}`;
        };
        return (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <label style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Até quando <span style={{ color: 'var(--text-muted)' }}>(vazio = sem fim)</span>
              </label>
              {/* Toggle Data / Qtde */}
              <div style={{ display: 'flex', background: 'var(--bg-surface)', borderRadius: 8, padding: 2, gap: 2 }}>
                {['data','qtde'].map(mode => (
                  <button key={mode} type="button"
                    onClick={() => { setDataFimMode(mode); if (mode === 'data') setDataFimQtde(''); }}
                    style={{
                      fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 6, border: 'none', cursor: 'pointer',
                      background: dataFimMode === mode ? 'var(--primary)' : 'transparent',
                      color: dataFimMode === mode ? '#fff' : 'var(--text-muted)',
                    }}>
                    {mode === 'data' ? '📅 Data' : '🔢 Qtde'}
                  </button>
                ))}
              </div>
            </div>
            {dataFimMode === 'data' ? (
              <input type="date" value={form.dataFim} onChange={e => set('dataFim', e.target.value)} style={{ colorScheme: 'dark' }} />
            ) : (
              <div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input type="number" min="1" max="600" placeholder="Ex: 12"
                    value={dataFimQtde}
                    onChange={e => {
                      setDataFimQtde(e.target.value);
                      const n = parseInt(e.target.value) || 0;
                      if (n > 0 && form.dataInicio) {
                        const fim = form.frequencia === 'mensal'  ? addMonths(form.dataInicio, n - 1)
                                  : form.frequencia === 'semanal' ? addWeeks(form.dataInicio, n - 1)
                                  : addDays(form.dataInicio, n - 1);
                        set('dataFim', fim);
                      } else set('dataFim', '');
                    }}
                    style={{ flex: 1 }} />
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{freqLabel}</span>
                </div>
                {calcFimFreq && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6,
                    padding: '7px 10px', borderRadius: 8,
                    background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}>
                    <span style={{ fontSize: 14 }}>📅</span>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      Última ocorrência em <strong style={{ color: 'var(--primary)' }}>{fmtMesAno(calcFimFreq)}</strong>
                      <span style={{ color: 'var(--text-muted)', marginLeft: 4 }}>· {qtdeNum}× no total</span>
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })()}

      {/* Cartão selector + painel de limite */}
      {form.tipo === 'cartao' && cards?.length > 0 && (() => {
        const selectedCard = cards.find(c => c.id === form.cartaoId) || null;
        // Exclui o lançamento sendo editado para não contar duas vezes
        const txsParaCalculo = transactions.filter(t => t.id !== initial?.id);
        const { faturaAtual, comprometidoFuturo, limiteDisponivel } = selectedCard
          ? calcFaturaCard(selectedCard, txsParaCalculo, todayStr())
          : { faturaAtual: 0, comprometidoFuturo: 0, limiteDisponivel: 0, proximoVenc: null };
        const limiteTotal = selectedCard?.limite || 0;
        const pctUsado = limiteTotal > 0 ? (faturaAtual + comprometidoFuturo) / limiteTotal : 0;
        const corDisponivel = pctUsado < 0.5 ? 'var(--entrada)' : pctUsado < 0.8 ? '#f59e0b' : 'var(--saida)';

        const handleCartaoChange = (cardId) => {
          set('cartaoId', cardId);
          if (initial?.id) return; // edição: não sobrescreve a data existente
          const card = cards.find(c => c.id === cardId);
          if (!card?.diaVencimento) return;
          const today = todayStr();
          const [y, m, d] = today.split('-').map(Number);
          const diaFech = Number(card.diaFechamento) || Number(card.diaVencimento);
          const diaVenc = Number(card.diaVencimento);
          let mes = m, ano = y;
          if (d > diaFech) { mes += 1; if (mes > 12) { mes = 1; ano += 1; } }
          if (diaVenc < diaFech) { mes += 1; if (mes > 12) { mes = 1; ano += 1; } }
          const lastDay = new Date(ano, mes, 0).getDate();
          const dia = Math.min(diaVenc, lastDay);
          set('dataInicio', `${ano}-${String(mes).padStart(2,'0')}-${String(dia).padStart(2,'0')}`);
        };

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>Cartão</label>
              <select value={form.cartaoId} onChange={e => handleCartaoChange(e.target.value)}>
                <option value="">Selecione um cartão</option>
                {cards.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
              {selectedCard && !initial?.id && (
                <p style={{ margin: '4px 0 0', fontSize: 11, color: 'var(--text-muted)' }}>
                  Data preenchida com o próximo vencimento (dia {selectedCard.diaVencimento})
                </p>
              )}
            </div>

            {selectedCard && limiteTotal > 0 && (
              <div style={{
                background: 'var(--bg-surface)', border: '1px solid var(--border)',
                borderRadius: 10, padding: '10px 12px',
                display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Fatura atual</span>
                  <span style={{ fontWeight: 600, color: 'var(--saida)' }}>{formatBRL(faturaAtual)}</span>
                </div>
                {comprometidoFuturo > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Futuros/parcelas</span>
                    <span style={{ color: 'var(--text-muted)' }}>{formatBRL(comprometidoFuturo)}</span>
                  </div>
                )}
                <div style={{ height: 4, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.min(pctUsado * 100, 100)}%`, background: corDisponivel, transition: 'width 0.3s' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Disponível</span>
                  <span style={{ color: corDisponivel }}>{formatBRL(limiteDisponivel)}</span>
                </div>
                <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)' }}>
                  Fecha dia {selectedCard.diaFechamento} · Vence dia {selectedCard.diaVencimento}
                </p>
              </div>
            )}
          </div>
        );
      })()}

      {/* Carteira selector */}
      {form.tipo !== 'cartao' && wallets?.length > 0 && (
        <div>
          <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>
            Conta/Carteira <span style={{ color: 'var(--text-muted)' }}>(opcional)</span>
          </label>
          <select value={form.carteiraId} onChange={e => set('carteiraId', e.target.value)}>
            <option value="">Saldo Global (Não vincular)</option>
            {wallets.map(w => <option key={w.id} value={w.id}>{w.nome}</option>)}
          </select>
        </div>
      )}

      {/* Classe do investimento (Apenas Investimento) */}
      {form.tipo === 'investimento' && (
        <div>
          <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>
            Classe do investimento <span style={{ color: 'var(--text-muted)' }}>(opcional)</span>
          </label>
          <select value={form.classeInvestimento} onChange={e => set('classeInvestimento', e.target.value)}>
            <option value="">Não classificar</option>
            {CLASSES_INVESTIMENTO.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
      )}

      {/* Metas selector (Apenas Investimento) */}
      {form.tipo === 'investimento' && goals?.length > 0 && (
        <div>
          <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>
            Destinar a uma Meta (Caixinha) <span style={{ color: 'var(--text-muted)' }}>(opcional)</span>
          </label>
          <select value={form.metaId} onChange={e => set('metaId', e.target.value)}>
            <option value="">Não vincular a meta</option>
            {goals.map(g => <option key={g.id} value={g.id}>{g.nome}</option>)}
          </select>
        </div>
      )}

      {/* ── Itens da fatura (somente cartão) ─────────────────────────────────── */}
      {form.tipo === 'cartao' && (
        <div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <label style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
                Itens da fatura
              </label>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--cartao)' }}>
                {formatBRL(totalItens)} / {formatBRL(parseBRLInput(form.valor))}
              </span>
            </div>
            {/* Barra de progresso visual */}
            {(() => {
              const faturaValor = parseBRLInput(form.valor);
              const excedeu = totalItens > faturaValor;
              return (
                <>
                  <div style={{ height: 6, background: 'var(--bg-surface)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${Math.min((totalItens / (faturaValor || 1)) * 100, 100)}%`,
                      background: excedeu ? 'var(--saida)' : 'var(--cartao)',
                      transition: 'width 0.3s',
                    }} />
                  </div>
                  {faturaValor > 0 && (
                    <p style={{ margin: 0, fontSize: 11, textAlign: 'right', color: excedeu ? 'var(--saida)' : 'var(--text-muted)' }}>
                      {excedeu
                        ? `Excedeu ${formatBRL(totalItens - faturaValor)}`
                        : `Falta ${formatBRL(faturaValor - totalItens)}`}
                    </p>
                  )}
                </>
              );
            })()}
          </div>

          {/* Lista de itens adicionados */}
          {itens.map((item, idx) => {
            const cat = item.categoria ? PERCENTUAL_CATEGORIES[item.categoria] : null;
            return (
              <div key={idx} style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: 'var(--bg-surface)', border: '1px solid var(--border)',
                borderRadius: 10, padding: '8px 10px', marginBottom: 6,
              }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.dataCompra && <span style={{ color: 'var(--text-muted)', fontSize: 11, marginRight: 4 }}>{item.dataCompra.slice(8, 10)}/{item.dataCompra.slice(5, 7)} ·</span>}
                    {item.descricao || 'Sem descrição'}
                    {(item.isParcelado || (item.parcelaAtual && item.totalParcelas)) && <span style={{ color: 'var(--text-muted)', fontSize: 11, marginLeft: 4 }}>· {item.parcelaAtual}/{item.totalParcelas}x</span>}
                  </p>
                  {(cat || tagMap[item.tag]) && (
                    <p style={{ margin: 0, fontSize: 11, color: cat?.color }}>
                      {cat && <>{cat.icon} {cat.label}</>}
                      {tagMap[item.tag] && (
                        <span style={{ color: tagMap[item.tag].cor, fontWeight: 600, marginLeft: cat ? 6 : 0 }}>
                          # {tagMap[item.tag].label}
                        </span>
                      )}
                    </p>
                  )}
                </div>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--cartao)', flexShrink: 0 }}>
                  {formatBRL(parseBRLInput(item.valor))}
                </span>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <button type="button" onClick={() => editItem(idx)}
                    style={{ background: 'none', color: 'var(--text-muted)', display: 'flex', padding: 2 }}>
                    <Pencil size={14} />
                  </button>
                  <button type="button" onClick={() => removeItem(idx)}
                    style={{ background: 'none', color: 'var(--saida)', display: 'flex', padding: 2 }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}

          {/* Formulário de novo item */}
          <div ref={editFormRef} style={{
            background: 'var(--bg-card)', border: '1px dashed var(--border)',
            borderRadius: 12, padding: '10px 12px',
          }}>
            <p style={{ margin: '0 0 8px', fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              {editItemIdx !== null ? 'Editar item' : 'Adicionar item'}
            </p>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <input
                type="date"
                value={novoItem.dataCompra}
                onChange={e => setNovoItem(i => ({ ...i, dataCompra: e.target.value }))}
                style={{ flex: 1, colorScheme: 'dark' }}
                required
              />
              <input
                type="text" list="tx-item-desc-history" placeholder="Descrição"
                value={novoItem.descricao}
                onChange={e => {
                  const val = e.target.value;
                  setNovoItem(i => {
                    const next = { ...i, descricao: val };
                    // Autocompletar Inteligente para itens
                    if (!next.categoria && val.trim().length >= 3) {
                      const desc = val.trim().toLowerCase();
                      for (const tx of sortedHistory) {
                        if (tx.itens?.length) {
                          const match = tx.itens.find(it => it.descricao?.trim().toLowerCase() === desc && it.categoria);
                          if (match) {
                            next.categoria = match.categoria;
                            break;
                          }
                        }
                      }
                    }
                    if (!next.tag && val.trim().length >= 3) {
                      const tagMatch = tagByDesc.get(normTag(val));
                      if (tagMatch) next.tag = tagMatch;
                    }
                    return next;
                  });
                }}
                maxLength={60} autoComplete="off" style={{ flex: 2 }}
              />
            </div>
            {pastItemDescriptions.length > 0 && (
              <datalist id="tx-item-desc-history">
                {pastItemDescriptions.map(desc => <option key={desc} value={desc} />)}
              </datalist>
            )}

            {/* Sugestão de categoria para o item */}
            {novoItemSuggestedCat && PERCENTUAL_CATEGORIES[novoItemSuggestedCat] && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8,
                padding: '6px 10px', borderRadius: 8,
                background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)',
              }}>
                <History size={11} color="var(--primary)" />
                <span style={{ flex: 1, fontSize: 11, color: 'var(--text-secondary)' }}>
                  Antes: <strong style={{ color: 'var(--text-primary)' }}>
                    {PERCENTUAL_CATEGORIES[novoItemSuggestedCat].icon} {PERCENTUAL_CATEGORIES[novoItemSuggestedCat].label}
                  </strong>
                </span>
                <button type="button"
                  onClick={() => setNovoItem(i => ({ ...i, categoria: novoItemSuggestedCat }))}
                  style={{ fontSize: 11, fontWeight: 700, color: 'var(--primary)', background: 'none', padding: '1px 5px', border: '1px solid rgba(99,102,241,0.4)', borderRadius: 5 }}>
                  Usar
                </button>
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <input
                type="text" inputMode="decimal" placeholder="0,00"
                value={novoItem.valor}
                onChange={e => setNovoItem(i => ({ ...i, valor: formatBRLInput(e.target.value) }))}
                onBlur={e => setNovoItem(i => ({ ...i, valor: normalizeBRLInput(e.target.value) }))}
                style={{ flex: 1, fontSize: 16, fontWeight: 600, color: 'var(--cartao)' }}
              />
              <select
                value={novoItem.categoria}
                onChange={e => setNovoItem(i => ({ ...i, categoria: e.target.value }))}
                style={{ flex: 1 }}
              >
                <option value="">Categoria</option>
                {CATEGORY_OPTIONS.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.icon} {cat.label}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: 8 }}>
              <p style={{ margin: '0 0 4px', fontSize: 11, color: 'var(--text-muted)' }}>
                Tag <span style={{ opacity: 0.7 }}>(opcional)</span>
              </p>
              <TagPicker
                compact
                tags={tagsList}
                value={tagIds.has(novoItem.tag) ? novoItem.tag : ''}
                onChange={id => setNovoItem(i => ({ ...i, tag: id }))}
                onCreate={createTag}
              />
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              {[
                { key: 'isParcelado', label: 'É parcelado?', color: 'var(--cartao)' },
                { key: 'conferido',   label: 'Conferido',    color: '#10b981' },
              ].map(({ key, label, color }) => {
                const checked = !!novoItem[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setNovoItem(i => ({ ...i, [key]: !i[key] }))}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      padding: '6px 12px', borderRadius: 20, cursor: 'pointer',
                      fontSize: 12, fontWeight: 600,
                      border: `1.5px solid ${checked ? color : 'var(--border)'}`,
                      background: checked ? `${color}22` : 'transparent',
                      color: checked ? color : 'var(--text-muted)',
                      transition: 'all 0.15s',
                    }}
                  >
                    <span style={{
                      width: 16, height: 16, borderRadius: 4, flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: checked ? color : 'var(--bg-surface)',
                      border: `1.5px solid ${checked ? color : 'var(--border)'}`,
                      fontSize: 11, color: '#fff', fontWeight: 900,
                    }}>
                      {checked ? '✓' : ''}
                    </span>
                    {label}
                  </button>
                );
              })}
            </div>
            {novoItem.isParcelado && (
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <input type="number" min="1" placeholder="Parcela atual (ex: 1)" value={novoItem.parcelaAtual} onChange={e => setNovoItem(i => ({ ...i, parcelaAtual: e.target.value }))} style={{ flex: 1, fontSize: 13 }} />
                <input type="number" min="2" placeholder="Total (ex: 12)" value={novoItem.totalParcelas} onChange={e => setNovoItem(i => ({ ...i, totalParcelas: e.target.value }))} style={{ flex: 1, fontSize: 13 }} />
              </div>
            )}

            <div style={{ display: 'flex', gap: 8 }}>
              {editItemIdx !== null && (
                <button type="button" onClick={() => { setNovoItem({ ...EMPTY_ITEM }); setEditItemIdx(null); }} style={{
                  flex: 1, padding: '10px', borderRadius: 10, fontSize: 13, fontWeight: 500,
                  background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)'
                }}>Cancelar</button>
              )}
              <button type="button" onClick={addItem} disabled={!novoItem.valor} style={{
                flex: editItemIdx !== null ? 1 : undefined,
                width: editItemIdx !== null ? undefined : '100%',
                padding: '10px', borderRadius: 10, fontSize: 13, fontWeight: 600,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                background: novoItem.valor ? 'rgba(59,130,246,0.12)' : 'transparent',
                color: novoItem.valor ? 'var(--cartao)' : 'var(--text-muted)',
                border: `1px solid ${novoItem.valor ? 'rgba(59,130,246,0.3)' : 'var(--border)'}`,
              }}>
                {editItemIdx !== null ? 'Salvar item' : <><Plus size={14} /> Adicionar item</>}
              </button>
            </div>
          </div>

          {/* Separador visual */}
          {itens.length === 0 && (
            <p style={{ margin: '6px 0 0', fontSize: 11, color: 'var(--text-muted)', textAlign: 'center' }}>
              Sem itens — o valor acima será usado como total da fatura
            </p>
          )}
        </div>
      )}
      {/* ── fim Itens ──────────────────────────────────────────────────────────── */}

      {/* Categoria do Orçamento — oculta para cartão (feito por item) */}
      {form.tipo !== 'cartao' && (autocat ? (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
          background: selectedCat.bg, border: `1px solid ${selectedCat.color}44`, borderRadius: 10,
        }}>
          <span style={{ fontSize: 18 }}>{selectedCat.icon}</span>
          <div>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: selectedCat.color }}>
              {selectedCat.label} — automático
            </p>
            <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)' }}>
              Investimentos entram direto nesta categoria
            </p>
          </div>
        </div>
      ) : needsCat && (
        <div>
          <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>
            Categoria <span style={{ color: 'var(--saida)', fontSize: 11 }}>*obrigatória</span>
          </label>
          <select value={form.categoria} onChange={e => set('categoria', e.target.value)}>
            <option value="">Selecione uma categoria...</option>
            {CATEGORY_OPTIONS.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.icon} {cat.label} ({cat.defaultPct}%)</option>
            ))}
          </select>
          {form.categoria && PERCENTUAL_CATEGORIES[form.categoria] && (
            <p style={{ margin: '6px 0 0', fontSize: 11, color: 'var(--text-muted)', paddingLeft: 4 }}>
              {PERCENTUAL_CATEGORIES[form.categoria].desc}
            </p>
          )}
        </div>
      ))}

      {/* Tag — para despesas sem itens (cartão usa a tag de cada item) */}
      {form.tipo !== 'cartao' && needsCat && (
        <div>
          <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>
            Tag <span style={{ color: 'var(--text-muted)' }}>(opcional)</span>
          </label>
          <TagPicker
            tags={tagsList}
            value={tagIds.has(form.tag) ? form.tag : ''}
            onChange={id => set('tag', id)}
            onCreate={createTag}
          />
        </div>
      )}

      {budgetWarnings.map(warn => (
        <div key={`${warn.mes}-${warn.catId}`} style={{
          display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 12px',
          borderRadius: 10, background: 'rgba(245,158,11,0.08)',
          border: '1px solid rgba(245,158,11,0.25)', marginTop: 4
        }}>
          <span style={{ fontSize: 16, marginTop: 1 }}>{warn.icon}</span>
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#f59e0b' }}>
              Limite de {warn.label} excedido!
            </p>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              Este lançamento fará a categoria somar <strong>{formatBRL(warn.projected)}</strong> em {warn.mesLabel}, ultrapassando o limite teto de <strong>{formatBRL(warn.limit)}</strong>.
            </p>
          </div>
        </div>
      ))}

      {erro && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 10, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)' }}>
          <AlertCircle size={15} color="var(--saida)" />
          <span style={{ fontSize: 13, color: 'var(--saida)', fontWeight: 500 }}>{erro}</span>
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
        <button type="button" onClick={onCancel} style={{
          flex: 1, padding: '14px', borderRadius: 12, fontSize: 15, fontWeight: 500,
          background: 'var(--bg-card)', color: 'var(--text-secondary)',
        }}>Cancelar</button>
        <button type="submit" style={{
          flex: 2, padding: '14px', borderRadius: 12, fontSize: 15, fontWeight: 600,
          background: tipoConfig.color, color: '#fff',
          boxShadow: `0 4px 16px ${tipoConfig.bg}`, cursor: 'pointer',
        }}>
          {initial ? 'Salvar alterações' : 'Adicionar'}
        </button>
      </div>
    </form>
  );
}
