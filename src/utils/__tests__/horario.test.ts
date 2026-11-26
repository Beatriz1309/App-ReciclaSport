import {
  estaAbertoNoHorario,
  extrairIntervaloHorario,
  formatarHorarioFuncionamento,
} from '@/utils/horario';

describe('utils/horario', () => {
  it('extrai intervalo válido a partir do texto padrão', () => {
    expect(extrairIntervaloHorario('7:00 às 18:00 hrs')).toEqual({
      aberturaMinutos: 420,
      fechamentoMinutos: 1080,
    });
  });

  it('retorna null para formato de horário inválido', () => {
    expect(extrairIntervaloHorario('horário flexível')).toBeNull();
    expect(extrairIntervaloHorario('25:00 às 30:00')).toBeNull();
  });

  it('identifica corretamente se o ecoponto está aberto no horário informado', () => {
    const meioDia = new Date(2026, 10, 26, 12, 30);
    const noite = new Date(2026, 10, 26, 20, 0);

    expect(estaAbertoNoHorario('07:00 às 18:00 hrs', meioDia)).toBe(true);
    expect(estaAbertoNoHorario('07:00 às 18:00 hrs', noite)).toBe(false);
  });

  it('formata horário de abertura e fechamento corretamente', () => {
    expect(formatarHorarioFuncionamento('7:00', '18:00')).toBe('07:00 às 18:00 hrs');
    expect(formatarHorarioFuncionamento('99:00', '18:00')).toBe('Horário indisponível');
  });
});
