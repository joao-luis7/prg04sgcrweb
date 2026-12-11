import type { ClienteResponseDTO } from '../../cliente/types/cliente-types.ts';
import {
  apiDelete,
  apiGet,
  apiPost,
  apiPut,
  listarRecentesPaginado,
} from '../../infrastructure/api/api-client.ts';
import type { PaginaResponseDTO } from '../../infrastructure/types/paginacao-types.ts';
import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import type {
  OrdenacaoPagamentos,
  PagamentoFaturamentoResponseDTO,
  PagamentoRequestDTO,
  PagamentoResponseDTO,
  PagamentoUpdateRequestDTO,
} from '../types/pagamento-types.ts';

const MAPA_ORDENACAO_PAGAMENTOS: Record<OrdenacaoPagamentos, string> = {
  data_desc: 'dataHora,desc',
  valor_desc: 'valorTotal,desc',
  nome_asc: 'cliente.nome,asc',
};

/**
 * Converte o critério de ordenação da interface para o parâmetro `sort` do Spring Pageable.
 */
export function obterParametroOrdenacaoPagamentos(
  ordenacao: OrdenacaoPagamentos
): string {
  return MAPA_ORDENACAO_PAGAMENTOS[ordenacao];
}

/**
 * Lista pagamentos paginados utilizando ordenação server-side via Spring Data Pageable.
 */
export async function listarPagamentosPaginado(
  pagina = 0,
  tamanho = 10,
  ordenacao: OrdenacaoPagamentos = 'data_desc'
): Promise<PaginaResponseDTO<PagamentoResponseDTO>> {
  return apiGet<PaginaResponseDTO<PagamentoResponseDTO>>('/pagamentos/findall', {
    params: {
      page: pagina,
      size: tamanho,
      sort: obterParametroOrdenacaoPagamentos(ordenacao),
    },
  });
}

/**
 * Busca os detalhes atualizados de um pagamento específico pelo identificador.
 */
export async function buscarPagamentoPorId(
  id: number
): Promise<PagamentoResponseDTO> {
  return apiGet<PagamentoResponseDTO>(`/pagamentos/findbyid/${id}`);
}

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

/**
 * Atualiza valor e forma de pagamento de um lançamento existente (PUT /pagamentos/update/{id}, SEC-03).
 */
export async function atualizarPagamento(
  id: number,
  dados: PagamentoUpdateRequestDTO
): Promise<PagamentoResponseDTO> {
  const payload: PagamentoUpdateRequestDTO = {
    valorTotal: Number(dados.valorTotal.toFixed(2)),
    formaPagamento: dados.formaPagamento,
  };

  return apiPut<PagamentoResponseDTO>(`/pagamentos/update/${id}`, payload);
}

/**
 * Remove um pagamento e restaura o saldo devedor do cliente na mesma transação (DOM-05).
 */
export async function deletarPagamento(id: number): Promise<void> {
  await apiDelete<null>(`/pagamentos/delete/${id}`);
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

function obterTimestampSeguro(dataHora: string): number {
  const timestamp = Date.parse(dataHora);
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

/**
 * Ordena uma cópia da lista de pagamentos localmente conforme o critério selecionado.
 */
export function ordenarPagamentosLocalmente(
  pagamentos: PagamentoResponseDTO[],
  ordenacao: OrdenacaoPagamentos
): PagamentoResponseDTO[] {
  return [...pagamentos].sort((a, b) => {
    let diferenca = 0;

    switch (ordenacao) {
      case 'valor_desc':
        diferenca = b.valorTotal - a.valorTotal;
        break;
      case 'nome_asc':
        diferenca = (a.clienteNome ?? '').localeCompare(
          b.clienteNome ?? '',
          'pt-BR',
          { sensitivity: 'base' }
        );
        break;
      case 'data_desc':
      default:
        diferenca =
          obterTimestampSeguro(b.dataHora) - obterTimestampSeguro(a.dataHora);
        break;
    }

    if (diferenca !== 0) {
      return diferenca;
    }

    return b.id - a.id;
  });
}

/**
 * Valida o novo valor informado na edição administrativa contra o teto transacional (DOM-01 / DOM-05).
 */
export function validarValorEdicaoPagamento(
  valorOriginal: number,
  saldoDevedorAtualCliente: number,
  valorTexto: string
): ResultadoValidacaoPagamento {
  const tetoEdicao = Number(
    (Math.max(saldoDevedorAtualCliente, 0) + Math.max(valorOriginal, 0)).toFixed(2)
  );
  const textoLimpo = valorTexto.trim().replace(',', '.');

  if (!textoLimpo) {
    return {
      valido: false,
      erroValor: 'Informe um valor de pagamento maior que zero.',
    };
  }

  const valorNumerico = Number(textoLimpo);
  if (!Number.isFinite(valorNumerico) || valorNumerico <= 0) {
    return {
      valido: false,
      erroValor: 'Informe um valor de pagamento maior que zero.',
    };
  }

  const valorNormalizado = Number(valorNumerico.toFixed(2));
  if (valorNormalizado <= 0) {
    return {
      valido: false,
      erroValor: 'Informe um valor de pagamento maior que zero.',
    };
  }

  if (valorNumerico > tetoEdicao) {
    return {
      valido: false,
      erroValor: `O valor do pagamento não pode exceder o teto permitido de ${formatarMoedaBRL(
        tetoEdicao
      )}.`,
    };
  }

  return {
    valido: true,
    valorNormalizado,
  };
}
