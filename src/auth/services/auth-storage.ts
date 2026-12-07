import type { FuncionarioResponseDTO } from '../types/auth-types';

/**
 * Chave utilizada no sessionStorage para persistir a sessão do funcionário.
 */
export const CHAVE_SESSAO_FUNCIONARIO = 'sgcr_funcionario_sessao';

function sanitizarFuncionarioSessao(
  funcionario: FuncionarioResponseDTO
): FuncionarioResponseDTO {
  return {
    id: funcionario.id,
    nome: funcionario.nome,
    username: funcionario.username,
    perfil: funcionario.perfil,
    ativo: funcionario.ativo,
  };
}

/**
 * Valida em tempo de execução se um valor desconhecido corresponde a FuncionarioResponseDTO.
 */
export function ehFuncionarioSessaoValido(
  valor: unknown
): valor is FuncionarioResponseDTO {
  if (valor === null || typeof valor !== 'object' || Array.isArray(valor)) {
    return false;
  }

  const registro = valor as Record<string, unknown>;

  return (
    typeof registro.id === 'number' &&
    Number.isFinite(registro.id) &&
    typeof registro.nome === 'string' &&
    registro.nome.trim().length > 0 &&
    typeof registro.username === 'string' &&
    registro.username.trim().length > 0 &&
    (registro.perfil === 'ADMIN' || registro.perfil === 'CAIXA') &&
    typeof registro.ativo === 'boolean'
  );
}

/**
 * Remove os dados da sessão do funcionário no sessionStorage.
 */
export function limparFuncionarioSessao(): void {
  if (typeof window === 'undefined' || !window.sessionStorage) {
    return;
  }

  window.sessionStorage.removeItem(CHAVE_SESSAO_FUNCIONARIO);
}

/**
 * Lê e valida os dados públicos do funcionário armazenados no sessionStorage.
 */
export function obterFuncionarioSessao(): FuncionarioResponseDTO | null {
  if (typeof window === 'undefined' || !window.sessionStorage) {
    return null;
  }

  const bruto = window.sessionStorage.getItem(CHAVE_SESSAO_FUNCIONARIO);
  if (!bruto) {
    return null;
  }

  try {
    const analisado: unknown = JSON.parse(bruto);
    if (!ehFuncionarioSessaoValido(analisado)) {
      limparFuncionarioSessao();
      return null;
    }

    return sanitizarFuncionarioSessao(analisado);
  } catch {
    limparFuncionarioSessao();
    return null;
  }
}

/**
 * Persiste apenas os dados públicos do funcionário no sessionStorage (nunca salva senha).
 */
export function salvarFuncionarioSessao(
  funcionario: FuncionarioResponseDTO
): void {
  if (typeof window === 'undefined' || !window.sessionStorage) {
    return;
  }

  // SEC-01: extrai apenas campos públicos para impedir vazamento de senha no storage.
  const dadosPublicos = sanitizarFuncionarioSessao(funcionario);
  window.sessionStorage.setItem(
    CHAVE_SESSAO_FUNCIONARIO,
    JSON.stringify(dadosPublicos)
  );
}
