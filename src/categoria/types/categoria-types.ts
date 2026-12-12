/**
 * Payload de criação e atualização de categoria. Omite id (controlado pelo servidor).
 */
export interface CategoriaRequestDTO {
  nome: string;
  descricao: string | null;
  ativo: boolean;
}

/**
 * Contrato de resposta de categoria retornado pelo backsgcrweb.
 */
export interface CategoriaResponseDTO {
  id: number;
  nome: string;
  descricao: string | null;
  ativo: boolean;
}

/**
 * Estado controlado do formulário de cadastro/edição de categoria.
 */
export interface CamposFormularioCategoria {
  nome: string;
  descricao: string;
  ativo: 'true' | 'false';
}

/**
 * Filtros de disponibilidade aceitos no Painel de Categorias.
 */
export type FiltroDisponibilidadeCategoria = 'todos' | 'ativo' | 'inativo';
