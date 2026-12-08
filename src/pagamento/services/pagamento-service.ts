import { apiGet, apiPost, listarRecentesPaginado } from '../../infrastructure/api/api-client.ts';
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
  return listarRecentesPaginado<PagamentoResponseDTO>('/pagamentos/findall', limite);
}

/**
 * Lista o histórico de pagamentos realizados por um cliente específico.
 */
export async function listarPagamentosPorCliente(
  idCliente: number
): Promise<PagamentoResponseDTO[]> {
  return apiGet<PagamentoResponseDTO[]>(`/pagamentos/cliente/${idCliente}`);
}
