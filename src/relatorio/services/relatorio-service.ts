import { apiGet } from '../../infrastructure/api/api-client.ts';
import type {
  DadosPainelRelatorio,
  FiltroPeriodoRelatorioDados,
  FormaPagamentoRelatorio,
  InadimplenteRelatorioDTO,
  ProdutoMaisVendidoDTO,
  RelatorioResumoResponseDTO,
} from '../types/relatorio-types.ts';

export const LIMITE_PADRAO_PRODUTOS_MAIS_VENDIDOS = 10;

const ROTULOS_FORMA_PAGAMENTO: Record<FormaPagamentoRelatorio, string> = {
  PIX: 'Pix',
  DINHEIRO: 'Dinheiro',
  CARTAO: 'Cartão',
  FIADO: 'Fiado',
};

export function obterRotuloFormaPagamento(forma: FormaPagamentoRelatorio): string {
  return ROTULOS_FORMA_PAGAMENTO[forma] ?? forma;
}

export async function buscarResumoRelatorio(
  periodo: FiltroPeriodoRelatorioDados
): Promise<RelatorioResumoResponseDTO> {
  return apiGet<RelatorioResumoResponseDTO>('/relatorios/resumo', {
    params: {
      dataInicio: periodo.dataInicio,
      dataFim: periodo.dataFim,
    },
  });
}

export async function buscarProdutosMaisVendidos(
  periodo: FiltroPeriodoRelatorioDados,
  limite = LIMITE_PADRAO_PRODUTOS_MAIS_VENDIDOS
): Promise<ProdutoMaisVendidoDTO[]> {
  const limiteNormalizado = Math.min(Math.max(Math.trunc(limite), 1), 50);
  const resposta = await apiGet<ProdutoMaisVendidoDTO[]>(
    '/relatorios/produtos-mais-vendidos',
    {
      params: {
        dataInicio: periodo.dataInicio,
        dataFim: periodo.dataFim,
        limite: limiteNormalizado,
      },
    }
  );
  return Array.isArray(resposta) ? resposta : [];
}

export async function buscarInadimplenciaRelatorio(
  periodo: FiltroPeriodoRelatorioDados
): Promise<InadimplenteRelatorioDTO[]> {
  const resposta = await apiGet<InadimplenteRelatorioDTO[]>(
    '/relatorios/inadimplencia',
    {
      params: {
        dataInicio: periodo.dataInicio,
        dataFim: periodo.dataFim,
      },
    }
  );
  return Array.isArray(resposta) ? resposta : [];
}

/**
 * Carrega resumo, ranking de produtos e inadimplência em paralelo via Promise.all.
 */
export async function carregarPainelRelatorio(
  periodo: FiltroPeriodoRelatorioDados,
  limiteProdutos = LIMITE_PADRAO_PRODUTOS_MAIS_VENDIDOS
): Promise<DadosPainelRelatorio> {
  const [resumo, produtosMaisVendidos, inadimplentes] = await Promise.all([
    buscarResumoRelatorio(periodo),
    buscarProdutosMaisVendidos(periodo, limiteProdutos),
    buscarInadimplenciaRelatorio(periodo),
  ]);

  return {
    resumo: {
      ...resumo,
      faturamentoPorFormaPagamento: Array.isArray(resumo.faturamentoPorFormaPagamento)
        ? resumo.faturamentoPorFormaPagamento
        : [],
    },
    produtosMaisVendidos,
    inadimplentes,
  };
}
