import { calcularDistanciaKm, formatarDistanciaKm } from '@/utils/distancia';

describe('utils/distancia', () => {
  it('calcula 0 km quando origem e destino são iguais', () => {
    const ponto = { latitude: -23.55052, longitude: -46.633308 };
    expect(calcularDistanciaKm(ponto, ponto)).toBe(0);
  });

  it('calcula a distância aproximada entre dois pontos em São Paulo', () => {
    const pradaSe = { latitude: -23.55052, longitude: -46.633308 };
    const santana = { latitude: -23.5015, longitude: -46.6248 };

    const distancia = calcularDistanciaKm(pradaSe, santana);
    expect(distancia).toBeGreaterThan(5);
    expect(distancia).toBeLessThan(6.5);
  });

  it('formata distâncias menores que 1 km em metros', () => {
    expect(formatarDistanciaKm(0.75)).toBe('750m');
    expect(formatarDistanciaKm(0)).toBe('0m');
  });

  it('formata distâncias maiores ou iguais a 1 km com vírgula decimal', () => {
    expect(formatarDistanciaKm(1.24)).toBe('1,2km');
    expect(formatarDistanciaKm(3)).toBe('3,0km');
  });

  it('retorna "--" para valores inválidos ou negativos', () => {
    expect(formatarDistanciaKm(-1)).toBe('--');
    expect(formatarDistanciaKm(Number.NaN)).toBe('--');
  });
});
