import type { ClienteResponseDTO } from '../../cliente/types/cliente-types.ts';
import type { ProdutoResponseDTO } from '../../produto/types/produto-types.ts';
import type { FormaPagamento, StatusVenda } from '../../venda/types/venda-types.ts';

export interface DashboardResumoResponseDTO {
  faturamentoDoDia: number;
  totalVendasDoDia: number;
  totalClientesAtivos: number;
  produtosComEstoqueBaixo: ProdutoResponseDTO[];
}

type TipoAtividadeRecente = 'VENDA' | 'PAGAMENTO';

export interface AtividadeRecente {
  chave: string;
  tipo: TipoAtividadeRecente;
  clienteNome: string;
  valorTotal: number;
  formaPagamento: FormaPagamento;
  dataHora: string;
  statusVenda?: StatusVenda;
}

export type TipoModalAcaoRapida = 'cliente' | 'venda' | 'pagamento' | 'produto';

export interface DadosPainelDashboard {
  resumo: DashboardResumoResponseDTO;
  faturamentoUltimos30Dias: number;
  clientesAtivos: ClienteResponseDTO[];
  maioresDevedores: ClienteResponseDTO[];
  atividadesRecentes: AtividadeRecente[];
  avisoAtividadesRecentes: string | null;
}
