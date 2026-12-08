import {
  ehClienteNaoIdentificado,
  filtrarClientesDevedores,
  listarClientesAtivos,
} from '../../cliente/services/cliente-service.ts';
import { apiGet } from '../../infrastructure/api/api-client.ts';
import {
  listarPagamentosRecentes,
  obterFaturamentoUltimos30Dias,
} from '../../pagamento/services/pagamento-service.ts';
import { listarVendasRecentes } from '../../venda/services/venda-service.ts';
import type {
  AtividadeRecente,
  DadosPainelDashboard,
  DashboardResumoResponseDTO,
} from '../types/dashboard-types.ts';

/**
 * Busca os indicadores resumidos e alertas de estoque crítico do painel.
 */
export async function buscarResumoDashboard(): Promise<DashboardResumoResponseDTO> {
  return apiGet<DashboardResumoResponseDTO>('/dashboard/resumo');
}

/**
 * Carrega todos os dados do painel principal de forma concorrente (tech-spec 5.6).
 */
export async function carregarPainelDashboard(): Promise<DadosPainelDashboard> {
  const [
    resultadoResumo,
    resultadoFaturamento30d,
    resultadoClientesAtivos,
    resultadoVendas,
    resultadoPagamentos,
  ] = await Promise.allSettled([
    buscarResumoDashboard(),
    obterFaturamentoUltimos30Dias(),
    listarClientesAtivos(),
    listarVendasRecentes(5),
    listarPagamentosRecentes(5),
  ]);

  if (resultadoResumo.status === 'rejected') {
    throw resultadoResumo.reason;
  }

  const faturamentoUltimos30Dias =
    resultadoFaturamento30d.status === 'fulfilled'
      ? resultadoFaturamento30d.value.faturamentoUltimos30Dias
      : 0;

  const clientesAtivos =
    resultadoClientesAtivos.status === 'fulfilled'
      ? resultadoClientesAtivos.value.filter((cliente) => !ehClienteNaoIdentificado(cliente))
      : [];

  const maioresDevedores = filtrarClientesDevedores(clientesAtivos).slice(0, 5);

  const movimentacoes: AtividadeRecente[] = [];

  if (resultadoVendas.status === 'fulfilled') {
    for (const venda of resultadoVendas.value) {
      movimentacoes.push({
        chave: `venda-${venda.id}`,
        tipo: 'VENDA',
        idRegistro: venda.id,
        clienteNome: venda.clienteNome?.trim() || 'Não Identificado',
        valorTotal: venda.valorTotal,
        formaPagamento: venda.formaPagamento,
        dataHora: venda.dataHora,
        statusVenda: venda.statusVenda,
      });
    }
  }

  if (resultadoPagamentos.status === 'fulfilled') {
    for (const pagamento of resultadoPagamentos.value) {
      movimentacoes.push({
        chave: `pagamento-${pagamento.id}`,
        tipo: 'PAGAMENTO',
        idRegistro: pagamento.id,
        clienteNome: pagamento.clienteNome?.trim() || 'Cliente',
        valorTotal: pagamento.valorTotal,
        formaPagamento: pagamento.formaPagamento,
        dataHora: pagamento.dataHora,
      });
    }
  }

  const atividadesRecentes = movimentacoes
    .sort((a, b) => Date.parse(b.dataHora) - Date.parse(a.dataHora))
    .slice(0, 6);

  const falhouVendas = resultadoVendas.status === 'rejected';
  const falhouPagamentos = resultadoPagamentos.status === 'rejected';

  let avisoAtividadesRecentes: string | null = null;
  if (falhouVendas && falhouPagamentos) {
    avisoAtividadesRecentes =
      'Não foi possível carregar as movimentações recentes no momento.';
  } else if (falhouVendas) {
    avisoAtividadesRecentes =
      'Não foi possível carregar as vendas recentes. Exibindo apenas pagamentos.';
  } else if (falhouPagamentos) {
    avisoAtividadesRecentes =
      'Não foi possível carregar os pagamentos recentes. Exibindo apenas vendas.';
  }

  return {
    resumo: resultadoResumo.value,
    faturamentoUltimos30Dias,
    clientesAtivos,
    maioresDevedores,
    atividadesRecentes,
    avisoAtividadesRecentes,
  };
}
