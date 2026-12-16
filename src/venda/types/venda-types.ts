export type FormaPagamento = 'DINHEIRO' | 'CARTAO' | 'PIX' | 'FIADO';

export type StatusVenda = 'ABERTA' | 'FINALIZADA' | 'CANCELADA';

export const ROTULOS_FORMA_PAGAMENTO: Record<FormaPagamento, string> = {
  DINHEIRO: 'Dinheiro',
  CARTAO: 'Cartão',
  PIX: 'PIX',
  FIADO: 'Fiado',
};

export const FORMAS_PAGAMENTO = Object.keys(ROTULOS_FORMA_PAGAMENTO) as FormaPagamento[];

export const ROTULOS_STATUS_VENDA: Record<StatusVenda, string> = {
  ABERTA: 'Aberta',
  FINALIZADA: 'Finalizada',
  CANCELADA: 'Cancelada',
};

/**
 * Critérios de ordenação server-side suportados em GET /vendas/findall (Pageable).
 */
export type OrdenacaoVendas = 'data_desc' | 'valor_desc' | 'nome_asc';

export interface ItemVendaRequestDTO {
  produtoId: number;
  quantidade: number;
}

export interface ItemVendaResponseDTO {
  id: number;
  produtoId: number | null;
  produtoNome: string | null;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
}

/**
 * Payload de criacao de venda.
 * Omite precoUnitario, subtotal, valorTotal, dataHora e statusVenda (SEC-03).
 */
export interface VendaRequestDTO {
  clienteId: number | null;
  formaPagamento: FormaPagamento;
  itens: ItemVendaRequestDTO[];
}

export interface VendaResponseDTO {
  id: number;
  dataHora: string;
  valorTotal: number;
  clienteId: number | null;
  clienteNome: string | null;
  statusVenda: StatusVenda;
  formaPagamento: FormaPagamento;
  itens: ItemVendaResponseDTO[];
}
