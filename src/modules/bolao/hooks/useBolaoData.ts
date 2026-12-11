import { useCallback, useEffect, useState } from 'react';
import {
  buildDemoJogos,
  DEMO_SORTEIO_OFICIAL,
} from '../../../shared/domain/demoDataset';
import type { Jogo, SorteioOficial } from '../../../shared/domain/bolao.types';
import { isFirebaseConfigured } from '../../../shared/firebase/client';
import {
  fetchAllJogos,
  subscribeSorteioOficial,
} from '../services/bolaoReadService';

interface BolaoDataState {
  jogos: readonly Jogo[];
  sorteioOficial: SorteioOficial;
  loading: boolean;
  error: string | null;
  isDemoMode: boolean;
  recarregar: () => Promise<void>;
}

export function useBolaoData(): BolaoDataState {
  const [jogos, setJogos] = useState<readonly Jogo[]>(() =>
    isFirebaseConfigured ? [] : buildDemoJogos(),
  );
  const [sorteioOficial, setSorteioOficial] = useState<SorteioOficial>(
    DEMO_SORTEIO_OFICIAL,
  );
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);
  const [error, setError] = useState<string | null>(null);

  const recarregar = useCallback(async () => {
    if (!isFirebaseConfigured) {
      setJogos(buildDemoJogos());
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const loaded = await fetchAllJogos();
      setJogos(loaded);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao carregar jogos do bolão.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void recarregar();
  }, [recarregar]);

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined;

    const unsubscribe = subscribeSorteioOficial({
      onUpdate: (sorteio) => setSorteioOficial(sorteio),
      onError: (err) => setError(err.message),
    });

    return () => unsubscribe();
  }, []);

  return {
    jogos,
    sorteioOficial,
    loading,
    error,
    isDemoMode: !isFirebaseConfigured,
    recarregar,
  };
}
