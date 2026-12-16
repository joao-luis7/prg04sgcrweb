import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { extrairMensagemErroApi } from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/relatorios.css';
import { FiltroPeriodoRelatorio } from '../components/FiltroPeriodoRelatorio.tsx';
import { GradeKpisRelatorio } from '../components/GradeKpisRelatorio.tsx';
import { TabelaFormasPagamento } from '../components/TabelaFormasPagamento.tsx';
import { TabelaInadimplenciaRelatorio } from '../components/TabelaInadimplenciaRelatorio.tsx';
import { TabelaProdutosMaisVendidos } from '../components/TabelaProdutosMaisVendidos.tsx';
import { carregarPainelRelatorio } from '../services/relatorio-service.ts';
import type {
  AtalhoPeriodoRelatorio,
  DadosPainelRelatorio,
  FiltroPeriodoRelatorioDados,
} from '../types/relatorio-types.ts';
import {
  exportarRelatorioCsv,
  formatarDataIsoCurtaBR,
  obterPeriodoPorAtalho,
  validarPeriodoRelatorio,
} from '../utils/exportar-relatorio-csv.ts';

/**
 * Painel de Relatórios Gerenciais por período (/relatorios — exclusivo ADMIN).
 */
export function RelatoriosPage() {
  const [periodo, definirPeriodo] = useState<FiltroPeriodoRelatorioDados>(() =>
    obterPeriodoPorAtalho('TRINTA_DIAS')
  );
  const [atalhoAtivo, definirAtalhoAtivo] = useState<AtalhoPeriodoRelatorio | null>(
    'TRINTA_DIAS'
  );
  const [dados, definirDados] = useState<DadosPainelRelatorio | null>(null);
  const [carregando, definirCarregando] = useState<boolean>(true);
  const [erroValidacao, definirErroValidacao] = useState<string | null>(null);
  const [erroApi, definirErroApi] = useState<string | null>(null);

  const montadoRef = useRef<boolean>(true);
  const requisicaoAtualRef = useRef<number>(0);
  const periodoInicialRef = useRef<FiltroPeriodoRelatorioDados>(periodo);

  const carregarRelatorios = useCallback(
    async (periodoConsulta: FiltroPeriodoRelatorioDados): Promise<void> => {
      const mensagemValidacao = validarPeriodoRelatorio(periodoConsulta);
      if (mensagemValidacao) {
        definirErroValidacao(mensagemValidacao);
        return;
      }

      const idRequisicao = requisicaoAtualRef.current + 1;
      requisicaoAtualRef.current = idRequisicao;

      definirErroValidacao(null);
      definirErroApi(null);
      definirCarregando(true);

      try {
        const resultado = await carregarPainelRelatorio(periodoConsulta);
        if (!montadoRef.current || requisicaoAtualRef.current !== idRequisicao) {
          return;
        }
        definirDados(resultado);
      } catch (erro: unknown) {
        if (!montadoRef.current || requisicaoAtualRef.current !== idRequisicao) {
          return;
        }
        definirErroApi(
          extrairMensagemErroApi(
            erro,
            'Não foi possível carregar os relatórios para o período selecionado.'
          )
        );
      } finally {
        if (montadoRef.current && requisicaoAtualRef.current === idRequisicao) {
          definirCarregando(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    montadoRef.current = true;
    void carregarRelatorios(periodoInicialRef.current);

    return () => {
      montadoRef.current = false;
    };
  }, [carregarRelatorios]);

  function lidarComMudancaDataInicio(valor: string): void {
    definirAtalhoAtivo(null);
    definirErroValidacao(null);
    definirErroApi(null);
    definirPeriodo((anterior) => ({ ...anterior, dataInicio: valor }));
  }

  function lidarComMudancaDataFim(valor: string): void {
    definirAtalhoAtivo(null);
    definirErroValidacao(null);
    definirErroApi(null);
    definirPeriodo((anterior) => ({ ...anterior, dataFim: valor }));
  }

  function lidarComSelecaoAtalho(atalho: AtalhoPeriodoRelatorio): void {
    const novoPeriodo = obterPeriodoPorAtalho(atalho);
    definirAtalhoAtivo(atalho);
    definirPeriodo(novoPeriodo);
    void carregarRelatorios(novoPeriodo);
  }

  function lidarComExportacaoCsv(): void {
    if (!dados) {
      return;
    }
    exportarRelatorioCsv(dados);
  }

  function lidarComImpressao(): void {
    window.print();
  }

  const metricasDerivadas = useMemo(() => {
    const formas = dados?.resumo.faturamentoPorFormaPagamento ?? [];
    const inadimplentes = dados?.inadimplentes ?? [];

    let novoFiadoGerado = 0;
    let vendasAVista = 0;

    for (const item of formas) {
      if (item.formaPagamento === 'FIADO') {
        novoFiadoGerado += item.valorTotal;
      } else {
        vendasAVista += item.valorTotal;
      }
    }

    const totalVencido = inadimplentes.reduce(
      (acumulado, cliente) => acumulado + cliente.valorVencido,
      0
    );

    return {
      novoFiadoGerado,
      vendasAVista,
      totalVencido,
      quantidadeInadimplentes: inadimplentes.length,
    };
  }, [dados]);

  const periodoExibicao = dados
    ? `${formatarDataIsoCurtaBR(dados.resumo.dataInicio)} a ${formatarDataIsoCurtaBR(dados.resumo.dataFim)}`
    : `${formatarDataIsoCurtaBR(periodo.dataInicio)} a ${formatarDataIsoCurtaBR(periodo.dataFim)}`;

  return (
    <div className="relatorio-pagina">
      <FiltroPeriodoRelatorio
        periodo={periodo}
        periodoExibicao={periodoExibicao}
        atalhoAtivo={atalhoAtivo}
        erroValidacao={erroValidacao}
        carregando={carregando}
        possuiDados={dados !== null}
        aoMudarDataInicio={lidarComMudancaDataInicio}
        aoMudarDataFim={lidarComMudancaDataFim}
        aoSelecionarAtalho={lidarComSelecaoAtalho}
        aoAplicarFiltro={() => void carregarRelatorios(periodo)}
        aoExportarCsv={lidarComExportacaoCsv}
        aoImprimir={lidarComImpressao}
      />

      {erroApi && (
        <AlertaErro
          mensagem={erroApi}
          aoTentarNovamente={() => void carregarRelatorios(periodo)}
        />
      )}

      <GradeKpisRelatorio
        resumo={dados?.resumo ?? null}
        vendasAVista={metricasDerivadas.vendasAVista}
        totalVencido={metricasDerivadas.totalVencido}
        quantidadeInadimplentes={metricasDerivadas.quantidadeInadimplentes}
        carregando={carregando}
      />

      <TabelaInadimplenciaRelatorio
        inadimplentes={dados?.inadimplentes ?? []}
        novoFiadoGerado={metricasDerivadas.novoFiadoGerado}
        fiadoRecebido={dados?.resumo.totalRecebidoFiado ?? 0}
        carregando={carregando}
      />

      <TabelaFormasPagamento
        itens={dados?.resumo.faturamentoPorFormaPagamento ?? []}
        totalVendido={dados?.resumo.totalVendido ?? 0}
        carregando={carregando}
      />

      <TabelaProdutosMaisVendidos
        produtos={dados?.produtosMaisVendidos ?? []}
        carregando={carregando}
      />
    </div>
  );
}

export default RelatoriosPage;
