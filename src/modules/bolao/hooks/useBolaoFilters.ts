import { useState } from 'react';
import type { FiltrosBolao } from '../../../shared/domain/bolao.types';

const INITIAL_FILTERS: FiltrosBolao = {
  grupo: 0,
  cartao: 0,
  buscaJogo: '',
  apenasPremiados: false,
};

export function useBolaoFilters() {
  const [filtros, setFiltros] = useState<FiltrosBolao>(INITIAL_FILTERS);

  const setGrupo = (grupo: number) =>
    setFiltros((prev) => ({ ...prev, grupo }));

  const setCartao = (cartao: number) =>
    setFiltros((prev) => ({ ...prev, cartao }));

  const setBuscaJogo = (buscaJogo: string) =>
    setFiltros((prev) => ({ ...prev, buscaJogo }));

  const setApenasPremiados = (apenasPremiados: boolean) =>
    setFiltros((prev) => ({ ...prev, apenasPremiados }));

  const resetFiltros = () => setFiltros(INITIAL_FILTERS);

  const hasActiveFilters =
    filtros.grupo > 0 ||
    filtros.cartao > 0 ||
    filtros.buscaJogo.trim() !== '' ||
    filtros.apenasPremiados;

  return {
    filtros,
    setGrupo,
    setCartao,
    setBuscaJogo,
    setApenasPremiados,
    resetFiltros,
    hasActiveFilters,
  };
}
