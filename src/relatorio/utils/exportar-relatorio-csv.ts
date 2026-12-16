import {
  formatarMoedaBRL,
  formatarTelefoneBR,
} from '../../infrastructure/utils/formatadores.ts';
import { obterRotuloFormaPagamento } from '../services/relatorio-service.ts';
import type {
  AtalhoPeriodoRelatorio,
  DadosPainelRelatorio,
  FiltroPeriodoRelatorioDados,
} from '../types/relatorio-types.ts';

const PREFIXO_BOM_UTF8 = '\uFEFF';
const SEPARADOR_CSV = ';';

/**
 * Formata uma instância Date para YYYY-MM-DD usando o fuso horário local.
 */
export function formatarDataLocalIso(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

/**
 * Converte uma data ISO (YYYY-MM-DD) para DD/MM/YYYY sem deslocamento de fuso.
 */
export function formatarDataIsoCurtaBR(dataIso: string): string {
  const partes = dataIso.trim().split('-');
  if (partes.length !== 3) {
    return dataIso || '—';
  }
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

/**
 * Calcula o intervalo [dataInicio, dataFim] correspondente a um atalho rápido.
 */
export function obterPeriodoPorAtalho(
  atalho: AtalhoPeriodoRelatorio,
  referencia: Date = new Date()
): FiltroPeriodoRelatorioDados {
  const fim = new Date(
    referencia.getFullYear(),
    referencia.getMonth(),
    referencia.getDate()
  );
  const inicio = new Date(fim);

  if (atalho === 'SETE_DIAS') {
    inicio.setDate(fim.getDate() - 6);
  } else if (atalho === 'TRINTA_DIAS') {
    inicio.setDate(fim.getDate() - 29);
  } else if (atalho === 'MES_ATUAL') {
    inicio.setDate(1);
  }

  return {
    dataInicio: formatarDataLocalIso(inicio),
    dataFim: formatarDataLocalIso(fim),
  };
}

/**
 * Valida o intervalo de datas antes do envio à API.
 */
export function validarPeriodoRelatorio(
  periodo: FiltroPeriodoRelatorioDados
): string | null {
  const inicio = periodo.dataInicio.trim();
  const fim = periodo.dataFim.trim();

  if (!inicio || !fim) {
    return 'Informe a data inicial e a data final do período.';
  }

  if (inicio > fim) {
    return 'A data inicial não pode ser posterior à data final.';
  }

  return null;
}

function escaparCelulaCsv(valor: string | number): string {
  const textoBruto = String(valor ?? '');
  const textoSeguro =
    typeof valor === 'string' && /^[=+\-@\t\r]/.test(textoBruto)
      ? `'${textoBruto}`
      : textoBruto;

  if (
    textoSeguro.includes(SEPARADOR_CSV) ||
    textoSeguro.includes('"') ||
    textoSeguro.includes('\n') ||
    textoSeguro.includes('\r')
  ) {
    return `"${textoSeguro.replace(/"/g, '""')}"`;
  }

  return textoSeguro;
}

function montarLinhaCsv(colunas: Array<string | number>): string {
  return colunas.map(escaparCelulaCsv).join(SEPARADOR_CSV);
}

/**
 * Monta o conteúdo CSV completo (separador ';', compatível com Excel PT-BR).
 */
export function gerarConteudoCsvRelatorio(dados: DadosPainelRelatorio): string {
  const { resumo, produtosMaisVendidos, inadimplentes } = dados;
  const linhas: string[] = [];

  linhas.push(montarLinhaCsv(['RELATÓRIO ANALÍTICO SGCR']));
  linhas.push(
    montarLinhaCsv([
      'Período',
      `${formatarDataIsoCurtaBR(resumo.dataInicio)} a ${formatarDataIsoCurtaBR(resumo.dataFim)}`,
    ])
  );
  linhas.push('');

  linhas.push(montarLinhaCsv(['RESUMO FINANCEIRO']));
  linhas.push(montarLinhaCsv(['Indicador', 'Valor']));
  linhas.push(montarLinhaCsv(['Total Vendido', formatarMoedaBRL(resumo.totalVendido)]));
  linhas.push(montarLinhaCsv(['Quantidade de Vendas', resumo.quantidadeVendas]));
  linhas.push(montarLinhaCsv(['Ticket Médio', formatarMoedaBRL(resumo.ticketMedio)]));
  linhas.push(
    montarLinhaCsv(['Total Recebido (Fiado)', formatarMoedaBRL(resumo.totalRecebidoFiado)])
  );
  linhas.push(montarLinhaCsv(['Lucro Estimado', formatarMoedaBRL(resumo.lucroEstimado)]));
  linhas.push('');

  linhas.push(montarLinhaCsv(['FATURAMENTO POR FORMA DE PAGAMENTO']));
  linhas.push(montarLinhaCsv(['Forma de Pagamento', 'Quantidade de Vendas', 'Valor Total']));
  if (resumo.faturamentoPorFormaPagamento.length === 0) {
    linhas.push(montarLinhaCsv(['Sem movimentações no período', 0, formatarMoedaBRL(0)]));
  } else {
    for (const item of resumo.faturamentoPorFormaPagamento) {
      linhas.push(
        montarLinhaCsv([
          obterRotuloFormaPagamento(item.formaPagamento),
          item.quantidadeVendas,
          formatarMoedaBRL(item.valorTotal),
        ])
      );
    }
  }
  linhas.push('');

  linhas.push(montarLinhaCsv(['PRODUTOS MAIS VENDIDOS']));
  linhas.push(montarLinhaCsv(['Posição', 'Produto', 'Quantidade Vendida', 'Total Faturado']));
  if (produtosMaisVendidos.length === 0) {
    linhas.push(montarLinhaCsv(['—', 'Nenhum produto vendido no período', 0, formatarMoedaBRL(0)]));
  } else {
    produtosMaisVendidos.forEach((produto, indice) => {
      linhas.push(
        montarLinhaCsv([
          `${indice + 1}º`,
          produto.nomeProduto,
          produto.quantidadeVendida,
          formatarMoedaBRL(produto.totalFaturado),
        ])
      );
    });
  }
  linhas.push('');

  linhas.push(montarLinhaCsv(['INADIMPLÊNCIA NO PERÍODO']));
  linhas.push(
    montarLinhaCsv([
      'Cliente',
      'Telefone',
      'Saldo Devedor',
      'Valor Vencido',
      'Dias em Atraso',
    ])
  );
  if (inadimplentes.length === 0) {
    linhas.push(
      montarLinhaCsv([
        'Nenhum cliente inadimplente encontrado',
        '—',
        formatarMoedaBRL(0),
        formatarMoedaBRL(0),
        0,
      ])
    );
  } else {
    for (const cliente of inadimplentes) {
      linhas.push(
        montarLinhaCsv([
          cliente.nomeCliente,
          formatarTelefoneBR(cliente.telefone),
          formatarMoedaBRL(cliente.saldoDevedor),
          formatarMoedaBRL(cliente.valorVencido),
          cliente.diasEmAtraso,
        ])
      );
    }
  }

  return linhas.join('\r\n');
}

/**
 * Dispara o download do arquivo relatorio-sgcr-<dataInicio>-a-<dataFim>.csv em UTF-8 com BOM.
 */
export function exportarRelatorioCsv(dados: DadosPainelRelatorio): void {
  const conteudo = `${PREFIXO_BOM_UTF8}${gerarConteudoCsvRelatorio(dados)}`;
  const blob = new Blob([conteudo], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `relatorio-sgcr-${dados.resumo.dataInicio}-a-${dados.resumo.dataFim}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
