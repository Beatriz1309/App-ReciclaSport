import { RAIO_TERRA_KM } from '@/constants/api';
import { Coordenadas } from '@/types';

function grausParaRadianos(graus: number): number {
  return (graus * Math.PI) / 180;
}

/**
 * Calcula a distância em quilômetros entre duas coordenadas geográficas
 * utilizando a fórmula de Haversine.
 */
export function calcularDistanciaKm(origem: Coordenadas, destino: Coordenadas): number {
  const dLat = grausParaRadianos(destino.latitude - origem.latitude);
  const dLon = grausParaRadianos(destino.longitude - origem.longitude);

  const lat1 = grausParaRadianos(origem.latitude);
  const lat2 = grausParaRadianos(destino.latitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((RAIO_TERRA_KM * c).toFixed(2));
}

/**
 * Formata uma distância em km para exibição amigável nos cartões do app.
 */
export function formatarDistanciaKm(distanciaKm: number): string {
  if (!Number.isFinite(distanciaKm) || distanciaKm < 0) {
    return '--';
  }

  if (distanciaKm < 1) {
    const metros = Math.round(distanciaKm * 1000);
    return `${metros}m`;
  }

  return `${distanciaKm.toFixed(1).replace('.', ',')}km`;
}
