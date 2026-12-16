import { apiDelete, apiGet, apiPost, apiPut } from '../../infrastructure/api/api-client.ts';
import type { PaginaResponseDTO } from '../../infrastructure/types/paginacao-types.ts';
import type {
  CamposFormularioProduto,
  FiltroCategoriaProduto,
  ProdutoRequestDTO,
  ProdutoResponseDTO,
} from '../types/produto-types.ts';

export const ESTOQUE_MINIMO_CRITICO = 5;

function normalizarProdutoRequest(dados: ProdutoRequestDTO): ProdutoRequestDTO {
  return {
    nome: dados.nome.trim(),
    descricao: dados.descricao?.trim() || null,
    precoUnidade: dados.precoUnidade,
    precoCusto: dados.precoCusto,
    quantidadeEstoque: dados.quantidadeEstoque,
    ativo: dados.ativo,
    categoriaId: dados.categoriaId,
  };
}

/**
 * Lista todos os produtos ativos com os dados de categoria carregados.
 */
export async function listarProdutosAtivosComCategoria(): Promise<ProdutoResponseDTO[]> {
  return apiGet<ProdutoResponseDTO[]>('/produtos/ativos-com-categoria');
}

/**
 * Lista produtos paginados (ativos e inativos com categoria) via GET /produtos/findall.
 */
export async function listarProdutosPaginado(
  pagina = 0,
  tamanho = 10
): Promise<PaginaResponseDTO<ProdutoResponseDTO>> {
  return apiGet<PaginaResponseDTO<ProdutoResponseDTO>>('/produtos/findall', {
    params: { page: pagina, size: tamanho },
  });
}

/**
 * Lista todo o catálogo de produtos (ativos e inativos com categoria) para filtros completos.
 */
export async function listarTodosProdutos(): Promise<ProdutoResponseDTO[]> {
  return apiGet<ProdutoResponseDTO[]>('/produtos/findbynome');
}

/**
 * Cadastra um novo produto garantindo payload explícito sem id (controlado pelo servidor).
 */
export async function cadastrarProduto(dados: ProdutoRequestDTO): Promise<ProdutoResponseDTO> {
  return apiPost<ProdutoResponseDTO>('/produtos/save', normalizarProdutoRequest(dados));
}

/**
 * Atualiza um produto existente enviando o id exclusivamente na URL (SEC-03).
 */
export async function atualizarProduto(
  id: number,
  dados: ProdutoRequestDTO
): Promise<ProdutoResponseDTO> {
  return apiPut<ProdutoResponseDTO>(
    `/produtos/update/${id}`,
    normalizarProdutoRequest(dados)
  );
}

/**
 * Inativa logicamente um produto (ativo = false, DOM-05).
 */
export async function inativarProduto(id: number): Promise<void> {
  await apiDelete<null>(`/produtos/delete/${id}`);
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

/**
 * Calcula a margem percentual inicial para preencher a Calculadora de Lucro no modo edição.
 */
export function calcularMargemInicialProduto(
  precoCusto: number,
  precoUnidade: number
): string {
  if (
    !Number.isFinite(precoCusto) ||
    !Number.isFinite(precoUnidade) ||
    precoCusto <= 0 ||
    precoUnidade < precoCusto
  ) {
    return '40';
  }

  const margem = ((precoUnidade / precoCusto) - 1) * 100;
  const formatada = margem.toFixed(1);
  return formatada.endsWith('.0') ? formatada.slice(0, -2) : formatada;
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
      ativo: campos.ativo ? campos.ativo === 'true' : true,
      categoriaId: campos.categoriaId ? Number(campos.categoriaId) : null,
    },
  };
}

/**
 * Filtra produtos por termo (#ID, nome ou nome da categoria) e chip de categoria selecionada.
 */
export function filtrarProdutosCatalogo(
  produtos: ProdutoResponseDTO[],
  termoBusca: string,
  categoriaSelecionada: FiltroCategoriaProduto
): ProdutoResponseDTO[] {
  const termoLimpo = termoBusca.trim().toLowerCase();
  const termoNumerico = termoLimpo.replace(/^#/, '');

  return produtos.filter((produto) => {
    if (
      categoriaSelecionada !== 'todos' &&
      produto.categoriaId !== categoriaSelecionada
    ) {
      return false;
    }

    if (!termoLimpo) {
      return true;
    }

    const correspondeId =
      `#${produto.id}`.includes(termoLimpo) ||
      (termoNumerico.length > 0 && String(produto.id).includes(termoNumerico));
    const correspondeNome = produto.nome.toLowerCase().includes(termoLimpo);
    const correspondeCategoria = (produto.categoriaNome ?? '')
      .toLowerCase()
      .includes(termoLimpo);

    return correspondeId || correspondeNome || correspondeCategoria;
  });
}
