import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '@/constants/api';
import { PontoColeta } from '@/types';

/**
 * Recupera os pontos de coleta favoritados salvos localmente no dispositivo.
 */
export async function getFavoritosOffline(): Promise<PontoColeta[]> {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEYS.FAVORITOS);
    if (!json) {
      return [];
    }

    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? (parsed as PontoColeta[]) : [];
  } catch (error) {
    console.error('Erro ao carregar favoritos offline:', error);
    return [];
  }
}

/**
 * Verifica se um ponto de coleta está salvo nos favoritos offline.
 */
export async function isPontoFavorito(id: string): Promise<boolean> {
  const lista = await getFavoritosOffline();
  return lista.some((item) => item.id === id);
}

/**
 * Alterna o estado de favorito de um ecoponto no armazenamento local.
 */
export async function toggleFavoritoOffline(ponto: PontoColeta): Promise<boolean> {
  try {
    const atuais = await getFavoritosOffline();
    const existe = atuais.some((item) => item.id === ponto.id);

    const atualizados = existe
      ? atuais.filter((item) => item.id !== ponto.id)
      : [...atuais, { ...ponto, favorito: true }];

    await AsyncStorage.setItem(STORAGE_KEYS.FAVORITOS, JSON.stringify(atualizados));
    return !existe;
  } catch (error) {
    console.error('Erro ao salvar favorito offline:', error);
    return false;
  }
}
