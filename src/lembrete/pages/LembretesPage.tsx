import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import type { PaginacaoControleProps } from '../../infrastructure/components/PaginacaoControle.tsx';
import type { PaginaResponseDTO } from '../../infrastructure/types/paginacao-types.ts';
import { extrairMensagemErroApi } from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/lembretes.css';
import {
  DispararLembreteModal,
  type ModoConclusaoLembrete,
} from '../components/DispararLembreteModal.tsx';
import { GradeKpisLembretes } from '../components/GradeKpisLembretes.tsx';
import { TabelaElegiveisLembrete } from '../components/TabelaElegiveisLembrete.tsx';
import { TabelaHistoricoLembretes } from '../components/TabelaHistoricoLembretes.tsx';
import { VisualizarLembreteModal } from '../components/VisualizarLembreteModal.tsx';
import {
  buscarLembretePorId,
  cancelarLembrete,
  dispararLembretePendente,
  listarElegiveisLembrete,
  listarLembretesPaginado,
} from '../services/lembrete-service.ts';
import type {
  ClienteElegivelLembreteDTO,
  FiltroStatusLembrete,
  LembreteResponseDTO,
} from '../types/lembrete-types.ts';

const TAMANHO_PAGINA = 10;
const DURACAO_TOAST_MS = 3500;

