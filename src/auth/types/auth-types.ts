/**
 * Perfis de acesso suportados pelo backsgcrweb.
 */
export type PerfilAcesso = 'ADMIN' | 'CAIXA';

/**
 * Rótulos legíveis de exibição para cada perfil de acesso.
 */
export const ROTULO_PERFIL: Record<PerfilAcesso, string> = {
  ADMIN: 'Administrador',
  CAIXA: 'Operador de Caixa',
};

/**
 * Payload de entrada para autenticação em POST /funcionarios/autenticar.
 */
export interface LoginRequestDTO {
  username: string;
  senha: string;
}

/**
 * Dados públicos do funcionário autenticado retornados pelo servidor.
 */
export interface FuncionarioResponseDTO {
  id: number;
  nome: string;
  username: string;
  perfil: PerfilAcesso;
  ativo: boolean;
}

/**
 * Dados do formulário de solicitação de recuperação de senha.
 */
export interface RecuperarSenhaDados {
  identificador: string;
}

/**
 * Dados do formulário de alteração de senha na conta do funcionário.
 */
export interface AlterarSenhaDados {
  senhaAtual: string;
  novaSenha: string;
  confirmacaoNovaSenha: string;
}

/**
 * Payload enviado em PATCH /funcionarios/alterar-senha (identidade via JWT).
 */
export interface AlterarSenhaRequestDTO {
  senhaAtual: string;
  novaSenha: string;
}

/**
 * Retorno controlado para fluxos que aguardam endpoint dedicado no back-end.
 */
export interface ResultadoAcaoPendente {
  sucesso: false;
  pendenteNoBackend: true;
  mensagem: string;
}

/**
 * Resposta autenticada retornada por POST /funcionarios/autenticar.
 */
export interface AuthResponseDTO {
  token: string;
  tipo: string;
  expiraEmMs: number;
  funcionario: FuncionarioResponseDTO;
}

/**
 * Estado mínimo de sessão persistido no sessionStorage (token JWT + dados públicos).
 */
export interface SessaoAutenticacao {
  token: string;
  funcionario: FuncionarioResponseDTO;
}
