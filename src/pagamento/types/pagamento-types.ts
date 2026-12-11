/**
 * Formas de pagamento permitidas para quitacao de divida (DOM-01: FIADO e proibido).
 */
export type FormaPagamentoQuitacao = 'DINHEIRO' | 'CARTAO' | 'PIX';

export interface PagamentoRequestDTO {
  clienteId: number;
  valorTotal: number;
  formaPagamento: FormaPagamentoQuitacao;
}

export interface PagamentoResponseDTO {
  id: number;
  dataHora: string;
  valorTotal: number;
  formaPagamento: FormaPagamentoQuitacao;
  clienteId: number | null;
  clienteNome: string | null;
  clienteSaldoDevedorAtual: number;
}

export interface PagamentoFaturamentoResponseDTO {
  faturamentoUltimos30Dias: number;
}

/**
 * Payload de entrada para atualizacao administrativa de pagamento (PUT /pagamentos/update/{id}).
 * Omite id, dataHora e clienteId, preservados pelo servidor (SEC-03).
 */
export interface PagamentoUpdateRequestDTO {
  valorTotal: number;
  formaPagamento: FormaPagamentoQuitacao;
}

/**
 * Criterios de ordenacao suportados na listagem de pagamentos (server-side via Pageable e local na busca).
 */
export type OrdenacaoPagamentos = 'data_desc' | 'valor_desc' | 'nome_asc';
