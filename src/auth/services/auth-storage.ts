import type { FuncionarioResponseDTO, SessaoAutenticacao } from '../types/auth-types';

const CHAVE_SESSAO_AUTENTICACAO = 'sgcr_sessao_autenticacao';
const CHAVE_SESSAO_LEGADA = 'sgcr_funcionario_sessao';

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

function ehFuncionarioSessaoValido(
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
export function limparSessao(): void {
  window.sessionStorage.removeItem(CHAVE_SESSAO_AUTENTICACAO);
  window.sessionStorage.removeItem(CHAVE_SESSAO_LEGADA);
}

/**
 * Lê e valida os dados da sessão de autenticação armazenados no sessionStorage.
 */
export function obterSessao(): SessaoAutenticacao | null {
  const bruto = window.sessionStorage.getItem(CHAVE_SESSAO_AUTENTICACAO);
  if (!bruto) {
    window.sessionStorage.removeItem(CHAVE_SESSAO_LEGADA);
    return null;
  }

  try {
    const analisado: unknown = JSON.parse(bruto);
    if (
      analisado === null ||
      typeof analisado !== 'object' ||
      Array.isArray(analisado)
    ) {
      limparSessao();
      return null;
    }

    const registro = analisado as Record<string, unknown>;
    if (
      typeof registro.token !== 'string' ||
      registro.token.trim().length === 0 ||
      !ehFuncionarioSessaoValido(registro.funcionario)
    ) {
      limparSessao();
      return null;
    }

    return {
      token: registro.token.trim(),
      funcionario: sanitizarFuncionarioSessao(registro.funcionario),
    };
  } catch {
    limparSessao();
    return null;
  }
}

/**
 * Retorna apenas o token JWT atual da sessão, se válido.
 */
export function obterTokenSessao(): string | null {
  const sessao = obterSessao();
  return sessao?.token ?? null;
}

/**
 * Persiste a sessão de autenticação no sessionStorage (token JWT + dados sanitizados do funcionário)
 * e retorna o objeto salvo.
 */
export function salvarSessao(sessao: SessaoAutenticacao): SessaoAutenticacao {
  window.sessionStorage.removeItem(CHAVE_SESSAO_LEGADA);
  const dadosSanitizados: SessaoAutenticacao = {
    token: sessao.token.trim(),
    funcionario: sanitizarFuncionarioSessao(sessao.funcionario),
  };
  window.sessionStorage.setItem(
    CHAVE_SESSAO_AUTENTICACAO,
    JSON.stringify(dadosSanitizados)
  );
  return dadosSanitizados;
}
