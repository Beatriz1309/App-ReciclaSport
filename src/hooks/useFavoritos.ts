import { useCallback, useState } from 'react';
import {
  getFavoritosOffline,
  isPontoFavorito,
  toggleFavoritoOffline,
} from '@/services/favoritosStorage';
import { PontoColeta } from '@/types';

/**
 * Hook para gerenciar a lista de ecopontos favoritados offline.
 */
export function useFavoritos() {
  const [favoritos, setFavoritos] = useState<PontoColeta[]>([]);
  const [carregando, setCarregando] = useState(false);

  const carregarFavoritos = useCallback(async () => {
    setCarregando(true);
    try {
      const salvos = await getFavoritosOffline();
      setFavoritos(salvos);
      return salvos;
    } finally {
      setCarregando(false);
    }
  }, []);

  const alternarFavorito = useCallback(
    async (ponto: PontoColeta): Promise<boolean> => {
      const favoritado = await toggleFavoritoOffline(ponto);
      await carregarFavoritos();
      return favoritado;
    },
    [carregarFavoritos]
  );

  const verificarFavorito = useCallback(async (id: string): Promise<boolean> => {
    return isPontoFavorito(id);
  }, []);

  return {
    favoritos,
    carregando,
    carregarFavoritos,
    alternarFavorito,
    verificarFavorito,
  };
}
