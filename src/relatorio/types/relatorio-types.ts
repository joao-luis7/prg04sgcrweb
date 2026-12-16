/**
 * Formas de pagamento retornadas nos agregados de relatório.
 */
export type FormaPagamentoRelatorio = 'DINHEIRO' | 'CARTAO' | 'PIX' | 'FIADO';

/**
 * Totalização de vendas por forma de pagamento no período.
 */
export interface FaturamentoFormaPagamentoDTO {
  formaPagamento: FormaPagamentoRelatorio;
  quantidadeVendas: number;
  valorTotal: number;
}

/**
 * Resumo financeiro consolidado retornado por GET /relatorios/resumo.
 */
export interface RelatorioResumoResponseDTO {
  dataInicio: string;
  dataFim: string;
  totalVendido: number;
  quantidadeVendas: number;
  ticketMedio: number;
  totalRecebidoFiado: number;
  lucroEstimado: number;
  faturamentoPorFormaPagamento: FaturamentoFormaPagamentoDTO[];
}

/**
 * Item do ranking retornado por GET /relatorios/produtos-mais-vendidos.
 */
export interface ProdutoMaisVendidoDTO {
  produtoId: number;
  nomeProduto: string;
  quantidadeVendida: number;
  totalFaturado: number;
}

/**
 * Cliente inadimplente retornado por GET /relatorios/inadimplencia.
 */
export interface InadimplenteRelatorioDTO {
  clienteId: number;
  nomeCliente: string;
  telefone: string;
  saldoDevedor: number;
  valorVencido: number;
  diasEmAtraso: number;
}

/**
 * Intervalo de datas no formato ISO local (YYYY-MM-DD).
 */
export interface FiltroPeriodoRelatorioDados {
  dataInicio: string;
  dataFim: string;
}

/**
 * Atalhos rápidos de período disponíveis no painel de relatórios.
 */
export type AtalhoPeriodoRelatorio =
  | 'HOJE'
  | 'SETE_DIAS'
  | 'TRINTA_DIAS'
  | 'MES_ATUAL';

/**
 * Pacote consolidado carregado em paralelo via Promise.all no Painel de Relatórios.
 */
export interface DadosPainelRelatorio {
  resumo: RelatorioResumoResponseDTO;
  produtosMaisVendidos: ProdutoMaisVendidoDTO[];
  inadimplentes: InadimplenteRelatorioDTO[];
}
