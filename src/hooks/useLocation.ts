import { useCallback, useEffect, useState } from 'react';
import * as Location from 'expo-location';
import { Coordenadas } from '@/types';

/**
 * Hook para solicitar permissão e obter as coordenadas atuais do dispositivo.
 */
export function useLocation() {
  const [coordenadas, setCoordenadas] = useState<Coordenadas | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erroPermissao, setErroPermissao] = useState<string | null>(null);

  const atualizarLocalizacao = useCallback(async () => {
    setCarregando(true);
    setErroPermissao(null);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== Location.PermissionStatus.GRANTED) {
        setErroPermissao('Permissão de localização não concedida.');
        return null;
      }

      const posicao = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const novaCoordenada: Coordenadas = {
        latitude: posicao.coords.latitude,
        longitude: posicao.coords.longitude,
      };
      setCoordenadas(novaCoordenada);
      return novaCoordenada;
    } catch {
      setErroPermissao('Não foi possível obter sua localização atual.');
      return null;
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    atualizarLocalizacao();
  }, [atualizarLocalizacao]);

  return {
    coordenadas,
    carregando,
    erroPermissao,
    atualizarLocalizacao,
  };
}
