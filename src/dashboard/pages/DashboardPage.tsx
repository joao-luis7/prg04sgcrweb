import { useCallback, useEffect, useRef, useState } from 'react';
import { CadastroClienteModal } from '../../cliente/components/CadastroClienteModal.tsx';
import { filtrarClientesDevedores } from '../../cliente/services/cliente-service.ts';
import type { ClienteResponseDTO } from '../../cliente/types/cliente-types.ts';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import {
  extrairMensagemErroApi,
  formatarMoedaBRL,
} from '../../infrastructure/utils/formatadores.ts';
import { RegistrarPagamentoModal } from '../../pagamento/components/RegistrarPagamentoModal.tsx';
import { CadastrarProdutoModal } from '../../produto/components/CadastrarProdutoModal.tsx';
import { RegistroVendaModal } from '../../venda/components/RegistroVendaModal.tsx';
import '../assets/css/dashboard.css';
import { BarraTopoDashboard } from '../components/BarraTopoDashboard.tsx';
import { GradeKpisDashboard } from '../components/GradeKpisDashboard.tsx';
import { PainelAcoesRapidas } from '../components/PainelAcoesRapidas.tsx';
import { PainelEstoqueCritico } from '../components/PainelEstoqueCritico.tsx';
import { PainelMaioresDevedores } from '../components/PainelMaioresDevedores.tsx';
import { PainelUltimasMovimentacoes } from '../components/PainelUltimasMovimentacoes.tsx';
import { carregarPainelDashboard } from '../services/dashboard-service.ts';
import type {
  DadosPainelDashboard,
  TipoModalAcaoRapida,
} from '../types/dashboard-types.ts';

/**
 * Painel principal operacional do SGCR Web (/dashboard).
 */
