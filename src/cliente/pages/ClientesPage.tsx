import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import type { PaginacaoControleProps } from '../../infrastructure/components/PaginacaoControle.tsx';
import type { PaginaResponseDTO } from '../../infrastructure/types/paginacao-types.ts';
import {
  extrairMensagemErroApi,
  formatarMoedaBRL,
} from '../../infrastructure/utils/formatadores.ts';
import { RegistrarPagamentoModal } from '../../pagamento/components/RegistrarPagamentoModal.tsx';
import { listarPagamentosPorCliente } from '../../pagamento/services/pagamento-service.ts';
import type { PagamentoResponseDTO } from '../../pagamento/types/pagamento-types.ts';
import { listarVendasPorCliente } from '../../venda/services/venda-service.ts';
import type { VendaResponseDTO } from '../../venda/types/venda-types.ts';
import '../assets/css/cliente.css';
import { BarraFiltrosClientes } from '../components/BarraFiltrosClientes.tsx';
import { CadastroClienteModal } from '../components/CadastroClienteModal.tsx';
import { GradeKpisClientes } from '../components/GradeKpisClientes.tsx';
import { HistoricoClienteModal } from '../components/HistoricoClienteModal.tsx';
import { InativarClienteModal } from '../components/InativarClienteModal.tsx';
import { TabelaClientes } from '../components/TabelaClientes.tsx';
import {
  buscarClientesPorNome,
  calcularResumoCarteiraClientes,
  filtrarClientesPorTermoESituacao,
  inativarCliente,
  listarClientesAtivos,
  listarClientesPaginado,
} from '../services/cliente-service.ts';
import type {
  ClienteResponseDTO,
  FiltroSituacaoCliente,
} from '../types/cliente-types.ts';

const TAMANHO_PAGINA = 10;

/**
 * Painel operacional de Gestão de Clientes (/clientes).
 */
