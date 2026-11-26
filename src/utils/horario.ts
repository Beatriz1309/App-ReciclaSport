export interface IntervaloHorario {
  aberturaMinutos: number;
  fechamentoMinutos: number;
}

const REGEX_HORARIO = /(\d{1,2}):(\d{2})\s*(?:às|-|a)\s*(\d{1,2}):(\d{2})/i;

function converterParaMinutos(hora: number, minuto: number): number | null {
  if (hora < 0 || hora > 23 || minuto < 0 || minuto > 59) {
    return null;
  }
  return hora * 60 + minuto;
}

function normalizarHoraTexto(valor: string): string | null {
  const match = valor.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;

  const hora = Number(match[1]);
  const minuto = Number(match[2]);
  if (converterParaMinutos(hora, minuto) === null) return null;

  return `${String(hora).padStart(2, '0')}:${String(minuto).padStart(2, '0')}`;
}

/**
 * Extrai o horário de abertura e fechamento em minutos a partir do texto padrão.
 */
export function extrairIntervaloHorario(horarioTexto: string): IntervaloHorario | null {
  const match = horarioTexto.match(REGEX_HORARIO);
  if (!match) return null;

  const aberturaMinutos = converterParaMinutos(Number(match[1]), Number(match[2]));
  const fechamentoMinutos = converterParaMinutos(Number(match[3]), Number(match[4]));

  if (aberturaMinutos === null || fechamentoMinutos === null) {
    return null;
  }

  return { aberturaMinutos, fechamentoMinutos };
}

/**
 * Verifica se o ponto de coleta está aberto no instante informado.
 */
export function estaAbertoNoHorario(
  horarioTexto: string,
  dataReferencia: Date = new Date()
): boolean {
  const intervalo = extrairIntervaloHorario(horarioTexto);
  if (!intervalo) return false;

  const minutosAtuais = dataReferencia.getHours() * 60 + dataReferencia.getMinutes();

  if (intervalo.fechamentoMinutos >= intervalo.aberturaMinutos) {
    return (
      minutosAtuais >= intervalo.aberturaMinutos &&
      minutosAtuais <= intervalo.fechamentoMinutos
    );
  }

  // Caso o funcionamento atravesse a meia-noite
  return (
    minutosAtuais >= intervalo.aberturaMinutos ||
    minutosAtuais <= intervalo.fechamentoMinutos
  );
}

/**
 * Formata horários de abertura e fechamento para o padrão exibido no aplicativo.
 */
export function formatarHorarioFuncionamento(abertura: string, fechamento: string): string {
  const aberturaFormatada = normalizarHoraTexto(abertura);
  const fechamentoFormatado = normalizarHoraTexto(fechamento);

  if (!aberturaFormatada || !fechamentoFormatado) {
    return 'Horário indisponível';
  }

  return `${aberturaFormatada} às ${fechamentoFormatado} hrs`;
}
