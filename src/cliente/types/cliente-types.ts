/**
 * Payload de endereco enviado no cadastro de cliente.
 */
export interface EnderecoRequestDTO {
  bairro: string;
  rua: string;
  numero: string;
  pontoReferencia?: string | null;
}

/**
 * Contrato de resposta de endereco retornado pelo backsgcrweb.
 */
export interface EnderecoResponseDTO {
  id: number;
  bairro: string;
  rua: string;
  numero: string;
  pontoReferencia: string | null;
}

/**
 * Payload de cadastro de cliente.
 * Omite id, saldoDevedor (SEC-03) e limiteCredito (ainda nao exposto no DTO do back-end).
 */
export interface ClienteRequestDTO {
  nome: string;
  telefone: string;
  ativo: boolean;
  endereco: EnderecoRequestDTO | null;
}

/**
 * Contrato de resposta de cliente retornado pelo backsgcrweb.
 */
export interface ClienteResponseDTO {
  id: number;
  nome: string;
  telefone: string;
  ativo: boolean;
  saldoDevedor: number;
  endereco: EnderecoResponseDTO | null;
}

/**
 * Estado controlado dos campos do formulário de cadastro/edição de cliente.
 */
export interface CamposFormularioCliente {
  nome: string;
  telefone: string;
  rua: string;
  numero: string;
  bairro: string;
  pontoReferencia: string;
}

/**
 * Opções de filtro rápido por situação financeira na listagem de clientes.
 */
export type FiltroSituacaoCliente = 'todos' | 'em_dia' | 'com_divida';

/**
 * Indicadores consolidados da carteira de clientes ativos (excluindo "Não Identificado").
 */
export interface ResumoCarteiraClientes {
  dividaTotalAtiva: number;
  totalClientesAtivos: number;
  totalClientesDevedores: number;
  taxaDevedoresPercentual: number;
}
