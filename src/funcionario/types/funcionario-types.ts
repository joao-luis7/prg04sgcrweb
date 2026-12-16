import type {
  FuncionarioResponseDTO,
  PerfilAcesso,
} from '../../auth/types/auth-types.ts';

export { ROTULO_PERFIL } from '../../auth/types/auth-types.ts';
export type { FuncionarioResponseDTO, PerfilAcesso };

/**
 * Payload de criação de funcionário enviado em POST /funcionarios/save.
 */
export interface FuncionarioRequestDTO {
  nome: string;
  username: string;
  senha: string;
  perfil: PerfilAcesso;
}

/**
 * Payload de atualização de funcionário enviado em PUT /funcionarios/update/{id}.
 */
export interface FuncionarioUpdateRequestDTO {
  nome: string;
  username: string;
  perfil: PerfilAcesso;
  ativo: boolean;
}

/**
 * Estado controlado do formulário de cadastro de funcionário.
 */
export interface CamposCadastroFuncionario {
  nome: string;
  username: string;
  senha: string;
  confirmacaoSenha: string;
  perfil: PerfilAcesso;
}

/**
 * Estado controlado do formulário de edição de funcionário.
 */
export interface CamposEdicaoFuncionario {
  nome: string;
  username: string;
  perfil: PerfilAcesso;
  ativo: 'true' | 'false';
}

/**
 * Filtros de status aceitos no Painel de Funcionários.
 */
export type FiltroStatusFuncionario = 'todos' | 'ativo' | 'inativo';

/**
 * Resultado padronizado de validação client-side dos formulários de funcionário.
 */
export type ResultadoValidacaoFormulario<TPayload> =
  | { valido: true; payload: TPayload }
  | { valido: false; errosCampos: Record<string, string> };
