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
