import type { ClienteResponseDTO } from '../../cliente/types/cliente-types.ts';
import { apiGet, apiPost, listarRecentesPaginado } from '../../infrastructure/api/api-client.ts';
import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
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

export type ResultadoValidacaoPagamento =
  | { valido: true; valorNormalizado: number }
  | { valido: false; erroGeral?: string; erroValor?: string };

/**
 * Valida cliente selecionado, valor positivo e teto do saldo devedor para amortização FIFO (DOM-01).
 */
export function validarValorPagamento(
  clienteSelecionado: Pick<ClienteResponseDTO, 'saldoDevedor'> | null,
  valorTexto: string
): ResultadoValidacaoPagamento {
  if (!clienteSelecionado) {
    return {
      valido: false,
      erroGeral: 'Selecione um cliente devedor antes de registrar o pagamento.',
    };
  }

  const valorNumerico = Number.parseFloat(valorTexto);
  const tetoSaldo = Number(clienteSelecionado.saldoDevedor.toFixed(2));

  if (!Number.isFinite(valorNumerico) || valorNumerico <= 0) {
    return {
      valido: false,
      erroValor: 'Informe um valor de pagamento maior que zero.',
    };
  }

  if (valorNumerico > tetoSaldo) {
    return {
      valido: false,
      erroValor: `O pagamento não pode exceder o saldo devedor de ${formatarMoedaBRL(
        tetoSaldo
      )}.`,
    };
  }

  return {
    valido: true,
    valorNormalizado: Number(valorNumerico.toFixed(2)),
  };
}
