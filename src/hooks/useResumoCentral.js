import { useEffect, useRef } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { montarResumoCentral } from '../utils/resumoCentral';
import { todayStr } from '../utils/formatters';

// Grava o resumo lido pelo Matoba Painel sempre que os dados mudam. Uma falha aqui nunca atrapalha o app.
export function useResumoCentral({ uid, transactions, wallets, config, carregando }) {
  const gravado = useRef('');

  useEffect(() => {
    // Lista vazia não é gravada: pode ser só um erro de leitura, e apagaria o último resumo bom.
    if (!uid || carregando || !transactions.length || import.meta.env.MODE === 'demo') return undefined;
    const espera = setTimeout(() => {
      try {
        const resumo = montarResumoCentral({ transactions, wallets, config, hoje: todayStr() });
        const texto = JSON.stringify(resumo);
        if (texto === gravado.current) return;
        setDoc(doc(db, 'painel', uid, 'apps', 'financas'), { ...resumo, atualizadoEm: new Date().toISOString() })
          .then(() => { gravado.current = texto; })
          .catch(e => console.warn('[resumoCentral]', e.code || e.message));
      } catch (e) {
        console.warn('[resumoCentral]', e.message);
      }
    }, 3000);
    return () => clearTimeout(espera);
  }, [uid, transactions, wallets, config, carregando]);
}
