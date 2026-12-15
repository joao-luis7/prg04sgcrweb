import { apiPatch, apiPost } from '../../infrastructure/api/api-client';
import type {
  AlterarSenhaDados,
  AlterarSenhaRequestDTO,
  AuthResponseDTO,
  LoginRequestDTO,
  RecuperarSenhaDados,
  ResultadoAcaoPendente,
} from '../types/auth-types';

/**
 * Autentica o funcionário no servidor via POST /funcionarios/autenticar.
 */
export async function autenticarFuncionario(
  credenciais: LoginRequestDTO
): Promise<AuthResponseDTO> {
  return apiPost<AuthResponseDTO>('/funcionarios/autenticar', {
    username: credenciais.username.trim(),
    senha: credenciais.senha,
  });
}

/**
 * Solicita recuperação de senha do funcionário.
 * Ponto único de integração assim que o endpoint dedicado for disponibilizado no backsgcrweb.
 */
export async function solicitarRecuperacaoSenha(
  dados: RecuperarSenhaDados
): Promise<ResultadoAcaoPendente> {
  if (!dados.identificador.trim()) {
    throw new Error(
      'Informe o usuário ou e-mail para solicitar a recuperação de senha.'
    );
  }

  return {
    sucesso: false,
    pendenteNoBackend: true,
    mensagem:
      'A recuperação automática de senha ainda não está disponível no servidor. Solicite a redefinição ao administrador do sistema.',
  };
}

/**
 * Solicita alteração de senha do funcionário autenticado via PATCH /funcionarios/alterar-senha.
 */
export async function alterarSenhaFuncionario(
  dados: AlterarSenhaDados
): Promise<void> {
  if (!dados.senhaAtual || !dados.novaSenha || !dados.confirmacaoNovaSenha) {
    throw new Error('Preencha todos os campos de senha antes de continuar.');
  }

  if (dados.novaSenha.length < 8) {
    throw new Error('A nova senha deve ter no mínimo 8 caracteres.');
  }

  if (dados.novaSenha !== dados.confirmacaoNovaSenha) {
    throw new Error('A confirmação da nova senha não confere.');
  }

  if (dados.novaSenha === dados.senhaAtual) {
    throw new Error('A nova senha deve ser diferente da senha atual.');
  }

  const payload: AlterarSenhaRequestDTO = {
    senhaAtual: dados.senhaAtual,
    novaSenha: dados.novaSenha,
  };

  await apiPatch<void>('/funcionarios/alterar-senha', payload);
}
