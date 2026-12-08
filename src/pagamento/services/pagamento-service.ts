import { apiGet, apiPost } from '../../infrastructure/api/api-client.ts';
import type { PaginaResponseDTO } from '../../infrastructure/types/paginacao-types.ts';
import type {
  PagamentoFaturamentoResponseDTO,
  PagamentoRequestDTO,
  PagamentoResponseDTO,
} from '../types/pagamento-types.ts';

/**
 * Registra um novo pagamento para abatimento FIFO de dívidas do cliente (DOM-01).
 */
export async function registrarPagamento(
  dados: PagamentoRequestDTO
): Promise<PagamentoResponseDTO> {
  const payload: PagamentoRequestDTO = {
    clienteId: dados.clienteId,
    valorTotal: dados.valorTotal,
    formaPagamento: dados.formaPagamento,
  };

  return apiPost<PagamentoResponseDTO>('/pagamentos/save', payload);
}

/**
 * Obtém o faturamento consolidado dos últimos 30 dias.
 */
export async function obterFaturamentoUltimos30Dias(): Promise<PagamentoFaturamentoResponseDTO> {
  return apiGet<PagamentoFaturamentoResponseDTO>('/pagamentos/faturamento-30-dias');
}

/**
 * Lista os pagamentos mais recentes ordenados por dataHora decrescente.
 */
export async function listarPagamentosRecentes(limite = 5): Promise<PagamentoResponseDTO[]> {
  const pagina = await apiGet<PaginaResponseDTO<PagamentoResponseDTO>>('/pagamentos/findall', {
    params: { page: 0, size: limite, sort: 'dataHora,desc' },
  });

  return Array.isArray(pagina?.content) ? pagina.content : [];
}

/**
 * Lista o histórico de pagamentos realizados por um cliente específico.
 */
export async function listarPagamentosPorCliente(
  idCliente: number
): Promise<PagamentoResponseDTO[]> {
  return apiGet<PagamentoResponseDTO[]>(`/pagamentos/cliente/${idCliente}`);
}
