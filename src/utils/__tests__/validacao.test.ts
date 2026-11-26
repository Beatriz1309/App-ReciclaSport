import {
  validarEmail,
  validarFormularioCadastro,
  validarFormularioLogin,
  validarSenha,
} from '@/utils/validacao';

describe('utils/validacao', () => {
  it('valida formatos de e-mail corretamente', () => {
    expect(validarEmail('cidadao@reciclaspot.gov.br')).toBe(true);
    expect(validarEmail('  usuario@dominio.com  ')).toBe(true);
    expect(validarEmail('email-invalido')).toBe(false);
    expect(validarEmail('sem@dominio')).toBe(false);
  });

  it('valida comprimento mínimo da senha', () => {
    expect(validarSenha('123456')).toBe(true);
    expect(validarSenha('12345')).toBe(false);
    expect(validarSenha('   ')).toBe(false);
  });

  it('valida formulário de cadastro completo', () => {
    const resultadoValido = validarFormularioCadastro({
      nome: 'Maria Silva',
      email: 'maria@exemplo.com',
      senha: 'segredo123',
      tipo: 'Voluntário',
    });

    expect(resultadoValido.valido).toBe(true);
    expect(resultadoValido.erros).toEqual({});
  });

  it('retorna erros específicos para dados inválidos no cadastro', () => {
    const resultadoInvalido = validarFormularioCadastro({
      nome: 'Ma',
      email: 'invalido',
      senha: '123',
      tipo: 'Cidadão',
    });

    expect(resultadoInvalido.valido).toBe(false);
    expect(resultadoInvalido.erros.nome).toBeDefined();
    expect(resultadoInvalido.erros.email).toBeDefined();
    expect(resultadoInvalido.erros.senha).toBeDefined();
  });

  it('valida formulário de login', () => {
    expect(validarFormularioLogin('teste@recicla.com', '123456').valido).toBe(true);
    expect(validarFormularioLogin('errado', '123').valido).toBe(false);
  });
});
