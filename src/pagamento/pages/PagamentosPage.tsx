import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../../auth/context/AuthContext.tsx';
import { listarClientesAtivos } from '../../cliente/services/cliente-service.ts';
import type { ClienteResponseDTO } from '../../cliente/types/cliente-types.ts';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import type { PaginacaoControleProps } from '../../infrastructure/components/PaginacaoControle.tsx';
import type { PaginaResponseDTO } from '../../infrastructure/types/paginacao-types.ts';
import {
  extrairDigitosTelefone,
  extrairMensagemErroApi,
  formatarMoedaBRL,
} from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/pagamento.css';
import { DeletarPagamentoModal } from '../components/DeletarPagamentoModal.tsx';
import { EditarPagamentoModal } from '../components/EditarPagamentoModal.tsx';
import { RegistrarPagamentoModal } from '../components/RegistrarPagamentoModal.tsx';
import { ResumoEFiltrosPagamentos } from '../components/ResumoEFiltrosPagamentos.tsx';
import { TabelaPagamentos } from '../components/TabelaPagamentos.tsx';
import { VisualizarPagamentoModal } from '../components/VisualizarPagamentoModal.tsx';
import {
  buscarPagamentoPorId,
  deletarPagamento,
  listarPagamentosPaginado,
  listarPagamentosPorCliente,
  obterFaturamentoUltimos30Dias,
  ordenarPagamentosLocalmente,
} from '../services/pagamento-service.ts';
import type {
  OrdenacaoPagamentos,
  PagamentoResponseDTO,
} from '../types/pagamento-types.ts';

const TAMANHO_PAGINA = 10;
const DURACAO_TOAST_MS = 3500;

