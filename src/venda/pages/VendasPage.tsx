import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext.tsx';
import {
  calcularResumoCarteiraClientes,
  listarClientesAtivos,
} from '../../cliente/services/cliente-service.ts';
import type { ClienteResponseDTO } from '../../cliente/types/cliente-types.ts';
import { buscarResumoDashboard } from '../../dashboard/services/dashboard-service.ts';
import type { DashboardResumoResponseDTO } from '../../dashboard/types/dashboard-types.ts';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import type { PaginacaoControleProps } from '../../infrastructure/components/PaginacaoControle.tsx';
import type { PaginaResponseDTO } from '../../infrastructure/types/paginacao-types.ts';
import {
  extrairMensagemErroApi,
  formatarMoedaBRL,
} from '../../infrastructure/utils/formatadores.ts';
import { RegistrarPagamentoModal } from '../../pagamento/components/RegistrarPagamentoModal.tsx';
import type { PagamentoResponseDTO } from '../../pagamento/types/pagamento-types.ts';
import '../assets/css/venda.css';
import { BarraOrdenacaoVendas } from '../components/BarraOrdenacaoVendas.tsx';
import { ExcluirVendaModal } from '../components/ExcluirVendaModal.tsx';
import { GradeKpisVendas } from '../components/GradeKpisVendas.tsx';
import { TabelaVendas } from '../components/TabelaVendas.tsx';
import { VisualizarVendaModal } from '../components/VisualizarVendaModal.tsx';
import {
  buscarVendaPorId,
  cancelarVenda,
  listarVendasPaginado,
} from '../services/venda-service.ts';
import type { OrdenacaoVendas, VendaResponseDTO } from '../types/venda-types.ts';

const TAMANHO_PAGINA = 10;
const DURACAO_TOAST_MS = 3500;

/**
 * Painel operacional de vendas (/vendas): KPIs reais, ordenação server-side,
 * tabela paginada e cancelamento transacional restrito a ADMIN (SEC-02 / DOM-05).
 */