function normalizarTextoBusca(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function LembretesPage() {
  const [paginaElegiveis, definirPaginaElegiveis] =
    useState<PaginaResponseDTO<ClienteElegivelLembreteDTO> | null>(null);
  const [paginaHistorico, definirPaginaHistorico] =
    useState<PaginaResponseDTO<LembreteResponseDTO> | null>(null);

  const [indicePaginaElegiveis, definirIndicePaginaElegiveis] = useState<number>(0);
  const [indicePaginaHistorico, definirIndicePaginaHistorico] = useState<number>(0);
  const [filtroStatus, definirFiltroStatus] = useState<FiltroStatusLembrete>('TODOS');
  const [termoBusca, definirTermoBusca] = useState<string>('');

  const [carregandoInicial, definirCarregandoInicial] = useState<boolean>(true);
  const [carregandoElegiveis, definirCarregandoElegiveis] = useState<boolean>(false);
  const [carregandoHistorico, definirCarregandoHistorico] = useState<boolean>(false);
  const [erroGeral, definirErroGeral] = useState<string | null>(null);
  const [mensagemToast, definirMensagemToast] = useState<string | null>(null);
  const [processandoId, definirProcessandoId] = useState<number | null>(null);

  const [modalDisparoAberto, definirModalDisparoAberto] = useState<boolean>(false);
  const [clienteParaDisparo, definirClienteParaDisparo] =
    useState<ClienteElegivelLembreteDTO | null>(null);

  const [modalVisualizarAberto, definirModalVisualizarAberto] = useState<boolean>(false);
  const [lembreteVisualizado, definirLembreteVisualizado] =
    useState<LembreteResponseDTO | null>(null);
  const [carregandoDetalhe, definirCarregandoDetalhe] = useState<boolean>(false);
  const [erroDetalhe, definirErroDetalhe] = useState<string | null>(null);

  const montadoRef = useRef<boolean>(true);

  const exibirToast = useCallback((mensagem: string): void => {
    definirMensagemToast(mensagem);
    window.setTimeout(() => {
      if (montadoRef.current) {
        definirMensagemToast(null);
      }
    }, DURACAO_TOAST_MS);
  }, []);

  const carregarTudo = useCallback(
    async (
      pagElegiveis = indicePaginaElegiveis,
      pagHistorico = indicePaginaHistorico,
      statusAtual = filtroStatus
    ): Promise<void> => {
      definirErroGeral(null);
      definirCarregandoElegiveis(true);
      definirCarregandoHistorico(true);

      try {
        const [elegiveisResp, historicoResp] = await Promise.all([
          listarElegiveisLembrete(pagElegiveis, TAMANHO_PAGINA),
          listarLembretesPaginado(pagHistorico, TAMANHO_PAGINA, statusAtual),
        ]);

        if (!montadoRef.current) {
          return;
        }

        definirPaginaElegiveis(elegiveisResp);
        definirPaginaHistorico(historicoResp);
      } catch (erro: unknown) {
        if (!montadoRef.current) {
          return;
        }
        definirErroGeral(
          extrairMensagemErroApi(
            erro,
            'Não foi possível carregar os dados da Central de Lembretes.'
          )
        );
      } finally {
        if (montadoRef.current) {
          definirCarregandoInicial(false);
          definirCarregandoElegiveis(false);
          definirCarregandoHistorico(false);
        }
      }
    },
    [filtroStatus, indicePaginaElegiveis, indicePaginaHistorico]
  );

  useEffect(() => {
    montadoRef.current = true;
    void carregarTudo(0, 0, 'TODOS');
    return () => {
      montadoRef.current = false;
    };
    // Carga inicial única na montagem da página
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function mudarPaginaElegiveis(novaPagina: number): Promise<void> {
    definirIndicePaginaElegiveis(novaPagina);
    definirCarregandoElegiveis(true);
    definirErroGeral(null);
    try {
      const resposta = await listarElegiveisLembrete(novaPagina, TAMANHO_PAGINA);
      if (montadoRef.current) {
        definirPaginaElegiveis(resposta);
      }
    } catch (erro: unknown) {
      if (montadoRef.current) {
        definirErroGeral(
          extrairMensagemErroApi(erro, 'Erro ao paginar clientes elegíveis.')
        );
      }
    } finally {
      if (montadoRef.current) {
        definirCarregandoElegiveis(false);
      }
    }
  }

  async function carregarHistorico(
    novaPagina: number,
    novoStatus: FiltroStatusLembrete
  ): Promise<void> {
    definirCarregandoHistorico(true);
    definirErroGeral(null);
    try {
      const resposta = await listarLembretesPaginado(
        novaPagina,
        TAMANHO_PAGINA,
        novoStatus
      );
      if (montadoRef.current) {
        definirPaginaHistorico(resposta);
      }
    } catch (erro: unknown) {
      if (montadoRef.current) {
        definirErroGeral(
          extrairMensagemErroApi(erro, 'Erro ao carregar histórico de lembretes.')
        );
      }
    } finally {
      if (montadoRef.current) {
        definirCarregandoHistorico(false);
      }
    }
  }

  function lidarComMudancaFiltroStatus(novoStatus: FiltroStatusLembrete): void {
    definirFiltroStatus(novoStatus);
    definirIndicePaginaHistorico(0);
    void carregarHistorico(0, novoStatus);
  }

  function lidarComMudancaPaginaHistorico(novaPagina: number): void {
    definirIndicePaginaHistorico(novaPagina);
    void carregarHistorico(novaPagina, filtroStatus);
  }

  async function abrirVisualizacao(lembrete: LembreteResponseDTO): Promise<void> {
    definirLembreteVisualizado(lembrete);
    definirErroDetalhe(null);
    definirModalVisualizarAberto(true);
    definirCarregandoDetalhe(true);

    try {
      const detalhado = await buscarLembretePorId(lembrete.id);
      if (montadoRef.current) {
        definirLembreteVisualizado(detalhado);
      }
    } catch (erro: unknown) {
      if (montadoRef.current) {
        definirErroDetalhe(
          extrairMensagemErroApi(erro, 'Não foi possível atualizar os detalhes do lembrete.')
        );
      }
    } finally {
      if (montadoRef.current) {
        definirCarregandoDetalhe(false);
      }
    }
  }

  async function lidarComDispararPendente(lembrete: LembreteResponseDTO): Promise<void> {
    definirProcessandoId(lembrete.id);
    definirErroGeral(null);
    definirErroDetalhe(null);
    try {
      const atualizado = await dispararLembretePendente(lembrete.id);
      if (!montadoRef.current) {
        return;
      }
      if (lembreteVisualizado?.id === atualizado.id) {
        definirLembreteVisualizado(atualizado);
      }
      exibirToast(`Lembrete #${atualizado.id} disparado com sucesso.`);
      void carregarTudo(indicePaginaElegiveis, indicePaginaHistorico, filtroStatus);
    } catch (erro: unknown) {
      if (montadoRef.current) {
        const mensagem = extrairMensagemErroApi(
          erro,
          'Não foi possível disparar o lembrete pendente.'
        );
        definirErroGeral(mensagem);
        if (modalVisualizarAberto) {
          definirErroDetalhe(mensagem);
        }
      }
    } finally {
      if (montadoRef.current) {
        definirProcessandoId(null);
      }
    }
  }

  async function lidarComCancelarPendente(lembrete: LembreteResponseDTO): Promise<void> {
    definirProcessandoId(lembrete.id);
    definirErroGeral(null);
    definirErroDetalhe(null);
    try {
      const atualizado = await cancelarLembrete(lembrete.id);
      if (!montadoRef.current) {
        return;
      }
      if (lembreteVisualizado?.id === atualizado.id) {
        definirLembreteVisualizado(atualizado);
      }
      exibirToast(`Lembrete #${atualizado.id} cancelado.`);
      void carregarTudo(indicePaginaElegiveis, indicePaginaHistorico, filtroStatus);
    } catch (erro: unknown) {
      if (montadoRef.current) {
        const mensagem = extrairMensagemErroApi(
          erro,
          'Não foi possível cancelar o lembrete.'
        );
        definirErroGeral(mensagem);
        if (modalVisualizarAberto) {
          definirErroDetalhe(mensagem);
        }
      }
    } finally {
      if (montadoRef.current) {
        definirProcessandoId(null);
      }
    }
  }

  function abrirModalDisparo(cliente: ClienteElegivelLembreteDTO | null): void {
    definirClienteParaDisparo(cliente);
    definirModalDisparoAberto(true);
  }

  function lidarComSucessoDisparo(
    lembrete: LembreteResponseDTO,
    modo: ModoConclusaoLembrete
  ): void {
    exibirToast(
      modo === 'disparado'
        ? `Lembrete #${lembrete.id} disparado para ${lembrete.nomeCliente}.`
        : `Lembrete #${lembrete.id} salvo como pendente.`
    );
    void carregarTudo(indicePaginaElegiveis, indicePaginaHistorico, filtroStatus);
  }

  const elegiveis = paginaElegiveis?.content ?? [];
  const historicoBruto = paginaHistorico?.content ?? [];

  const historicoFiltrado = useMemo(() => {
    const termoNormalizado = normalizarTextoBusca(termoBusca);
    if (!termoNormalizado) {
      return historicoBruto;
    }
    return historicoBruto.filter((item) => {
      const nome = normalizarTextoBusca(item.nomeCliente);
      const mensagem = normalizarTextoBusca(item.mensagem);
      return (
        nome.includes(termoNormalizado) ||
        mensagem.includes(termoNormalizado) ||
        item.telefoneCliente.includes(termoBusca.trim())
      );
    });
  }, [historicoBruto, termoBusca]);

  const totalEnviados = useMemo(
    () => historicoBruto.filter((item) => item.status === 'ENVIADO').length,
    [historicoBruto]
  );
  const totalPendentes = useMemo(
    () => historicoBruto.filter((item) => item.status === 'PENDENTE').length,
    [historicoBruto]
  );
  const totalInadimplentes = useMemo(
    () => elegiveis.filter((item) => item.inadimplente).length,
    [elegiveis]
  );

  const paginacaoElegiveisProps: PaginacaoControleProps = {
    paginaAtual: paginaElegiveis?.number ?? 0,
    totalPaginas: paginaElegiveis?.totalPages ?? 0,
    totalElementos: paginaElegiveis?.totalElements ?? 0,
    primeiraPagina: paginaElegiveis?.first ?? true,
    ultimaPagina: paginaElegiveis?.last ?? true,
    carregando: carregandoElegiveis,
    aoMudarPagina: (novaPagina) => {
      void mudarPaginaElegiveis(novaPagina);
    },
  };

  const paginacaoHistoricoProps: PaginacaoControleProps = {
    paginaAtual: paginaHistorico?.number ?? 0,
    totalPaginas: paginaHistorico?.totalPages ?? 0,
    totalElementos: paginaHistorico?.totalElements ?? 0,
    primeiraPagina: paginaHistorico?.first ?? true,
    ultimaPagina: paginaHistorico?.last ?? true,
    carregando: carregandoHistorico,
    aoMudarPagina: lidarComMudancaPaginaHistorico,
  };

  return (
    <div className="lembrete-pagina">
      <header className="lembrete-cabecalho">
        <div>
          <h1 className="sgcr-headline-lg">Central de Lembretes</h1>
          <p className="lembrete-subtitulo">
            Acompanhe cobranças enviadas, clientes inadimplentes e dispare lembretes rápidos.
          </p>
        </div>

        <button
          type="button"
          className="sgcr-btn-primary"
          onClick={() => abrirModalDisparo(null)}
        >
          <i className="fa-solid fa-paper-plane" aria-hidden="true" />
          <span>Enviar Lembrete</span>
        </button>
      </header>

      {mensagemToast && (
        <div className="lembrete-toast" role="status" aria-live="polite">
          {mensagemToast}
        </div>
      )}

      {erroGeral && (
        <AlertaErro
          mensagem={erroGeral}
          aoTentarNovamente={() =>
            void carregarTudo(indicePaginaElegiveis, indicePaginaHistorico, filtroStatus)
          }
        />
      )}

      <GradeKpisLembretes
        totalEnviados={totalEnviados}
        totalPendentes={totalPendentes}
        totalInadimplentes={totalInadimplentes}
        totalElegiveis={paginaElegiveis?.totalElements ?? 0}
        carregando={carregandoInicial}
      />

      <TabelaElegiveisLembrete
        elegiveis={elegiveis}
        carregando={carregandoElegiveis}
        paginacao={paginacaoElegiveisProps}
        aoDispararParaCliente={(cliente) => abrirModalDisparo(cliente)}
      />

      <TabelaHistoricoLembretes
        lembretes={historicoFiltrado}
        carregando={carregandoHistorico}
        processandoId={processandoId}
        termoBusca={termoBusca}
        filtroStatus={filtroStatus}
        aoMudarTermoBusca={definirTermoBusca}
        aoMudarFiltroStatus={lidarComMudancaFiltroStatus}
        aoVisualizarLembrete={(item) => void abrirVisualizacao(item)}
        aoDispararPendente={(item) => void lidarComDispararPendente(item)}
        aoCancelarPendente={(item) => void lidarComCancelarPendente(item)}
        paginacao={paginacaoHistoricoProps}
      />

      <VisualizarLembreteModal
        aberto={modalVisualizarAberto}
        lembrete={lembreteVisualizado}
        carregando={carregandoDetalhe}
        processandoAcao={
          lembreteVisualizado !== null && processandoId === lembreteVisualizado.id
        }
        erro={erroDetalhe}
        aoRecarregar={() => {
          if (lembreteVisualizado) {
            void abrirVisualizacao(lembreteVisualizado);
          }
        }}
        aoFechar={() => definirModalVisualizarAberto(false)}
        aoDispararPendente={(item) => void lidarComDispararPendente(item)}
        aoCancelarPendente={(item) => void lidarComCancelarPendente(item)}
      />

      <DispararLembreteModal
        aberto={modalDisparoAberto}
        clientesElegiveis={elegiveis}
        clienteInicial={clienteParaDisparo}
        aoFechar={() => definirModalDisparoAberto(false)}
        aoConcluirSucesso={lidarComSucessoDisparo}
      />
    </div>
  );
}

export default LembretesPage;
