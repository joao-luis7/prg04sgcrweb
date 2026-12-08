import { apiGet, apiPost } from '../../infrastructure/api/api-client.ts';
import type { ProdutoRequestDTO, ProdutoResponseDTO } from '../types/produto-types.ts';

export const ESTOQUE_MINIMO_CRITICO = 5;

/**
 * Lista todos os produtos ativos com os dados de categoria carregados.
 */
export async function listarProdutosAtivosComCategoria(): Promise<ProdutoResponseDTO[]> {
  return apiGet<ProdutoResponseDTO[]>('/produtos/ativos-com-categoria');
}

/**
 * Cadastra um novo produto garantindo payload explícito sem id (controlado pelo servidor).
 */
export async function cadastrarProduto(dados: ProdutoRequestDTO): Promise<ProdutoResponseDTO> {
  const payload: ProdutoRequestDTO = {
    nome: dados.nome.trim(),
    descricao: dados.descricao?.trim() || null,
    precoUnidade: dados.precoUnidade,
    precoCusto: dados.precoCusto,
    quantidadeEstoque: dados.quantidadeEstoque,
    ativo: dados.ativo,
    categoriaId: dados.categoriaId,
  };

  return apiPost<ProdutoResponseDTO>('/produtos/save', payload);
}