export function DashboardPage() {
  const [dadosPainel, definirDadosPainel] = useState<DadosPainelDashboard | null>(null);
  const [carregando, definirCarregando] = useState(true);
  const [atualizando, definirAtualizando] = useState(false);
  const [erroCarregamento, definirErroCarregamento] = useState<string | null>(null);
  const [mensagemToast, definirMensagemToast] = useState<string | null>(null);

  const [modalAtivo, definirModalAtivo] = useState<TipoModalAcaoRapida | null>(null);
  const [clienteIdParaVenda, definirClienteIdParaVenda] = useState<number | null>(null);
  const [clienteIdParaPagamento, definirClienteIdParaPagamento] = useState<number | null>(
    null
  );

  const montadoRef = useRef(true);
  const refEstoqueCritico = useRef<HTMLElement | null>(null);

  const carregarDados = useCallback(async (silencioso = false): Promise<void> => {
    if (silencioso) {
      definirAtualizando(true);
    } else {
      definirCarregando(true);
    }
    definirErroCarregamento(null);

    try {
      const dados = await carregarPainelDashboard();
      if (!montadoRef.current) {
        return;
      }
      definirDadosPainel(dados);
    } catch (erro: unknown) {
      if (!montadoRef.current) {
        return;
      }
      definirErroCarregamento(
        extrairMensagemErroApi(
          erro,
          'Não foi possível carregar os indicadores do painel.'
        )
      );
    } finally {
      if (montadoRef.current) {
        definirCarregando(false);
        definirAtualizando(false);
      }
    }
  }, []);

  useEffect(() => {
    montadoRef.current = true;
    void carregarDados(false);

    return () => {
      montadoRef.current = false;
    };
  }, [carregarDados]);

  useEffect(() => {
    if (!mensagemToast) {
      return;
    }

    const temporizador = window.setTimeout(() => {
      definirMensagemToast(null);
    }, 3500);

    return () => {
      window.clearTimeout(temporizador);
    };
  }, [mensagemToast]);

  function abrirModalAcaoRapida(modal: TipoModalAcaoRapida): void {
    if (modal === 'venda') {
      definirClienteIdParaVenda(null);
    }
    if (modal === 'pagamento') {
      definirClienteIdParaPagamento(null);
    }
    definirModalAtivo(modal);
  }

  function abrirVendaParaCliente(idCliente: number): void {
    definirClienteIdParaVenda(idCliente);
    definirModalAtivo('venda');
  }

  function abrirPagamentoParaCliente(idCliente: number): void {
    definirClienteIdParaPagamento(idCliente);
    definirModalAtivo('pagamento');
  }

  function notificarERecarregar(mensagem: string): void {
    definirMensagemToast(mensagem);
    void carregarDados(true);
  }

  function lidarComCadastrarEVender(cliente: ClienteResponseDTO): void {
    definirClienteIdParaVenda(cliente.id);
    definirModalAtivo('venda');
    definirMensagemToast(
      `Cliente "${cliente.nome}" cadastrado! Pronto para registrar a venda.`
    );
  }

  function rolarParaEstoqueCritico(): void {
    refEstoqueCritico.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const produtosEstoqueCritico = dadosPainel?.resumo.produtosComEstoqueBaixo ?? [];
  const clientesDevedoresAtivos = filtrarClientesDevedores(
    dadosPainel?.clientesAtivos ?? []
  );
  const dividaTotalDevedores = clientesDevedoresAtivos.reduce(
    (acumulador, cliente) => acumulador + cliente.saldoDevedor,
    0
  );

  return (
    <div className="dash-pagina">
      <BarraTopoDashboard
        clientesAtivos={dadosPainel?.clientesAtivos ?? null}
        quantidadeEstoqueCritico={produtosEstoqueCritico.length}
        aoSelecionarClienteParaVenda={abrirVendaParaCliente}
        aoSelecionarClienteDevedor={() => definirModalAtivo('pagamento')}
        aoClicarNotificacoes={rolarParaEstoqueCritico}
      />

      <PainelAcoesRapidas aoAcionarModal={abrirModalAcaoRapida} />

      <header className="dash-cabecalho">
        <div>
          <h1 className="sgcr-headline-lg">Dashboard</h1>
          <p className="sgcr-subtitle">Uma visão geral do seu negócio.</p>
        </div>

        <button
          type="button"
          className="sgcr-btn-neutral dash-btn-compacto"
          onClick={() => void carregarDados(true)}
          disabled={carregando || atualizando}
        >
          <i
            className={`fa-solid fa-rotate-right${atualizando ? ' fa-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{atualizando ? 'Atualizando...' : 'Atualizar'}</span>
        </button>
      </header>

      <AlertaErro
        mensagem={erroCarregamento}
        aoTentarNovamente={() => void carregarDados(false)}
      />

      {carregando && !dadosPainel ? (
        <div className="sgcr-card dash-carregando-bloco">
          Carregando indicadores e movimentações do painel...
        </div>
      ) : (
        dadosPainel && (
          <>
            <GradeKpisDashboard
              resumo={dadosPainel.resumo}
              faturamentoUltimos30Dias={dadosPainel.faturamentoUltimos30Dias}
            />

            <section className="dash-paineis-grid" aria-label="Movimentações e Devedores">
              <PainelUltimasMovimentacoes
                atividadesRecentes={dadosPainel.atividadesRecentes}
                avisoAtividadesRecentes={dadosPainel.avisoAtividadesRecentes}
              />
              <PainelMaioresDevedores
                maioresDevedores={dadosPainel.maioresDevedores}
                totalClientesDevedores={clientesDevedoresAtivos.length}
                dividaTotal={dividaTotalDevedores}
                aoCobrarCliente={(cliente) => abrirPagamentoParaCliente(cliente.id)}
              />
            </section>

            <PainelEstoqueCritico
              produtosEstoqueCritico={produtosEstoqueCritico}
              secaoRef={refEstoqueCritico}
            />
          </>
        )
      )}

      {mensagemToast && (
        <div className="dash-toast" role="status" aria-live="polite">
          <i className="fa-solid fa-circle-check" aria-hidden="true" />
          <span>{mensagemToast}</span>
        </div>
      )}

      {modalAtivo === 'cliente' && (
        <CadastroClienteModal
          aberto
          aoFechar={() => definirModalAtivo(null)}
          aoCadastrarSucesso={() => void carregarDados(true)}
          aoCadastrarEVender={lidarComCadastrarEVender}
        />
      )}

      {modalAtivo === 'venda' && (
        <RegistroVendaModal
          aberto
          clienteIdInicial={clienteIdParaVenda}
          aoFechar={() => {
            definirModalAtivo(null);
            definirClienteIdParaVenda(null);
          }}
          aoRegistrarSucesso={(venda) =>
            notificarERecarregar(
              `Venda #${venda.id} registrada (${formatarMoedaBRL(venda.valorTotal)}).`
            )
          }
        />
      )}

      {modalAtivo === 'pagamento' && (
        <RegistrarPagamentoModal
          aberto
          clienteIdInicial={clienteIdParaPagamento}
          aoFechar={() => {
            definirModalAtivo(null);
            definirClienteIdParaPagamento(null);
          }}
          aoRegistrarSucesso={(pagamento) =>
            notificarERecarregar(
              `Pagamento de ${formatarMoedaBRL(pagamento.valorTotal)} registrado com sucesso!`
            )
          }
        />
      )}

      {modalAtivo === 'produto' && (
        <CadastrarProdutoModal
          aberto
          aoFechar={() => definirModalAtivo(null)}
          aoCadastrarSucesso={(produto) =>
            notificarERecarregar(`Produto "${produto.nome}" cadastrado com sucesso!`)
          }
        />
      )}
    </div>
  );
}

export default DashboardPage;
