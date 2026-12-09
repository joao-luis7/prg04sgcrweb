import { apiGet, apiPost } from '../../infrastructure/api/api-client.ts';
import type {
  CamposFormularioProduto,
  ProdutoRequestDTO,
  ProdutoResponseDTO,
} from '../types/produto-types.ts';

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

/**
 * Calcula o preço de venda ideal a partir do preço de custo e margem percentual informados.
 */
export function calcularPrecoVendaIdeal(
  precoCustoTexto: string,
  margemLucroTexto: string
): number {
  const custoNumerico = Number.parseFloat(precoCustoTexto);
  const margemNumerica = Number.parseFloat(margemLucroTexto);

  if (
    !Number.isFinite(custoNumerico) ||
    custoNumerico < 0 ||
    !Number.isFinite(margemNumerica) ||
    margemNumerica < 0
  ) {
    return 0;
  }

  return custoNumerico * (1 + margemNumerica / 100);
}

export type ResultadoValidacaoProduto =
  | { valido: true; payload: ProdutoRequestDTO }
  | { valido: false; errosCampos: Record<string, string> };

/**
 * Valida os campos do formulário de produto e monta o ProdutoRequestDTO limpo (sem id).
 */
export function validarEMontarProdutoRequest(
  campos: CamposFormularioProduto
): ResultadoValidacaoProduto {
  const errosValidacao: Record<string, string> = {};
  const nomeLimpo = campos.nome.trim();
  const descricaoLimpa = campos.descricao.trim();

  if (nomeLimpo.length < 2 || nomeLimpo.length > 120) {
    errosValidacao.nome = 'O nome do produto deve ter entre 2 e 120 caracteres.';
  }

  if (descricaoLimpa.length > 255) {
    errosValidacao.descricao = 'A descrição deve ter no máximo 255 caracteres.';
  }

  const estoqueNumero = Number(campos.quantidadeEstoque);
  if (!Number.isInteger(estoqueNumero) || estoqueNumero < 0) {
    errosValidacao.quantidadeEstoque =
      'O estoque atual deve ser um número inteiro igual ou maior que zero.';
  }

  const precoVendaNumero = Number.parseFloat(campos.precoUnidade);
  if (!Number.isFinite(precoVendaNumero) || precoVendaNumero <= 0) {
    errosValidacao.precoUnidade = 'O preço de venda deve ser maior que zero.';
  }

  const precoCustoNumero = Number.parseFloat(campos.precoCusto);
  if (!Number.isFinite(precoCustoNumero) || precoCustoNumero < 0) {
    errosValidacao.precoCusto = 'O preço de custo deve ser igual ou maior que zero.';
  }

  if (Object.keys(errosValidacao).length > 0) {
    return { valido: false, errosCampos: errosValidacao };
  }

  return {
    valido: true,
    payload: {
      nome: nomeLimpo,
      descricao: descricaoLimpa || null,
      precoUnidade: Number(precoVendaNumero.toFixed(2)),
      precoCusto: Number(precoCustoNumero.toFixed(2)),
      quantidadeEstoque: estoqueNumero,
      ativo: true,
      categoriaId: campos.categoriaId ? Number(campos.categoriaId) : null,
    },
  };
}
