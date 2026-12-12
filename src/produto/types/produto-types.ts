/**
 * Payload de cadastro/atualização de produto. Omite id (controlado pelo servidor).
 */
export interface ProdutoRequestDTO {
  nome: string;
  descricao: string | null;
  precoUnidade: number;
  precoCusto: number;
  quantidadeEstoque: number;
  ativo: boolean;
  categoriaId: number | null;
}

/**
 * Contrato de resposta de produto retornado pelo backsgcrweb.
 */
export interface ProdutoResponseDTO {
  id: number;
  nome: string;
  descricao: string | null;
  precoUnidade: number;
  precoCusto: number;
  quantidadeEstoque: number;
  ativo: boolean;
  categoriaId: number | null;
  categoriaNome: string | null;
}

/**
 * Estado controlado dos campos do formulário de cadastro/edição de produto.
 */
export interface CamposFormularioProduto {
  nome: string;
  descricao: string;
  quantidadeEstoque: string;
  categoriaId: string;
  precoUnidade: string;
  precoCusto: string;
  margemLucro: string;
  ativo?: 'true' | 'false';
}

/**
 * Filtro de categoria selecionado nos chips do Painel de Produtos.
 */
export type FiltroCategoriaProduto = 'todos' | number;
