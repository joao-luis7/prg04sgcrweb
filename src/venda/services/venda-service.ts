import {
  apiGet,
  apiPatch,
  apiPost,
  listarRecentesPaginado,
} from '../../infrastructure/api/api-client.ts';
import type { PaginaResponseDTO } from '../../infrastructure/types/paginacao-types.ts';
import type {
  OrdenacaoVendas,
  VendaRequestDTO,
  VendaResponseDTO,
} from '../types/venda-types.ts';

const TRINTA_DIAS_EM_MS = 30 * 24 * 60 * 60 * 1000;

const PARAMETROS_ORDENACAO_VENDAS: Record<OrdenacaoVendas, string> = {
  data_desc: 'dataHora,desc',
  valor_desc: 'valorTotal,desc',
  nome_asc: 'cliente.nome,asc',
};

/**
 * Converte o critério de ordenação da interface para o parâmetro `sort` do Spring Pageable.
 */
export function obterParametroOrdenacaoVendas(ordenacao: OrdenacaoVendas): string {
  return PARAMETROS_ORDENACAO_VENDAS[ordenacao];
}

/**
 * Lista vendas paginadas utilizando ordenação server-side via Spring Data Pageable.
 */
export async function listarVendasPaginado(
  pagina = 0,
  tamanho = 10,
  ordenacao: OrdenacaoVendas = 'data_desc'
): Promise<PaginaResponseDTO<VendaResponseDTO>> {
  return apiGet<PaginaResponseDTO<VendaResponseDTO>>('/vendas/findall', {
    params: {
      page: pagina,
      size: tamanho,
      sort: obterParametroOrdenacaoVendas(ordenacao),
    },
  });
}

/**
 * Busca os detalhes atualizados de uma venda específica pelo identificador.
 */
export async function buscarVendaPorId(id: number): Promise<VendaResponseDTO> {
  return apiGet<VendaResponseDTO>(`/vendas/findbyid/${id}`);
}

/**
 * Executa o cancelamento transacional de uma venda (PATCH /vendas/cancelar/{id} — DOM-05).
 */
export async function cancelarVenda(id: number): Promise<void> {
  await apiPatch<null>(`/vendas/cancelar/${id}`);
}

/**
 * Calcula a data de vencimento padrão de 30 dias corridos para vendas em Fiado (DOM-02).
 */
export function calcularDataVencimentoFiado(
  dataBase: string | Date | null | undefined
): Date | null {
  if (!dataBase) {
    return null;
  }

  const origem = dataBase instanceof Date ? dataBase : new Date(dataBase.trim());
  if (Number.isNaN(origem.getTime())) {
    return null;
  }

  return new Date(origem.getTime() + TRINTA_DIAS_EM_MS);
}

/**
 * Registra uma nova venda enviando apenas os identificadores e quantidades permitidos (SEC-03).
 */
export async function registrarVenda(dados: VendaRequestDTO): Promise<VendaResponseDTO> {
  const payload: VendaRequestDTO = {
    clienteId: dados.clienteId,
    formaPagamento: dados.formaPagamento,
    itens: dados.itens.map((item) => ({
      produtoId: item.produtoId,
      quantidade: item.quantidade,
    })),
  };

  return apiPost<VendaResponseDTO>('/vendas/save', payload);
}

/**
 * Lista as vendas mais recentes ordenadas por dataHora decrescente.
 */
export async function listarVendasRecentes(limite = 5): Promise<VendaResponseDTO[]> {
  return listarRecentesPaginado<VendaResponseDTO>('/vendas/findall', limite);
}

/**
 * Lista o histórico completo de vendas de um cliente específico (GET /vendas/cliente/{idCliente}).
 */
export async function listarVendasPorCliente(
  idCliente: number
): Promise<VendaResponseDTO[]> {
  return apiGet<VendaResponseDTO[]>(`/vendas/cliente/${idCliente}`);
}
