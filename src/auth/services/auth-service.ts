import { apiPost } from '../../infrastructure/api/api-client';
import type {
  AlterarSenhaDados,
  FuncionarioResponseDTO,
  LoginRequestDTO,
  RecuperarSenhaDados,
  ResultadoAcaoPendente,
} from '../types/auth-types';

/**
 * Autentica o funcionário no servidor via POST /funcionarios/autenticar.
 */
export async function autenticarFuncionario(
  credenciais: LoginRequestDTO
): Promise<FuncionarioResponseDTO> {
  return apiPost<FuncionarioResponseDTO>('/funcionarios/autenticar', {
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
 * Solicita alteração de senha do funcionário autenticado.
 * Ponto único de integração assim que o endpoint dedicado com validação da senha atual existir no backsgcrweb.
 */
export async function alterarSenhaFuncionario(
  dados: AlterarSenhaDados
): Promise<ResultadoAcaoPendente> {
  if (!dados.senhaAtual || !dados.novaSenha || !dados.confirmacaoNovaSenha) {
    throw new Error('Preencha todos os campos de senha antes de continuar.');
  }

  if (dados.novaSenha !== dados.confirmacaoNovaSenha) {
    throw new Error('A confirmação da nova senha não confere.');
  }

  if (dados.novaSenha === dados.senhaAtual) {
    throw new Error('A nova senha deve ser diferente da senha atual.');
  }

  return {
    sucesso: false,
    pendenteNoBackend: true,
    mensagem:
      'A alteração de senha pela própria conta aguarda a disponibilização do endpoint dedicado no servidor. Peça suporte ao administrador.',
  };
}