export function VendasPage() {
  const { funcionario } = useAuth();
  const navigate = useNavigate();
  const podeCancelarVenda = funcionario?.perfil === 'ADMIN';

  const [paginaDados, setPaginaDados] =
    useState<PaginaResponseDTO<VendaResponseDTO> | null>(null);
  const [paginaServidor, setPaginaServidor] = useState(0);
  const [ordenacaoSelecionada, setOrdenacaoSelecionada] =
    useState<OrdenacaoVendas>('data_desc');
  const [ordenacaoAplicada, setOrdenacaoAplicada] =
    useState<OrdenacaoVendas>('data_desc');

  const [resumo, setResumo] = useState<DashboardResumoResponseDTO | null>(null);
  const [clientesAtivos, setClientesAtivos] = useState<ClienteResponseDTO[] | null>(
    null
  );

  const [carregandoPainel, setCarregandoPainel] = useState(true);
  const [erroCarregamento, setErroCarregamento] = useState<string | null>(null);

  const [mensagemToast, setMensagemToast] = useState<string | null>(null);

  const [modalVisualizarAberto, setModalVisualizarAberto] = useState(false);
  const [vendaVisualizar, setVendaVisualizar] =
    useState<VendaResponseDTO | null>(null);
  const [carregandoDetalhe, setCarregandoDetalhe] = useState(false);
  const [erroDetalhe, setErroDetalhe] = useState<string | null>(null);

  const [modalExcluirAberto, setModalExcluirAberto] = useState(false);
  const [vendaExcluir, setVendaExcluir] = useState<VendaResponseDTO | null>(null);
  const [cancelando, setCancelando] = useState(false);
  const [erroExclusao, setErroExclusao] = useState<string | null>(null);

  const [modalPagamentoAberto, setModalPagamentoAberto] = useState(false);
  const [clienteIdPagamento, setClienteIdPagamento] = useState<number | null>(null);

  const montadoRef = useRef(true);
  const idRequisicaoPainelRef = useRef(0);
  const idRequisicaoDetalheRef = useRef(0);
  const timeoutToastRef = useRef<number | null>(null);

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
      ordenacaoAlvo: OrdenacaoVendas
    ): Promise<void> => {
      const idRequisicao = ++idRequisicaoPainelRef.current;

      setCarregandoPainel(true);
      setErroCarregamento(null);

      const [resultadoVendas, resultadoResumo, resultadoClientes] =
        await Promise.allSettled([
          listarVendasPaginado(paginaAlvo, TAMANHO_PAGINA, ordenacaoAlvo),
          buscarResumoDashboard(),
          listarClientesAtivos(),
        ]);

      if (idRequisicao !== idRequisicaoPainelRef.current || !montadoRef.current) {
        return;
      }

      if (resultadoVendas.status === 'fulfilled') {
        setPaginaDados(resultadoVendas.value);
        setPaginaServidor(resultadoVendas.value.number);
      } else {
        setErroCarregamento(
          extrairMensagemErroApi(
            resultadoVendas.reason,
            'Não foi possível carregar a listagem de vendas.'
          )
        );
      }

      setResumo(
        resultadoResumo.status === 'fulfilled' ? resultadoResumo.value : null
      );
      setClientesAtivos(
        resultadoClientes.status === 'fulfilled'
          ? resultadoClientes.value
          : null
      );
      setCarregandoPainel(false);
    },
    []
  );

  useEffect(() => {
    montadoRef.current = true;
    void carregarPainel(0, 'data_desc');

    return () => {
      montadoRef.current = false;
      idRequisicaoPainelRef.current += 1;
      idRequisicaoDetalheRef.current += 1;
      if (timeoutToastRef.current !== null) {
        window.clearTimeout(timeoutToastRef.current);
        timeoutToastRef.current = null;
      }
    };
  }, [carregarPainel]);

  const mapaClientesPorId = useMemo(() => {
    const mapa = new Map<number, ClienteResponseDTO>();
    for (const cliente of clientesAtivos ?? []) {
      mapa.set(cliente.id, cliente);
    }
    return mapa;
  }, [clientesAtivos]);

  const resumoCarteira = useMemo(
    () =>
      clientesAtivos === null
        ? null
        : calcularResumoCarteiraClientes(clientesAtivos),
    [clientesAtivos]
  );

  const carregarDetalhe = useCallback(async (idVenda: number): Promise<void> => {
    const idRequisicao = ++idRequisicaoDetalheRef.current;

    setCarregandoDetalhe(true);
    setErroDetalhe(null);

    try {
      const vendaAtualizada = await buscarVendaPorId(idVenda);
      if (idRequisicao !== idRequisicaoDetalheRef.current || !montadoRef.current) {
        return;
      }
      setVendaVisualizar(vendaAtualizada);
    } catch (erro: unknown) {
      if (idRequisicao !== idRequisicaoDetalheRef.current || !montadoRef.current) {
        return;
      }
      setErroDetalhe(
        extrairMensagemErroApi(
          erro,
          'Não foi possível carregar os detalhes atualizados da venda.'
        )
      );
    } finally {
      if (idRequisicao === idRequisicaoDetalheRef.current && montadoRef.current) {
        setCarregandoDetalhe(false);
      }
    }
  }, []);

  function lidarComAbrirVisualizar(venda: VendaResponseDTO): void {
    setVendaVisualizar(venda);
    setErroDetalhe(null);
    setModalVisualizarAberto(true);
    void carregarDetalhe(venda.id);
  }

  function lidarComFecharVisualizar(): void {
    idRequisicaoDetalheRef.current += 1;
    setModalVisualizarAberto(false);
    setVendaVisualizar(null);
    setCarregandoDetalhe(false);
    setErroDetalhe(null);
  }

  function lidarComSolicitarExclusao(venda: VendaResponseDTO): void {
    if (!podeCancelarVenda) {
      return;
    }

    setErroExclusao(null);
    setVendaExcluir(venda);
    setModalExcluirAberto(true);
  }

  function lidarComSolicitarExclusaoDoDetalhe(venda: VendaResponseDTO): void {
    lidarComFecharVisualizar();
    lidarComSolicitarExclusao(venda);
  }

  function lidarComFecharExclusao(): void {
    if (cancelando) {
      return;
    }
    setModalExcluirAberto(false);
    setVendaExcluir(null);
    setErroExclusao(null);
  }

  async function lidarComConfirmarExclusao(): Promise<void> {
    if (!podeCancelarVenda || !vendaExcluir || cancelando) {
      return;
    }

    setCancelando(true);
    setErroExclusao(null);

    try {
      const idVendaCancelada = vendaExcluir.id;
      await cancelarVenda(idVendaCancelada);
      if (!montadoRef.current) {
        return;
      }

      setModalExcluirAberto(false);
      setVendaExcluir(null);
      exibirToast(`Venda #${idVendaCancelada} cancelada com sucesso.`);
      await carregarPainel(paginaServidor, ordenacaoAplicada);
    } catch (erro: unknown) {
      if (!montadoRef.current) {
        return;
      }
      setErroExclusao(
        extrairMensagemErroApi(
          erro,
          'Não foi possível cancelar a venda. Tente novamente.'
        )
      );
    } finally {
      if (montadoRef.current) {
        setCancelando(false);
      }
    }
  }

  function lidarComSolicitarPagamento(venda: VendaResponseDTO): void {
    if (venda.clienteId === null) {
      return;
    }

    setClienteIdPagamento(venda.clienteId);
    lidarComFecharVisualizar();
    setModalPagamentoAberto(true);
  }

  function lidarComPagamentoSucesso(pagamento: PagamentoResponseDTO): void {
    setModalPagamentoAberto(false);
    exibirToast(
      `Pagamento de ${formatarMoedaBRL(pagamento.valorTotal)} registrado com sucesso!`
    );
    void carregarPainel(paginaServidor, ordenacaoAplicada);
  }

  function lidarComAplicarOrdenacao(): void {
    setOrdenacaoAplicada(ordenacaoSelecionada);
    setPaginaServidor(0);
    void carregarPainel(0, ordenacaoSelecionada);
  }

  const paginacaoProps: PaginacaoControleProps = useMemo(
    () => ({
      paginaAtual: paginaDados?.number ?? paginaServidor,
      totalPaginas: paginaDados?.totalPages ?? 0,
      totalElementos: paginaDados?.totalElements ?? 0,
      primeiraPagina: paginaDados?.first ?? paginaServidor <= 0,
      ultimaPagina: paginaDados?.last ?? true,
      carregando: carregandoPainel,
      aoMudarPagina: (novaPagina) => {
        setPaginaServidor(novaPagina);
        void carregarPainel(novaPagina, ordenacaoAplicada);
      },
    }),
    [paginaDados, paginaServidor, carregandoPainel, carregarPainel, ordenacaoAplicada]
  );

  const telefoneClienteVisualizar =
    vendaVisualizar?.clienteId !== null && vendaVisualizar?.clienteId !== undefined
      ? (mapaClientesPorId.get(vendaVisualizar.clienteId)?.telefone ?? null)
      : null;

  const saldoDevedorClienteVisualizar =
    vendaVisualizar?.clienteId !== null && vendaVisualizar?.clienteId !== undefined
      ? (mapaClientesPorId.get(vendaVisualizar.clienteId)?.saldoDevedor ?? null)
      : null;

  return (
    <div className="venda-pagina">
      <header className="venda-cabecalho">
        <div>
          <h1 className="sgcr-headline-lg">Gestão de Vendas</h1>
          <p className="sgcr-subtitle">
            Acompanhe o histórico de vendas, os indicadores do dia e o saldo em fiado.
          </p>
        </div>

        <button
          type="button"
          className="sgcr-btn-primary"
          onClick={() => navigate('/pdv')}
        >
          <i className="fa-solid fa-plus" aria-hidden="true" />
          <span>Cadastrar Venda</span>
        </button>
      </header>

      <AlertaErro
        mensagem={erroCarregamento}
        aoTentarNovamente={() =>
          void carregarPainel(paginaServidor, ordenacaoAplicada)
        }
      />

      <GradeKpisVendas
        faturamentoHoje={resumo?.faturamentoDoDia ?? null}
        totalVendasHoje={resumo?.totalVendasDoDia ?? null}
        dividaTotalFiado={resumoCarteira?.dividaTotalAtiva ?? null}
        totalClientesDevedores={resumoCarteira?.totalClientesDevedores ?? null}
        carregando={carregandoPainel && resumo === null && clientesAtivos === null}
      />

      <BarraOrdenacaoVendas
        ordenacaoSelecionada={ordenacaoSelecionada}
        totalRegistros={paginaDados?.totalElements ?? null}
        aoMudarOrdenacao={setOrdenacaoSelecionada}
        aoAplicarOrdenacao={lidarComAplicarOrdenacao}
        desabilitado={carregandoPainel}
      />

      <TabelaVendas
        vendas={paginaDados?.content ?? []}
        carregando={carregandoPainel}
        podeCancelarVenda={podeCancelarVenda}
        aoVisualizarVenda={lidarComAbrirVisualizar}
        aoSolicitarExclusao={lidarComSolicitarExclusao}
        paginacao={paginacaoProps}
        aoAbrirPdv={() => navigate('/pdv')}
      />

      {mensagemToast && (
        <div className="venda-toast" role="status" aria-live="polite">
          <i className="fa-solid fa-circle-check" aria-hidden="true" />
          <span>{mensagemToast}</span>
        </div>
      )}

      <VisualizarVendaModal
        aberto={modalVisualizarAberto}
        venda={vendaVisualizar}
        telefoneCliente={telefoneClienteVisualizar}
        saldoDevedorCliente={saldoDevedorClienteVisualizar}
        carregando={carregandoDetalhe}
        erro={erroDetalhe}
        podeCancelarVenda={podeCancelarVenda}
        aoRecarregar={() => {
          if (vendaVisualizar) {
            void carregarDetalhe(vendaVisualizar.id);
          }
        }}
        aoFechar={lidarComFecharVisualizar}
        aoSolicitarExclusao={
          podeCancelarVenda ? lidarComSolicitarExclusaoDoDetalhe : undefined
        }
        aoSolicitarPagamento={lidarComSolicitarPagamento}
      />

      {podeCancelarVenda && (
        <ExcluirVendaModal
          aberto={modalExcluirAberto}
          venda={vendaExcluir}
          cancelando={cancelando}
          erro={erroExclusao}
          aoFechar={lidarComFecharExclusao}
          aoConfirmar={() => void lidarComConfirmarExclusao()}
        />
      )}

      {modalPagamentoAberto && (
        <RegistrarPagamentoModal
          aberto
          aoFechar={() => setModalPagamentoAberto(false)}
          aoRegistrarSucesso={lidarComPagamentoSucesso}
          clienteIdInicial={clienteIdPagamento}
        />
      )}
    </div>
  );
}

export default VendasPage;