export function ClientesPage() {
  const [paginaClientes, setPaginaClientes] =
    useState<PaginaResponseDTO<ClienteResponseDTO> | null>(null);
  const [clientesAtivos, setClientesAtivos] = useState<ClienteResponseDTO[]>([]);
  const [resultadosBuscaNome, setResultadosBuscaNome] = useState<
    ClienteResponseDTO[] | null
  >(null);
  const [paginaAtual, setPaginaAtual] = useState(0);
  const [paginaServidor, setPaginaServidor] = useState(0);
  const [termoBusca, setTermoBusca] = useState('');
  const [filtroSituacao, setFiltroSituacao] = useState<FiltroSituacaoCliente>('todos');
  const [carregandoLista, setCarregandoLista] = useState(true);
  const [carregandoBusca, setCarregandoBusca] = useState(false);
  const [erroCarregamento, setErroCarregamento] = useState<string | null>(null);
  const [erroBusca, setErroBusca] = useState<string | null>(null);
  const [mensagemToast, setMensagemToast] = useState<string | null>(null);
  const [versaoRecarga, setVersaoRecarga] = useState(0);

  const [clienteExpandidoId, setClienteExpandidoId] = useState<number | null>(null);
  const [pagamentosPorCliente, setPagamentosPorCliente] = useState<
    Record<number, PagamentoResponseDTO[]>
  >({});
  const [vendasPorCliente, setVendasPorCliente] = useState<
    Record<number, VendaResponseDTO[]>
  >({});
  const [carregandoPagamentosId, setCarregandoPagamentosId] = useState<number | null>(
    null
  );
  const [erroPagamentosPorCliente, setErroPagamentosPorCliente] = useState<
    Record<number, string | null>
  >({});

  const [modalCadastroAberto, setModalCadastroAberto] = useState(false);
  const [clienteEmEdicao, setClienteEmEdicao] = useState<ClienteResponseDTO | null>(null);
  const [clienteParaInativar, setClienteParaInativar] =
    useState<ClienteResponseDTO | null>(null);
  const [inativando, setInativando] = useState(false);
  const [erroInativacao, setErroInativacao] = useState<string | null>(null);
  const [clienteHistorico, setClienteHistorico] = useState<ClienteResponseDTO | null>(
    null
  );
  const [clienteIdParaPagamento, setClienteIdParaPagamento] = useState<number | null>(
    null
  );

  const idRequisicaoPainelRef = useRef(0);
  const idRequisicaoBuscaRef = useRef(0);
  const idRequisicaoPagamentosRef = useRef(0);

  const termoLimpo = termoBusca.trim();
  const buscaTextual = termoLimpo.length > 0 && !/^[\d\s()+-]+$/.test(termoLimpo);
  const modoFiltrado = termoLimpo.length > 0 || filtroSituacao !== 'todos';
  const modalPagamentoAberto = clienteIdParaPagamento !== null;

  const carregarPainel = useCallback(async (paginaAlvo: number): Promise<void> => {
    const idRequisicao = ++idRequisicaoPainelRef.current;
    setCarregandoLista(true);
    setErroCarregamento(null);

    try {
      const [paginaResposta, ativosResposta] = await Promise.all([
        listarClientesPaginado(paginaAlvo, TAMANHO_PAGINA),
        listarClientesAtivos(),
      ]);

      if (idRequisicao !== idRequisicaoPainelRef.current) {
        return;
      }

      setPaginaClientes(paginaResposta);
      setClientesAtivos(ativosResposta);
    } catch (erro: unknown) {
      if (idRequisicao !== idRequisicaoPainelRef.current) {
        return;
      }

      setErroCarregamento(
        extrairMensagemErroApi(
          erro,
          'Não foi possível carregar a lista de clientes.'
        )
      );
    } finally {
      if (idRequisicao === idRequisicaoPainelRef.current) {
        setCarregandoLista(false);
      }
    }
  }, []);

  useEffect(() => {
    void carregarPainel(paginaServidor);

    return () => {
      idRequisicaoPainelRef.current += 1;
    };
  }, [carregarPainel, paginaServidor]);

  useEffect(() => {
    return () => {
      idRequisicaoPagamentosRef.current += 1;
    };
  }, []);

  useEffect(() => {
    if (!buscaTextual) {
      idRequisicaoBuscaRef.current += 1;
      setResultadosBuscaNome(null);
      setCarregandoBusca(false);
      setErroBusca(null);
      return;
    }

    const idRequisicao = ++idRequisicaoBuscaRef.current;
    setCarregandoBusca(true);
    setErroBusca(null);

    const temporizador = window.setTimeout(() => {
      void (async () => {
        try {
          const encontrados = await buscarClientesPorNome(termoLimpo);
          if (idRequisicao !== idRequisicaoBuscaRef.current) {
            return;
          }

          setResultadosBuscaNome(encontrados);
          setErroBusca(null);
        } catch (erro: unknown) {
          if (idRequisicao !== idRequisicaoBuscaRef.current) {
            return;
          }

          setResultadosBuscaNome([]);
          setErroBusca(
            extrairMensagemErroApi(
              erro,
              'Não foi possível pesquisar os clientes pelo nome informado.'
            )
          );
        } finally {
          if (idRequisicao === idRequisicaoBuscaRef.current) {
            setCarregandoBusca(false);
          }
        }
      })();
    }, 300);

    return () => {
      idRequisicaoBuscaRef.current += 1;
      window.clearTimeout(temporizador);
    };
  }, [buscaTextual, termoLimpo, versaoRecarga]);

  useEffect(() => {
    if (!mensagemToast) {
      return;
    }

    const temporizador = window.setTimeout(() => {
      setMensagemToast(null);
    }, 3500);

    return () => {
      window.clearTimeout(temporizador);
    };
  }, [mensagemToast]);

  const resumoCarteira = useMemo(
    () => calcularResumoCarteiraClientes(clientesAtivos),
    [clientesAtivos]
  );

  const recarregarDadosAtuais = useCallback(
    (paginaAlvo: number = paginaServidor): void => {
      if (paginaAlvo !== paginaServidor) {
        setPaginaServidor(paginaAlvo);
      } else {
        void carregarPainel(paginaAlvo);
      }

      if (buscaTextual) {
        setVersaoRecarga((versao) => versao + 1);
      }
    },
    [buscaTextual, carregarPainel, paginaServidor]
  );

  const carregarPagamentosCliente = useCallback(
    async (idCliente: number, forcarRecarga = false): Promise<void> => {
      if (
        !forcarRecarga &&
        idCliente in pagamentosPorCliente &&
        idCliente in vendasPorCliente &&
        !erroPagamentosPorCliente[idCliente]
      ) {
        return;
      }

      const idRequisicao = ++idRequisicaoPagamentosRef.current;
      setCarregandoPagamentosId(idCliente);
      setErroPagamentosPorCliente((anterior) => ({
        ...anterior,
        [idCliente]: null,
      }));

      try {
        const [pagamentos, vendas] = await Promise.all([
          listarPagamentosPorCliente(idCliente),
          listarVendasPorCliente(idCliente),
        ]);
        if (idRequisicao !== idRequisicaoPagamentosRef.current) {
          return;
        }

        setPagamentosPorCliente((anterior) => ({
          ...anterior,
          [idCliente]: pagamentos,
        }));
        setVendasPorCliente((anterior) => ({
          ...anterior,
          [idCliente]: vendas,
        }));
      } catch (erro: unknown) {
        if (idRequisicao !== idRequisicaoPagamentosRef.current) {
          return;
        }

        setErroPagamentosPorCliente((anterior) => ({
          ...anterior,
          [idCliente]: extrairMensagemErroApi(
            erro,
            'Não foi possível carregar o histórico recente deste cliente.'
          ),
        }));
      } finally {
        if (idRequisicao === idRequisicaoPagamentosRef.current) {
          setCarregandoPagamentosId(null);
        }
      }
    },
    [erroPagamentosPorCliente, pagamentosPorCliente, vendasPorCliente]
  );

  const lidarComMudarPagina = useCallback(
    (novaPagina: number): void => {
      setPaginaAtual(novaPagina);
      setClienteExpandidoId(null);
      if (!modoFiltrado) {
        setPaginaServidor(novaPagina);
      }
    },
    [modoFiltrado]
  );

  function lidarComMudarTermoBusca(valor: string): void {
    setTermoBusca(valor);
    setPaginaAtual(0);
    setClienteExpandidoId(null);

    const proximoModoFiltrado =
      valor.trim().length > 0 || filtroSituacao !== 'todos';
    if (!proximoModoFiltrado && paginaServidor !== 0) {
      setPaginaServidor(0);
    }
  }

  function lidarComMudarFiltroSituacao(filtro: FiltroSituacaoCliente): void {
    setFiltroSituacao(filtro);
    setPaginaAtual(0);
    setClienteExpandidoId(null);

    const proximoModoFiltrado = termoLimpo.length > 0 || filtro !== 'todos';
    if (!proximoModoFiltrado && paginaServidor !== 0) {
      setPaginaServidor(0);
    }
  }

  const { clientesExibidos, paginacao } = useMemo<{
    clientesExibidos: ClienteResponseDTO[];
    paginacao: PaginacaoControleProps;
  }>(() => {
    if (!modoFiltrado) {
      return {
        clientesExibidos: paginaClientes?.content ?? [],
        paginacao: {
          paginaAtual: paginaClientes?.number ?? paginaAtual,
          totalPaginas: paginaClientes?.totalPages ?? 0,
          totalElementos: paginaClientes?.totalElements ?? 0,
          primeiraPagina: paginaClientes?.first ?? true,
          ultimaPagina: paginaClientes?.last ?? true,
          carregando: carregandoLista,
          aoMudarPagina: lidarComMudarPagina,
        },
      };
    }

    const baseFiltragem = buscaTextual
      ? (resultadosBuscaNome ?? [])
      : clientesAtivos;
    const filtrados = filtrarClientesPorTermoESituacao(
      baseFiltragem,
      termoBusca,
      filtroSituacao
    );

    const totalElementos = filtrados.length;
    const totalPaginas = Math.ceil(totalElementos / TAMANHO_PAGINA);
    const paginaSegura =
      totalPaginas > 0 ? Math.min(paginaAtual, totalPaginas - 1) : 0;
    const inicio = paginaSegura * TAMANHO_PAGINA;

    return {
      clientesExibidos: filtrados.slice(inicio, inicio + TAMANHO_PAGINA),
      paginacao: {
        paginaAtual: paginaSegura,
        totalPaginas,
        totalElementos,
        primeiraPagina: paginaSegura <= 0,
        ultimaPagina: paginaSegura >= totalPaginas - 1,
        carregando: carregandoLista || carregandoBusca,
        aoMudarPagina: lidarComMudarPagina,
      },
    };
  }, [
    buscaTextual,
    carregandoBusca,
    carregandoLista,
    clientesAtivos,
    filtroSituacao,
    lidarComMudarPagina,
    modoFiltrado,
    paginaAtual,
    paginaClientes,
    resultadosBuscaNome,
    termoBusca,
  ]);

  const clienteHistoricoAtual = useMemo(() => {
    if (!clienteHistorico) {
      return null;
    }

    return (
      clientesAtivos.find((item) => item.id === clienteHistorico.id) ??
      paginaClientes?.content.find((item) => item.id === clienteHistorico.id) ??
      clienteHistorico
    );
  }, [clienteHistorico, clientesAtivos, paginaClientes]);

  function abrirCadastroNovoCliente(): void {
    setClienteEmEdicao(null);
    setModalCadastroAberto(true);
  }

  function abrirEdicaoCliente(cliente: ClienteResponseDTO): void {
    setClienteEmEdicao(cliente);
    setModalCadastroAberto(true);
  }

  function fecharModalCadastro(): void {
    setModalCadastroAberto(false);
    setClienteEmEdicao(null);
  }

  function lidarComCadastrarSucesso(cliente: ClienteResponseDTO): void {
    setMensagemToast(`Cliente "${cliente.nome}" cadastrado com sucesso.`);
    recarregarDadosAtuais(modoFiltrado ? paginaServidor : paginaAtual);
  }

  function lidarComAtualizarSucesso(cliente: ClienteResponseDTO): void {
    setModalCadastroAberto(false);
    setClienteEmEdicao(null);
    setMensagemToast(`Dados de "${cliente.nome}" atualizados com sucesso.`);
    recarregarDadosAtuais(modoFiltrado ? paginaServidor : paginaAtual);
  }

  function lidarComSolicitarInativacao(cliente: ClienteResponseDTO): void {
    setModalCadastroAberto(false);
    setClienteEmEdicao(null);
    setErroInativacao(null);
    setClienteParaInativar(cliente);
  }

  function fecharModalInativacao(): void {
    if (inativando) {
      return;
    }
    setClienteParaInativar(null);
    setErroInativacao(null);
  }

  async function lidarComConfirmarInativacao(): Promise<void> {
    if (!clienteParaInativar || inativando) {
      return;
    }

    const cliente = clienteParaInativar;
    setInativando(true);
    setErroInativacao(null);

    try {
      await inativarCliente(cliente.id);

      setClienteParaInativar(null);
      setErroInativacao(null);

      if (clienteExpandidoId === cliente.id) {
        setClienteExpandidoId(null);
      }

      if (clienteHistorico?.id === cliente.id) {
        setClienteHistorico(null);
      }

      const deveRecuarPagina =
        paginaAtual > 0 &&
        (modoFiltrado
          ? clientesExibidos.length <= 1
          : Boolean(paginaClientes && paginaClientes.content.length <= 1));
      const proximaPagina = deveRecuarPagina ? paginaAtual - 1 : paginaAtual;

      setPaginaAtual(proximaPagina);
      recarregarDadosAtuais(modoFiltrado ? paginaServidor : proximaPagina);
      setMensagemToast(`Cliente "${cliente.nome}" inativado com sucesso.`);
    } catch (erro: unknown) {
      setErroInativacao(
        extrairMensagemErroApi(
          erro,
          'Não foi possível inativar o cliente. Tente novamente.'
        )
      );
    } finally {
      setInativando(false);
    }
  }

  function lidarComAlternarExpansao(cliente: ClienteResponseDTO): void {
    if (clienteExpandidoId === cliente.id) {
      setClienteExpandidoId(null);
      return;
    }

    setClienteExpandidoId(cliente.id);
    void carregarPagamentosCliente(cliente.id);
  }

  function lidarComAbrirHistoricoCompleto(cliente: ClienteResponseDTO): void {
    setClienteHistorico(cliente);
    void carregarPagamentosCliente(cliente.id);
  }

  function lidarComAtalhoPagamento(cliente: ClienteResponseDTO): void {
    setClienteHistorico(null);
    setClienteIdParaPagamento(cliente.id);
  }

  function lidarComRegistrarPagamentoSucesso(pagamento: PagamentoResponseDTO): void {
    setClienteIdParaPagamento(null);

    if (pagamento.clienteId !== null) {
      const idClientePago = pagamento.clienteId;
      setPagamentosPorCliente((anterior) => {
        if (!(idClientePago in anterior)) {
          return anterior;
        }
        const proximo = { ...anterior };
        delete proximo[idClientePago];
        return proximo;
      });
      setErroPagamentosPorCliente((anterior) => {
        if (!(idClientePago in anterior)) {
          return anterior;
        }
        const proximo = { ...anterior };
        delete proximo[idClientePago];
        return proximo;
      });

      if (clienteExpandidoId === idClientePago) {
        void carregarPagamentosCliente(idClientePago, true);
      }
    }

    setMensagemToast(
      `Pagamento de ${formatarMoedaBRL(pagamento.valorTotal)} registrado com sucesso.`
    );
    recarregarDadosAtuais(modoFiltrado ? paginaServidor : paginaAtual);
  }

  return (
    <div className="cliente-pagina">
      <header className="cliente-cabecalho">
        <div>
          <h1 className="sgcr-headline-lg">Gestão de Clientes</h1>
          <p className="sgcr-subtitle">
            Monitore saldos, pagamentos e o histórico dos seus clientes.
          </p>
        </div>

        <button
          type="button"
          className="sgcr-btn-primary"
          onClick={abrirCadastroNovoCliente}
        >
          <i className="fa-solid fa-user-plus" aria-hidden="true" />
          <span>Cadastrar Clientes</span>
        </button>
      </header>

      <AlertaErro
        mensagem={erroCarregamento ?? erroBusca}
        aoTentarNovamente={() => recarregarDadosAtuais()}
      />

      <GradeKpisClientes
        resumo={resumoCarteira}
        carregando={carregandoLista && paginaClientes === null}
      />

      <BarraFiltrosClientes
        termoBusca={termoBusca}
        filtroSituacao={filtroSituacao}
        aoMudarTermoBusca={lidarComMudarTermoBusca}
        aoMudarFiltroSituacao={lidarComMudarFiltroSituacao}
        desabilitado={carregandoLista && paginaClientes === null}
      />

      <TabelaClientes
        clientes={clientesExibidos}
        carregando={carregandoLista || carregandoBusca}
        clienteExpandidoId={clienteExpandidoId}
        pagamentosPorCliente={pagamentosPorCliente}
        vendasPorCliente={vendasPorCliente}
        carregandoPagamentosId={carregandoPagamentosId}
        erroPagamentosPorCliente={erroPagamentosPorCliente}
        aoAlternarExpansao={lidarComAlternarExpansao}
        aoEditarCliente={abrirEdicaoCliente}
        aoAbrirHistoricoCompleto={lidarComAbrirHistoricoCompleto}
        aoRecarregarPagamentosCliente={(cliente) =>
          void carregarPagamentosCliente(cliente.id, true)
        }
        paginacao={paginacao}
        possuiFiltroAtivo={modoFiltrado}
        aoCadastrarNovo={abrirCadastroNovoCliente}
      />

      {mensagemToast && (
        <div className="cliente-toast" role="status" aria-live="polite">
          <i className="fa-solid fa-circle-check" aria-hidden="true" />
          <span>{mensagemToast}</span>
        </div>
      )}

      <CadastroClienteModal
        aberto={modalCadastroAberto}
        aoFechar={fecharModalCadastro}
        aoCadastrarSucesso={lidarComCadastrarSucesso}
        clienteParaEdicao={clienteEmEdicao}
        aoAtualizarSucesso={lidarComAtualizarSucesso}
        aoSolicitarInativacao={lidarComSolicitarInativacao}
      />

      <InativarClienteModal
        aberto={clienteParaInativar !== null}
        cliente={clienteParaInativar}
        inativando={inativando}
        erro={erroInativacao}
        aoFechar={fecharModalInativacao}
        aoConfirmar={() => void lidarComConfirmarInativacao()}
      />

      <HistoricoClienteModal
        aberto={clienteHistoricoAtual !== null}
        cliente={clienteHistoricoAtual}
        pagamentos={
          clienteHistoricoAtual
            ? (pagamentosPorCliente[clienteHistoricoAtual.id] ?? [])
            : []
        }
        vendas={
          clienteHistoricoAtual
            ? (vendasPorCliente[clienteHistoricoAtual.id] ?? [])
            : []
        }
        carregando={
          clienteHistoricoAtual !== null &&
          carregandoPagamentosId === clienteHistoricoAtual.id
        }
        erro={
          clienteHistoricoAtual
            ? (erroPagamentosPorCliente[clienteHistoricoAtual.id] ?? null)
            : null
        }
        aoRecarregar={() => {
          if (clienteHistoricoAtual) {
            void carregarPagamentosCliente(clienteHistoricoAtual.id, true);
          }
        }}
        aoFechar={() => setClienteHistorico(null)}
        aoRegistrarPagamento={lidarComAtalhoPagamento}
      />

      {modalPagamentoAberto && (
        <RegistrarPagamentoModal
          aberto={modalPagamentoAberto}
          clienteIdInicial={clienteIdParaPagamento}
          aoFechar={() => setClienteIdParaPagamento(null)}
          aoRegistrarSucesso={lidarComRegistrarPagamentoSucesso}
        />
      )}
    </div>
  );
}

export default ClientesPage;