function normalizarTextoBusca(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function filtrarClientesPorTermo(
  clientes: ClienteResponseDTO[],
  termo: string
): ClienteResponseDTO[] {
  const termoNormalizado = normalizarTextoBusca(termo);
  const digitosTermo = extrairDigitosTelefone(termo);

  return clientes.filter((cliente) => {
    const nomeNormalizado = normalizarTextoBusca(cliente.nome);
    if (termoNormalizado.length > 0 && nomeNormalizado.includes(termoNormalizado)) {
      return true;
    }

    if (digitosTermo.length > 0) {
      const digitosCliente = extrairDigitosTelefone(cliente.telefone ?? '');
      if (digitosCliente.includes(digitosTermo)) {
        return true;
      }
    }

    return false;
  });
}

/**
 * Painel operacional de controle, consulta, registro e gestão administrativa de pagamentos (/pagamentos).
 */
export function PagamentosPage() {
  const { funcionario } = useAuth();
  const podeGerenciarAdministrativo = funcionario?.perfil === 'ADMIN';

  const [paginaDados, setPaginaDados] =
    useState<PaginaResponseDTO<PagamentoResponseDTO> | null>(null);
  const [paginaServidor, setPaginaServidor] = useState(0);
  const [paginaAtual, setPaginaAtual] = useState(0);

  const [faturamentoUltimos30Dias, setFaturamentoUltimos30Dias] = useState<number | null>(
    null
  );
  const [carregandoFaturamento, setCarregandoFaturamento] = useState(true);
  const [clientesAtivos, setClientesAtivos] = useState<ClienteResponseDTO[] | null>(null);

  const [carregandoPainel, setCarregandoPainel] = useState(true);
  const [erroCarregamento, setErroCarregamento] = useState<string | null>(null);

  const [termoBusca, setTermoBusca] = useState('');
  const [termoAplicado, setTermoAplicado] = useState('');
  const [ordenacaoSelecionada, setOrdenacaoSelecionada] =
    useState<OrdenacaoPagamentos>('data_desc');
  const [ordenacaoAplicada, setOrdenacaoAplicada] =
    useState<OrdenacaoPagamentos>('data_desc');

  const [resultadosBusca, setResultadosBusca] = useState<PagamentoResponseDTO[]>([]);
  const [carregandoBusca, setCarregandoBusca] = useState(false);
  const [erroBusca, setErroBusca] = useState<string | null>(null);

  const [mensagemToast, setMensagemToast] = useState<string | null>(null);

  const [modalRegistrarAberto, setModalRegistrarAberto] = useState(false);

  const [modalVisualizarAberto, setModalVisualizarAberto] = useState(false);
  const [pagamentoVisualizar, setPagamentoVisualizar] =
    useState<PagamentoResponseDTO | null>(null);
  const [carregandoDetalheVisualizar, setCarregandoDetalheVisualizar] = useState(false);
  const [erroDetalheVisualizar, setErroDetalheVisualizar] = useState<string | null>(null);
  const [detalheVisualizarFresco, setDetalheVisualizarFresco] = useState(false);

  const [modalEditarAberto, setModalEditarAberto] = useState(false);
  const [pagamentoEditar, setPagamentoEditar] = useState<PagamentoResponseDTO | null>(null);
  const [carregandoDetalheEditar, setCarregandoDetalheEditar] = useState(false);
  const [erroDetalheEditar, setErroDetalheEditar] = useState<string | null>(null);
  const [pagamentoRetentarEdicao, setPagamentoRetentarEdicao] =
    useState<PagamentoResponseDTO | null>(null);

  const [modalDeletarAberto, setModalDeletarAberto] = useState(false);
  const [pagamentoDeletar, setPagamentoDeletar] = useState<PagamentoResponseDTO | null>(
    null
  );
  const [deletando, setDeletando] = useState(false);
  const [erroExclusao, setErroExclusao] = useState<string | null>(null);

  const montadoRef = useRef(true);
  const idRequisicaoPainelRef = useRef(0);
  const idRequisicaoBuscaRef = useRef(0);
  const idRequisicaoDetalheRef = useRef(0);
  const timeoutToastRef = useRef<number | null>(null);
  const termoAplicadoRef = useRef('');
  termoAplicadoRef.current = termoAplicado;

  const exibirToast = useCallback((mensagem: string): void => {
    if (timeoutToastRef.current !== null) {
      window.clearTimeout(timeoutToastRef.current);
    }

    setMensagemToast(mensagem);
    timeoutToastRef.current = window.setTimeout(() => {
      if (montadoRef.current) {
        setMensagemToast(null);
      }
      timeoutToastRef.current = null;
    }, DURACAO_TOAST_MS);
  }, []);

  const carregarPainel = useCallback(
    async (
      paginaAlvo: number,
      ordenacaoAlvo: OrdenacaoPagamentos,
      silencioso = false
    ): Promise<void> => {
      const idRequisicao = ++idRequisicaoPainelRef.current;

      setCarregandoPainel(true);
      if (!silencioso) {
        setCarregandoFaturamento(true);
      }
      setErroCarregamento(null);

      const [resultadoPagamentos, resultadoFaturamento, resultadoClientes] =
        await Promise.allSettled([
          listarPagamentosPaginado(paginaAlvo, TAMANHO_PAGINA, ordenacaoAlvo),
          obterFaturamentoUltimos30Dias(),
          listarClientesAtivos(),
        ]);

      if (idRequisicao !== idRequisicaoPainelRef.current || !montadoRef.current) {
        return;
      }

      if (resultadoPagamentos.status === 'fulfilled') {
        setPaginaDados(resultadoPagamentos.value);
        setPaginaServidor(resultadoPagamentos.value.number);
        if (termoAplicadoRef.current === '') {
          setPaginaAtual(resultadoPagamentos.value.number);
        }
      } else {
        setErroCarregamento(
          extrairMensagemErroApi(
            resultadoPagamentos.reason,
            'Não foi possível carregar a listagem de pagamentos.'
          )
        );
      }

      if (resultadoFaturamento.status === 'fulfilled') {
        setFaturamentoUltimos30Dias(resultadoFaturamento.value.faturamentoUltimos30Dias);
      } else {
        setFaturamentoUltimos30Dias(null);
      }
      setCarregandoFaturamento(false);

      if (resultadoClientes.status === 'fulfilled') {
        setClientesAtivos(resultadoClientes.value);
      }

      setCarregandoPainel(false);
    },
    []
  );

  const carregarPaginaServidor = useCallback(
    async (paginaAlvo: number, ordenacaoAlvo: OrdenacaoPagamentos): Promise<void> => {
      const idRequisicao = ++idRequisicaoPainelRef.current;
      setCarregandoPainel(true);
      setErroCarregamento(null);

      try {
        const resposta = await listarPagamentosPaginado(
          paginaAlvo,
          TAMANHO_PAGINA,
          ordenacaoAlvo
        );
        if (idRequisicao !== idRequisicaoPainelRef.current || !montadoRef.current) {
          return;
        }

        setPaginaDados(resposta);
        setPaginaServidor(resposta.number);
        if (termoAplicadoRef.current === '') {
          setPaginaAtual(resposta.number);
        }
      } catch (erro: unknown) {
        if (idRequisicao !== idRequisicaoPainelRef.current || !montadoRef.current) {
          return;
        }
        setErroCarregamento(
          extrairMensagemErroApi(
            erro,
            'Não foi possível carregar a listagem de pagamentos.'
          )
        );
      } finally {
        if (idRequisicao === idRequisicaoPainelRef.current && montadoRef.current) {
          setCarregandoPainel(false);
        }
      }
    },
    []
  );

  const executarBuscaPorCliente = useCallback(
    async (
      termo: string,
      ordenacao: OrdenacaoPagamentos,
      clientesDisponiveis?: ClienteResponseDTO[] | null
    ): Promise<void> => {
      const idBusca = ++idRequisicaoBuscaRef.current;
      setCarregandoBusca(true);
      setErroBusca(null);

      try {
        let baseClientes =
          clientesDisponiveis !== undefined ? clientesDisponiveis : clientesAtivos;

        if (baseClientes === null) {
          baseClientes = await listarClientesAtivos();
          if (idBusca !== idRequisicaoBuscaRef.current || !montadoRef.current) {
            return;
          }
          setClientesAtivos(baseClientes);
        }

        const clientesCasados = filtrarClientesPorTermo(baseClientes, termo);
        if (clientesCasados.length === 0) {
          setResultadosBusca([]);
          return;
        }

        const listasPagamentos = await Promise.all(
          clientesCasados.map((cliente) => listarPagamentosPorCliente(cliente.id))
        );

        if (idBusca !== idRequisicaoBuscaRef.current || !montadoRef.current) {
          return;
        }

        const mapaPorId = new Map<number, PagamentoResponseDTO>();
        for (const lista of listasPagamentos) {
          for (const item of lista) {
            mapaPorId.set(item.id, item);
          }
        }

        const ordenados = ordenarPagamentosLocalmente(
          Array.from(mapaPorId.values()),
          ordenacao
        );
        setResultadosBusca(ordenados);
      } catch (erro: unknown) {
        if (idBusca !== idRequisicaoBuscaRef.current || !montadoRef.current) {
          return;
        }
        setResultadosBusca([]);
        setErroBusca(
          extrairMensagemErroApi(
            erro,
            'Não foi possível concluir a busca de pagamentos por cliente.'
          )
        );
      } finally {
        if (idBusca === idRequisicaoBuscaRef.current && montadoRef.current) {
          setCarregandoBusca(false);
        }
      }
    },
    [clientesAtivos]
  );

  useEffect(() => {
    montadoRef.current = true;
    void carregarPainel(0, 'data_desc');

    return () => {
      montadoRef.current = false;
      idRequisicaoPainelRef.current += 1;
      idRequisicaoBuscaRef.current += 1;
      idRequisicaoDetalheRef.current += 1;
      if (timeoutToastRef.current !== null) {
        window.clearTimeout(timeoutToastRef.current);
        timeoutToastRef.current = null;
      }
    };
  }, [carregarPainel]);

  const mapaTelefonePorClienteId = useMemo(() => {
    const mapa = new Map<number, string>();
    if (clientesAtivos) {
      for (const cliente of clientesAtivos) {
        mapa.set(cliente.id, cliente.telefone);
      }
    }
    return mapa;
  }, [clientesAtivos]);

  const emModoBusca = termoAplicado !== '';

  const pagamentosExibidos = useMemo(() => {
    if (!emModoBusca) {
      return paginaDados?.content ?? [];
    }

    const totalElementos = resultadosBusca.length;
    const totalPaginas =
      totalElementos === 0 ? 0 : Math.ceil(totalElementos / TAMANHO_PAGINA);
    const paginaSegura =
      totalPaginas === 0 ? 0 : Math.min(Math.max(paginaAtual, 0), totalPaginas - 1);
    const inicio = paginaSegura * TAMANHO_PAGINA;
    return resultadosBusca.slice(inicio, inicio + TAMANHO_PAGINA);
  }, [emModoBusca, paginaDados, resultadosBusca, paginaAtual]);

  const paginacaoProps: PaginacaoControleProps = useMemo(() => {
    if (emModoBusca) {
      const totalElementos = resultadosBusca.length;
      const totalPaginas =
        totalElementos === 0 ? 0 : Math.ceil(totalElementos / TAMANHO_PAGINA);
      const paginaSegura =
        totalPaginas === 0 ? 0 : Math.min(Math.max(paginaAtual, 0), totalPaginas - 1);

      return {
        paginaAtual: paginaSegura,
        totalPaginas,
        totalElementos,
        primeiraPagina: paginaSegura <= 0,
        ultimaPagina: totalPaginas === 0 || paginaSegura >= totalPaginas - 1,
        carregando: carregandoBusca,
        aoMudarPagina: (novaPagina) => setPaginaAtual(novaPagina),
      };
    }

    const totalElementos = paginaDados?.totalElements ?? 0;
    const totalPaginas = paginaDados?.totalPages ?? 0;
    const paginaSegura = paginaDados?.number ?? paginaServidor;

    return {
      paginaAtual: paginaSegura,
      totalPaginas,
      totalElementos,
      primeiraPagina: paginaDados?.first ?? paginaSegura <= 0,
      ultimaPagina:
        paginaDados?.last ?? (totalPaginas === 0 || paginaSegura >= totalPaginas - 1),
      carregando: carregandoPainel,
      aoMudarPagina: (novaPagina) => {
        setPaginaServidor(novaPagina);
        setPaginaAtual(novaPagina);
        void carregarPaginaServidor(novaPagina, ordenacaoAplicada);
      },
    };
  }, [
    emModoBusca,
    resultadosBusca.length,
    paginaAtual,
    carregandoBusca,
    paginaDados,
    paginaServidor,
    carregandoPainel,
    carregarPaginaServidor,
    ordenacaoAplicada,
  ]);

  const recarregarAposMutacao = useCallback(
    async (paginaAlvoServidor: number): Promise<void> => {
      if (termoAplicadoRef.current === '') {
        await carregarPainel(paginaAlvoServidor, ordenacaoAplicada, true);
        return;
      }

      const [resultadoFaturamento, resultadoClientes] = await Promise.allSettled([
        obterFaturamentoUltimos30Dias(),
        listarClientesAtivos(),
      ]);

      if (!montadoRef.current) {
        return;
      }

      if (resultadoFaturamento.status === 'fulfilled') {
        setFaturamentoUltimos30Dias(resultadoFaturamento.value.faturamentoUltimos30Dias);
      } else {
        setFaturamentoUltimos30Dias(null);
      }
      setCarregandoFaturamento(false);

      const proximosClientes =
        resultadoClientes.status === 'fulfilled'
          ? resultadoClientes.value
          : clientesAtivos;
      if (resultadoClientes.status === 'fulfilled') {
        setClientesAtivos(resultadoClientes.value);
      }

      await executarBuscaPorCliente(
        termoAplicadoRef.current,
        ordenacaoAplicada,
        proximosClientes
      );
    },
    [carregarPainel, ordenacaoAplicada, clientesAtivos, executarBuscaPorCliente]
  );

  function lidarComAplicarFiltros(): void {
    const termoLimpo = termoBusca.trim();
    setTermoAplicado(termoLimpo);
    setOrdenacaoAplicada(ordenacaoSelecionada);
    setPaginaAtual(0);
    setPaginaServidor(0);
    setErroBusca(null);

    if (termoLimpo === '') {
      idRequisicaoBuscaRef.current += 1;
      setResultadosBusca([]);
      setCarregandoBusca(false);
      void carregarPaginaServidor(0, ordenacaoSelecionada);
      return;
    }

    void executarBuscaPorCliente(termoLimpo, ordenacaoSelecionada);
  }

  function lidarComLimparBusca(): void {
    idRequisicaoBuscaRef.current += 1;
    setTermoBusca('');
    setTermoAplicado('');
    setResultadosBusca([]);
    setCarregandoBusca(false);
    setErroBusca(null);
    setPaginaAtual(0);
    setPaginaServidor(0);
    void carregarPaginaServidor(0, ordenacaoAplicada);
  }

  const carregarDetalheVisualizar = useCallback(async (idPagamento: number): Promise<void> => {
    const idRequisicao = ++idRequisicaoDetalheRef.current;
    setCarregandoDetalheVisualizar(true);
    setErroDetalheVisualizar(null);
    setDetalheVisualizarFresco(false);

    try {
      const pagamentoAtualizado = await buscarPagamentoPorId(idPagamento);
      if (idRequisicao !== idRequisicaoDetalheRef.current || !montadoRef.current) {
        return;
      }

      setPagamentoVisualizar(pagamentoAtualizado);
      setDetalheVisualizarFresco(true);
    } catch (erro: unknown) {
      if (idRequisicao !== idRequisicaoDetalheRef.current || !montadoRef.current) {
        return;
      }

      setErroDetalheVisualizar(
        extrairMensagemErroApi(
          erro,
          'Não foi possível carregar os detalhes atualizados do pagamento.'
        )
      );
    } finally {
      if (idRequisicao === idRequisicaoDetalheRef.current && montadoRef.current) {
        setCarregandoDetalheVisualizar(false);
      }
    }
  }, []);

  function lidarComAbrirVisualizar(pagamento: PagamentoResponseDTO): void {
    setPagamentoVisualizar(pagamento);
    setErroDetalheVisualizar(null);
    setDetalheVisualizarFresco(false);
    setModalVisualizarAberto(true);
    void carregarDetalheVisualizar(pagamento.id);
  }

  function lidarComFecharVisualizar(): void {
    idRequisicaoDetalheRef.current += 1;
    setModalVisualizarAberto(false);
    setPagamentoVisualizar(null);
    setCarregandoDetalheVisualizar(false);
    setErroDetalheVisualizar(null);
    setDetalheVisualizarFresco(false);
  }

  async function lidarComAbrirEditarDaTabela(
    pagamento: PagamentoResponseDTO
  ): Promise<void> {
    if (!podeGerenciarAdministrativo) {
      return;
    }

    const idRequisicao = ++idRequisicaoDetalheRef.current;
    setPagamentoEditar(pagamento);
    setCarregandoDetalheEditar(true);
    setErroDetalheEditar(null);
    setPagamentoRetentarEdicao(null);
    setModalEditarAberto(true);

    try {
      const pagamentoAtualizado = await buscarPagamentoPorId(pagamento.id);
      if (idRequisicao !== idRequisicaoDetalheRef.current || !montadoRef.current) {
        return;
      }
      setPagamentoEditar(pagamentoAtualizado);
    } catch (erro: unknown) {
      if (idRequisicao !== idRequisicaoDetalheRef.current || !montadoRef.current) {
        return;
      }
      setModalEditarAberto(false);
      setPagamentoEditar(null);
      setPagamentoRetentarEdicao(pagamento);
      setErroDetalheEditar(
        extrairMensagemErroApi(
          erro,
          'Não foi possível carregar os dados atualizados do pagamento para edição.'
        )
      );
    } finally {
      if (idRequisicao === idRequisicaoDetalheRef.current && montadoRef.current) {
        setCarregandoDetalheEditar(false);
      }
    }
  }

  function lidarComSolicitarEdicaoDoVisualizar(pagamento: PagamentoResponseDTO): void {
    if (!podeGerenciarAdministrativo) {
      return;
    }

    const jaFresco = detalheVisualizarFresco && erroDetalheVisualizar === null;
    lidarComFecharVisualizar();

    if (jaFresco) {
      setErroDetalheEditar(null);
      setPagamentoRetentarEdicao(null);
      setPagamentoEditar(pagamento);
      setCarregandoDetalheEditar(false);
      setModalEditarAberto(true);
      return;
    }

    void lidarComAbrirEditarDaTabela(pagamento);
  }

  function lidarComFecharEditar(): void {
    idRequisicaoDetalheRef.current += 1;
    setModalEditarAberto(false);
    setPagamentoEditar(null);
    setCarregandoDetalheEditar(false);
  }

  function lidarComSolicitarExclusao(pagamento: PagamentoResponseDTO): void {
    if (!podeGerenciarAdministrativo) {
      return;
    }

    setErroExclusao(null);
    setPagamentoDeletar(pagamento);
    setModalDeletarAberto(true);
  }

  function lidarComSolicitarExclusaoDoVisualizar(
    pagamento: PagamentoResponseDTO
  ): void {
    if (!podeGerenciarAdministrativo) {
      return;
    }

    lidarComFecharVisualizar();
    setErroExclusao(null);
    setPagamentoDeletar(pagamento);
    setModalDeletarAberto(true);
  }

  function lidarComFecharDeletar(): void {
    if (deletando) {
      return;
    }
    setModalDeletarAberto(false);
    setPagamentoDeletar(null);
    setErroExclusao(null);
  }

  async function lidarComConfirmarExclusao(): Promise<void> {
    if (!podeGerenciarAdministrativo || !pagamentoDeletar || deletando) {
      return;
    }

    setDeletando(true);
    setErroExclusao(null);

    try {
      await deletarPagamento(pagamentoDeletar.id);
      if (!montadoRef.current) {
        return;
      }

      const valorFormatado = formatarMoedaBRL(pagamentoDeletar.valorTotal);
      setModalDeletarAberto(false);
      setPagamentoDeletar(null);
      exibirToast(
        `Pagamento de ${valorFormatado} excluído e saldo do cliente restaurado.`
      );

      const recuarPagina = paginaAtual > 0 && pagamentosExibidos.length === 1;
      if (emModoBusca) {
        const proximaPagina = recuarPagina ? paginaAtual - 1 : paginaAtual;
        setPaginaAtual(proximaPagina);
        await recarregarAposMutacao(paginaServidor);
      } else {
        const proximaPagina = recuarPagina ? paginaAtual - 1 : paginaAtual;
        setPaginaAtual(proximaPagina);
        setPaginaServidor(proximaPagina);
        await recarregarAposMutacao(proximaPagina);
      }
    } catch (erro: unknown) {
      if (!montadoRef.current) {
        return;
      }
      setErroExclusao(
        extrairMensagemErroApi(
          erro,
          'Não foi possível excluir o pagamento. Tente novamente.'
        )
      );
    } finally {
      if (montadoRef.current) {
        setDeletando(false);
      }
    }
  }

  function lidarComRegistroSucesso(pagamento: PagamentoResponseDTO): void {
    exibirToast(
      `Pagamento de ${formatarMoedaBRL(pagamento.valorTotal)} registrado com sucesso!`
    );
    void recarregarAposMutacao(paginaServidor);
  }

  function lidarComAtualizacaoSucesso(pagamentoAtualizado: PagamentoResponseDTO): void {
    exibirToast(
      `Pagamento #${pagamentoAtualizado.id} atualizado para ${formatarMoedaBRL(
        pagamentoAtualizado.valorTotal
      )}.`
    );
    void recarregarAposMutacao(paginaServidor);
  }

  const carregandoTabela = emModoBusca ? carregandoBusca : carregandoPainel;

  const telefoneClienteVisualizar =
    pagamentoVisualizar?.clienteId !== null &&
    pagamentoVisualizar?.clienteId !== undefined
      ? (mapaTelefonePorClienteId.get(pagamentoVisualizar.clienteId) ?? null)
      : null;

  return (
    <div className="pagamento-pagina">
      <header className="pagamento-cabecalho">
        <div>
          <h1 className="sgcr-headline-lg">Controle de pagamentos</h1>
          <p className="sgcr-subtitle">
            Gerencie todos os pagamentos registrados e acompanhe recebimentos por método.
          </p>
        </div>

        <button
          type="button"
          className="sgcr-btn-primary"
          onClick={() => setModalRegistrarAberto(true)}
        >
          <i className="fa-solid fa-plus" aria-hidden="true" />
          <span>Registrar Pagamento</span>
        </button>
      </header>

      <AlertaErro
        mensagem={!emModoBusca ? erroCarregamento : null}
        aoTentarNovamente={() => void carregarPainel(paginaServidor, ordenacaoAplicada)}
      />

      <AlertaErro
        mensagem={emModoBusca ? erroBusca : null}
        aoTentarNovamente={() =>
          void executarBuscaPorCliente(termoAplicado, ordenacaoAplicada)
        }
      />

      <AlertaErro
        mensagem={erroDetalheEditar}
        aoTentarNovamente={
          pagamentoRetentarEdicao
            ? () => void lidarComAbrirEditarDaTabela(pagamentoRetentarEdicao)
            : undefined
        }
      />

      <ResumoEFiltrosPagamentos
        faturamentoUltimos30Dias={faturamentoUltimos30Dias}
        carregandoFaturamento={carregandoFaturamento}
        termoBusca={termoBusca}
        ordenacaoSelecionada={ordenacaoSelecionada}
        aoMudarTermoBusca={setTermoBusca}
        aoLimparBusca={lidarComLimparBusca}
        aoMudarOrdenacao={setOrdenacaoSelecionada}
        aoAplicarFiltros={lidarComAplicarFiltros}
        desabilitado={carregandoTabela}
      />

      <TabelaPagamentos
        pagamentos={pagamentosExibidos}
        carregando={carregandoTabela}
        podeGerenciarAdministrativo={podeGerenciarAdministrativo}
        aoVisualizarPagamento={lidarComAbrirVisualizar}
        aoEditarPagamento={(pagamento) => void lidarComAbrirEditarDaTabela(pagamento)}
        aoSolicitarExclusao={lidarComSolicitarExclusao}
        paginacao={paginacaoProps}
        possuiFiltroAtivo={emModoBusca}
        aoRegistrarNovo={() => setModalRegistrarAberto(true)}
      />

      {mensagemToast && (
        <div className="pagamento-toast" role="status" aria-live="polite">
          <i className="fa-solid fa-circle-check" aria-hidden="true" />
          <span>{mensagemToast}</span>
        </div>
      )}

      {modalRegistrarAberto && (
        <RegistrarPagamentoModal
          aberto
          aoFechar={() => setModalRegistrarAberto(false)}
          aoRegistrarSucesso={lidarComRegistroSucesso}
        />
      )}

      <VisualizarPagamentoModal
        aberto={modalVisualizarAberto}
        pagamento={pagamentoVisualizar}
        telefoneCliente={telefoneClienteVisualizar}
        carregando={carregandoDetalheVisualizar}
        erro={erroDetalheVisualizar}
        podeGerenciarAdministrativo={podeGerenciarAdministrativo}
        aoRecarregar={() => {
          if (pagamentoVisualizar) {
            void carregarDetalheVisualizar(pagamentoVisualizar.id);
          }
        }}
        aoFechar={lidarComFecharVisualizar}
        aoSolicitarEdicao={
          podeGerenciarAdministrativo ? lidarComSolicitarEdicaoDoVisualizar : undefined
        }
        aoSolicitarExclusao={
          podeGerenciarAdministrativo ? lidarComSolicitarExclusaoDoVisualizar : undefined
        }
      />

      {podeGerenciarAdministrativo && (
        <>
          <EditarPagamentoModal
            aberto={modalEditarAberto}
            pagamento={pagamentoEditar}
            carregandoDados={carregandoDetalheEditar}
            aoFechar={lidarComFecharEditar}
            aoAtualizarSucesso={lidarComAtualizacaoSucesso}
          />

          <DeletarPagamentoModal
            aberto={modalDeletarAberto}
            pagamento={pagamentoDeletar}
            deletando={deletando}
            erro={erroExclusao}
            aoFechar={lidarComFecharDeletar}
            aoConfirmar={() => void lidarComConfirmarExclusao()}
          />
        </>
      )}
    </div>
  );
}

export default PagamentosPage;
