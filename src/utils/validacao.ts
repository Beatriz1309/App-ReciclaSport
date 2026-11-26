import { TAMANHO_MINIMO_NOME, TAMANHO_MINIMO_SENHA } from '@/constants/api';
import { CadastroUsuarioPayload, ResultadoValidacao } from '@/types';

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Valida se um endereço de e-mail possui formato válido.
 */
export function validarEmail(email: string): boolean {
  return REGEX_EMAIL.test(email.trim());
}

/**
 * Valida se a senha atende ao comprimento mínimo exigido.
 */
export function validarSenha(senha: string): boolean {
  return senha.trim().length >= TAMANHO_MINIMO_SENHA;
}

/**
 * Valida os dados de cadastro de um novo cidadão ou voluntário.
 */
export function validarFormularioCadastro(
  dados: Pick<CadastroUsuarioPayload, 'nome' | 'email' | 'senha' | 'tipo'>
): ResultadoValidacao {
  const erros: Record<string, string> = {};

  if (dados.nome.trim().length < TAMANHO_MINIMO_NOME) {
    erros.nome = `Informe seu nome completo (mínimo ${TAMANHO_MINIMO_NOME} caracteres).`;
  }

  if (!validarEmail(dados.email)) {
    erros.email = 'Informe um endereço de e-mail válido.';
  }

  if (!validarSenha(dados.senha)) {
    erros.senha = `A senha deve ter pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`;
  }

  if (dados.tipo !== 'Cidadão' && dados.tipo !== 'Voluntário') {
    erros.tipo = 'Selecione o tipo de perfil (Cidadão ou Voluntário).';
  }

  return {
    valido: Object.keys(erros).length === 0,
    erros,
  };
}

/**
 * Valida credenciais básicas do formulário de login.
 */
export function validarFormularioLogin(email: string, senha: string): ResultadoValidacao {
  const erros: Record<string, string> = {};

  if (!validarEmail(email)) {
    erros.email = 'Informe um endereço de e-mail válido.';
  }

  if (!validarSenha(senha)) {
    erros.senha = `A senha deve ter pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`;
  }

  return {
    valido: Object.keys(erros).length === 0,
    erros,
  };
}
