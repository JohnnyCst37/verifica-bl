import { useMemo } from 'react';
import {
  BolaoHeader,
  CartoesGrid,
  FiltrosBar,
  ResumoPremios,
  SorteioPanel,
  useBolaoData,
  useBolaoFilters,
  useSimulationMode,
} from '../modules/bolao';
import { DEZENAS_POR_JOGO } from '../shared/domain/bolaoConstants';
import {
  avaliarBolao,
  filtrarEAgruparCartoes,
} from '../shared/domain/matchEngine';
import { StatusBanner } from '../shared/ui/StatusBanner';
import { ScrollToTopButton } from '../shared/ui/ScrollToTopButton';

export function ConferenciaPage() {
  const { jogos, sorteioOficial, loading, error, isDemoMode } = useBolaoData();
  const {
    modo,
    setModo,
    inputs,
    setInputs,
    simulacaoError,
    preenchidasCount,
    dezenasAtivas,
    gerarAleatorio,
    limparSimulacao,
  } = useSimulationMode(sorteioOficial.dezenas);

  const {
    filtros,
    setGrupo,
    setCartao,
    setBuscaJogo,
    setApenasPremiados,
    resetFiltros,
    hasActiveFilters,
  } = useBolaoFilters();

  const { jogosAvaliados, resumo } = useMemo(
    () => avaliarBolao(jogos, dezenasAtivas),
    [jogos, dezenasAtivas],
  );

  const cartoes = useMemo(
    () => filtrarEAgruparCartoes({ jogos: jogosAvaliados, filtros }),
    [jogosAvaliados, filtros],
  );

  const temDezenasAtivas = dezenasAtivas.length === DEZENAS_POR_JOGO;

  return (
    <div className="min-h-screen spatial-backdrop text-zinc-100 safe-bottom">
      <BolaoHeader
        isDemoMode={isDemoMode}
        totalJogosCarregados={jogos.length}
      />

      <main className="mx-auto max-w-6xl px-3 sm:px-4 pt-4 sm:pt-6 space-y-4 sm:space-y-5">
        {isDemoMode && (
          <StatusBanner tone="warning" title="Modo Demonstração Local ativo">
            Exibindo 420 jogos de exemplo em memória porque o Firebase ainda não foi
            configurado neste ambiente. Assim que adicionar o <code>.env.local</code>,
            os dados reais do Firestore serão carregados automaticamente.
          </StatusBanner>
        )}

        {error && <StatusBanner tone="error">{error}</StatusBanner>}

        <SorteioPanel
          sorteioOficial={sorteioOficial}
          modo={modo}
          onModoChange={setModo}
          simInputs={inputs}
          onSimInputsChange={setInputs}
          simulacaoError={simulacaoError}
          preenchidasCount={preenchidasCount}
          onGerarAleatorio={gerarAleatorio}
          onLimparSimulacao={limparSimulacao}
        />

        <ResumoPremios
          resumo={resumo}
          temDezenasAtivas={temDezenasAtivas}
          grupoSelecionado={filtros.grupo}
          onSelectGrupo={setGrupo}
        />

        <FiltrosBar
          filtros={filtros}
          onGrupoChange={setGrupo}
          onCartaoChange={setCartao}
          onBuscaJogoChange={setBuscaJogo}
          onApenasPremiadosChange={setApenasPremiados}
          onReset={resetFiltros}
          hasActiveFilters={hasActiveFilters}
        />

        <CartoesGrid
          cartoes={cartoes}
          temDezenasAtivas={temDezenasAtivas}
          loading={loading}
          onResetFiltros={resetFiltros}
        />
      </main>

      <ScrollToTopButton />
    </div>
  );
}
