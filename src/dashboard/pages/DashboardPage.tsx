import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ClienteResponseDTO } from '../../cliente/types/cliente-types.ts';
import {
  extrairMensagemErroApi,
  formatarDataHoraBR,
  formatarMoedaBRL,
  formatarTelefoneBR,
} from '../../infrastructure/utils/formatadores.ts';
import type { PagamentoResponseDTO } from '../../pagamento/types/pagamento-types.ts';
import { ESTOQUE_MINIMO_CRITICO } from '../../produto/services/produto-service.ts';
import type { ProdutoResponseDTO } from '../../produto/types/produto-types.ts';
import {
  ROTULOS_FORMA_PAGAMENTO,
  type VendaResponseDTO,
} from '../../venda/types/venda-types.ts';
import '../assets/css/dashboard.css';
import { CadastrarProdutoModal } from '../components/CadastrarProdutoModal.tsx';
import { CadastroClienteModal } from '../components/CadastroClienteModal.tsx';
import { RegistrarPagamentoModal } from '../components/RegistrarPagamentoModal.tsx';
import { RegistroVendaModal } from '../components/RegistroVendaModal.tsx';
import { carregarPainelDashboard } from '../services/dashboard-service.ts';
import type {
  AtividadeRecente,
  DadosPainelDashboard,
} from '../types/dashboard-types.ts';

type ModalAtivoDashboard = 'cliente' | 'venda' | 'pagamento' | 'produto' | null;

function obterClassePilulaAtividade(atividade: AtividadeRecente): string {
  if (atividade.tipo === 'PAGAMENTO') {
    return 'dash-pill-primario';
  }
  if (atividade.statusVenda === 'CANCELADA') {
    return 'dash-pill-erro';
  }
  if (atividade.formaPagamento === 'FIADO') {
    return 'dash-pill-info';
  }
  return 'dash-pill-neutro';
}

function obterRotuloPilulaAtividade(atividade: AtividadeRecente): string {
  if (atividade.tipo === 'PAGAMENTO') {
    return `Pagamento Recebido ${formatarMoedaBRL(atividade.valorTotal)}`;
  }
  if (atividade.statusVenda === 'CANCELADA') {
    return `Cancelada ${formatarMoedaBRL(atividade.valorTotal)}`;
  }
  return `Venda ${ROTULOS_FORMA_PAGAMENTO[atividade.formaPagamento]} ${formatarMoedaBRL(
    atividade.valorTotal
  )}`;
}

/**
 * Painel principal operacional do SGCR Web (/dashboard).
 */
export function DashboardPage() {
  const [dadosPainel, definirDadosPainel] = useState<DadosPainelDashboard | null>(null);
  const [carregando, definirCarregando] = useState(true);
  const [atualizando, definirAtualizando] = useState(false);
  const [erroCarregamento, definirErroCarregamento] = useState<string | null>(null);
  const [mensagemToast, definirMensagemToast] = useState<string | null>(null);

  const [termoBuscaCliente, definirTermoBuscaCliente] = useState('');
  const [modalAtivo, definirModalAtivo] = useState<ModalAtivoDashboard>(null);
  const [clienteIdParaVenda, definirClienteIdParaVenda] = useState<number | null>(null);

  const refEstoqueCritico = useRef<HTMLElement | null>(null);

  const carregarDados = useCallback(
    async (silencioso = false, verificarAtivo?: () => boolean): Promise<void> => {
      if (silencioso) {
        definirAtualizando(true);
      } else {
        definirCarregando(true);
      }
      definirErroCarregamento(null);

      try {
        const dados = await carregarPainelDashboard();
        if (verificarAtivo && !verificarAtivo()) {
          return;
        }
        definirDadosPainel(dados);
      } catch (erro: unknown) {
        if (verificarAtivo && !verificarAtivo()) {
          return;
        }
        definirErroCarregamento(
          extrairMensagemErroApi(
            erro,
            'Não foi possível carregar os indicadores do painel.'
          )
        );
      } finally {
        if (!verificarAtivo || verificarAtivo()) {
          definirCarregando(false);
          definirAtualizando(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    let ativo = true;
    void carregarDados(false, () => ativo);

    return () => {
      ativo = false;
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

  const clientesEncontrados = useMemo(() => {
    const termo = termoBuscaCliente.trim().toLowerCase();
    if (!termo || !dadosPainel) {
      return [];
    }

    return dadosPainel.clientesAtivos
      .filter(
        (cliente) =>
          cliente.nome.toLowerCase().includes(termo) ||
          cliente.telefone.includes(termo.replace(/\D/g, '') || termo)
      )
      .slice(0, 6);
  }, [termoBuscaCliente, dadosPainel]);

  function abrirVendaParaCliente(idCliente: number | null): void {
    definirClienteIdParaVenda(idCliente);
    definirModalAtivo('venda');
    definirTermoBuscaCliente('');
  }

  function lidarComCadastrarEVender(cliente: ClienteResponseDTO): void {
    definirClienteIdParaVenda(cliente.id);
    definirModalAtivo('venda');
    definirMensagemToast(
      `Cliente "${cliente.nome}" cadastrado! Pronto para registrar a venda.`
    );
  }

  function lidarComClienteCadastrado(cliente: ClienteResponseDTO): void {
    definirMensagemToast(`Cliente "${cliente.nome}" cadastrado com sucesso!`);
    void carregarDados(true);
  }

  function lidarComVendaRegistrada(venda: VendaResponseDTO): void {
    definirMensagemToast(
      `Venda #${venda.id} registrada (${formatarMoedaBRL(venda.valorTotal)}).`
    );
    void carregarDados(true);
  }

  function lidarComPagamentoRegistrado(pagamento: PagamentoResponseDTO): void {
    definirMensagemToast(
      `Pagamento de ${formatarMoedaBRL(pagamento.valorTotal)} registrado com sucesso!`
    );
    void carregarDados(true);
  }

  function lidarComProdutoCadastrado(produto: ProdutoResponseDTO): void {
    definirMensagemToast(`Produto "${produto.nome}" cadastrado com sucesso!`);
    void carregarDados(true);
  }

  function rolarParaEstoqueCritico(): void {
    refEstoqueCritico.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const produtosEstoqueCritico = dadosPainel?.resumo.produtosComEstoqueBaixo ?? [];
  const possuiEstoqueCritico = produtosEstoqueCritico.length > 0;

  return (
    <div className="dash-pagina">
      <div className="dash-barra-topo">
        <div className="dash-busca-wrapper">
          <form
            role="search"
            className="dash-busca-form"
            onSubmit={(e) => e.preventDefault()}
          >
            <i className="fa-solid fa-magnifying-glass dash-busca-icone" aria-hidden="true" />
            <input
              type="search"
              className="dash-busca-input"
              placeholder="Buscar cliente"
              aria-label="Buscar cliente"
              value={termoBuscaCliente}
              onChange={(e) => definirTermoBuscaCliente(e.target.value)}
            />
            {termoBuscaCliente && (
              <button
                type="button"
                className="dash-busca-limpar"
                aria-label="Limpar busca"
                onClick={() => definirTermoBuscaCliente('')}
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            )}
          </form>

          {termoBuscaCliente.trim().length > 0 && dadosPainel && (
            <div className="dash-busca-sugestoes" role="region" aria-label="Resultados de clientes">
              {clientesEncontrados.length === 0 ? (
                <p className="dash-busca-sugestao-vazio">
                  Nenhum cliente ativo encontrado para "{termoBuscaCliente.trim()}".
                </p>
              ) : (
                clientesEncontrados.map((cliente) => (
                  <button
                    key={cliente.id}
                    type="button"
                    className="dash-busca-sugestao-item"
                    onClick={() => {
                      if (cliente.saldoDevedor > 0) {
                        definirTermoBuscaCliente('');
                        definirModalAtivo('pagamento');
                      } else {
                        abrirVendaParaCliente(cliente.id);
                      }
                    }}
                  >
                    <div>
                      <strong className="dash-item-faixa-titulo">{cliente.nome}</strong>
                      <span className="dash-item-faixa-subtitulo dash-texto-mono">
                        {formatarTelefoneBR(cliente.telefone)}
                      </span>
                    </div>

                    {cliente.saldoDevedor > 0 ? (
                      <span className="dash-pill-erro">
                        {formatarMoedaBRL(cliente.saldoDevedor)}
                      </span>
                    ) : (
                      <span className="dash-badge-sucesso">Em dia</span>
                    )}
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          className="dash-btn-notificacao"
          aria-label={
            possuiEstoqueCritico
              ? `${produtosEstoqueCritico.length} produto(s) com estoque crítico`
              : 'Notificações de estoque'
          }
          onClick={rolarParaEstoqueCritico}
        >
          <i className="fa-regular fa-bell" aria-hidden="true" />
          {possuiEstoqueCritico && (
            <span className="dash-notificacao-badge" aria-hidden="true" />
          )}
        </button>
      </div>

      <section className="dash-acoes-secao" aria-label="Ações Rápidas">
        <h2 className="dash-secao-titulo">Ações Rápidas</h2>

        <div className="dash-acoes-grid">
          <button
            type="button"
            className="dash-acao-tile"
            onClick={() => definirModalAtivo('cliente')}
          >
            <i className="fa-solid fa-user-plus" aria-hidden="true" />
            <span>Cadastrar Cliente</span>
          </button>

          <button
            type="button"
            className="dash-acao-tile"
            onClick={() => definirModalAtivo('pagamento')}
          >
            <i className="fa-solid fa-hand-holding-dollar" aria-hidden="true" />
            <span>Registrar pagamento</span>
          </button>

          <button
            type="button"
            className="dash-acao-tile"
            onClick={() => abrirVendaParaCliente(null)}
          >
            <i className="fa-solid fa-cart-shopping" aria-hidden="true" />
            <span>Realizar Venda (PDV)</span>
          </button>

          <button
            type="button"
            className="dash-acao-tile"
            onClick={() => definirModalAtivo('produto')}
          >
            <i className="fa-solid fa-box-open" aria-hidden="true" />
            <span>Cadastrar Produto</span>
          </button>
        </div>
      </section>

      <header className="dash-cabecalho">
        <div>
          <h1 className="sgcr-headline-lg">Dashboard</h1>
          <p className="dash-cabecalho-subtitulo">Uma visão geral do seu negócio.</p>
        </div>

        <button
          type="button"
          className="dash-btn-atualizar"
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

      {erroCarregamento && (
        <div className="sgcr-alerta-erro" role="alert">
          <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
          <div className="dash-alerta-conteudo">
            <span>{erroCarregamento}</span>
            <button
              type="button"
              className="dash-btn-link-alerta"
              onClick={() => void carregarDados(false)}
            >
              Tentar novamente
            </button>
          </div>
        </div>
      )}

      {carregando && !dadosPainel ? (
        <div className="dash-carregando-bloco">
          Carregando indicadores e movimentações do painel...
        </div>
      ) : (
        dadosPainel && (
          <>
            <section className="dash-kpi-grid" aria-label="Indicadores principais">
              <article className="dash-kpi-card">
                <div className="dash-kpi-topo">
                  <span className="dash-kpi-titulo">Faturamento do dia</span>
                  <i className="fa-solid fa-dollar-sign dash-kpi-icone" aria-hidden="true" />
                </div>
                <strong className="dash-kpi-valor">
                  {formatarMoedaBRL(dadosPainel.resumo.faturamentoDoDia)}
                </strong>
                <p className="dash-kpi-subtitulo">Vendas válidas de hoje</p>
              </article>

              <article className="dash-kpi-card">
                <div className="dash-kpi-topo">
                  <span className="dash-kpi-titulo">Vendas do dia</span>
                  <i className="fa-solid fa-chart-line dash-kpi-icone" aria-hidden="true" />
                </div>
                <strong className="dash-kpi-valor">
                  {String(dadosPainel.resumo.totalVendasDoDia)}
                </strong>
                <p className="dash-kpi-subtitulo">Registradas hoje</p>
              </article>

              <article className="dash-kpi-card">
                <div className="dash-kpi-topo">
                  <span className="dash-kpi-titulo">Faturamento (30 dias)</span>
                  <i className="fa-solid fa-wallet dash-kpi-icone" aria-hidden="true" />
                </div>
                <strong className="dash-kpi-valor">
                  {formatarMoedaBRL(dadosPainel.faturamentoUltimos30Dias)}
                </strong>
                <p className="dash-kpi-subtitulo dash-kpi-subtitulo--sucesso">
                  Pagamentos recebidos
                </p>
              </article>

              <article className="dash-kpi-card">
                <div className="dash-kpi-topo">
                  <span className="dash-kpi-titulo">Clientes ativos</span>
                  <i className="fa-solid fa-users dash-kpi-icone" aria-hidden="true" />
                </div>
                <strong className="dash-kpi-valor">
                  {String(dadosPainel.resumo.totalClientesAtivos)}
                </strong>
                <p className="dash-kpi-subtitulo">Cadastrados no crediário</p>
              </article>
            </section>

            <section className="dash-paineis-grid" aria-label="Movimentações e Devedores">
              <article className="dash-card-painel">
                <h2 className="dash-secao-titulo">Últimas Movimentações</h2>

                {dadosPainel.avisoAtividadesRecentes && (
                  <div className="sgcr-alerta-info" role="status">
                    <i className="fa-solid fa-circle-info" aria-hidden="true" />
                    <span>{dadosPainel.avisoAtividadesRecentes}</span>
                  </div>
                )}

                {dadosPainel.atividadesRecentes.length === 0 ? (
                  <p className="dash-kpi-subtitulo">
                    Nenhuma movimentação registrada recentemente.
                  </p>
                ) : (
                  <div className="dash-lista-faixas">
                    {dadosPainel.atividadesRecentes.map((atividade) => (
                      <div key={atividade.chave} className="dash-item-faixa">
                        <div className="dash-item-faixa-esquerda">
                          <div>
                            <strong className="dash-item-faixa-titulo">
                              {atividade.clienteNome}
                            </strong>
                            <span className="dash-item-faixa-subtitulo">
                              {formatarDataHoraBR(atividade.dataHora)}
                            </span>
                          </div>
                        </div>

                        <span className={obterClassePilulaAtividade(atividade)}>
                          {obterRotuloPilulaAtividade(atividade)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </article>

              <article className="dash-card-painel">
                <h2 className="dash-secao-titulo">Maiores Devedores</h2>

                {dadosPainel.maioresDevedores.length === 0 ? (
                  <p className="dash-kpi-subtitulo">
                    Nenhum cliente com saldo devedor em aberto.
                  </p>
                ) : (
                  <div className="dash-lista-faixas">
                    {dadosPainel.maioresDevedores.map((devedor, indice) => (
                      <div key={devedor.id} className="dash-item-faixa">
                        <div className="dash-item-faixa-esquerda">
                          <span className="dash-ranking-circulo">{indice + 1}°</span>
                          <div>
                            <strong className="dash-item-faixa-titulo">
                              {devedor.nome}
                            </strong>
                            <span className="dash-item-faixa-subtitulo dash-texto-mono">
                              {formatarTelefoneBR(devedor.telefone)}
                            </span>
                          </div>
                        </div>

                        <span className="dash-pill-erro">
                          {formatarMoedaBRL(devedor.saldoDevedor)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            </section>

            <section
              ref={refEstoqueCritico}
              className="dash-card-painel"
              aria-label="Alerta de Estoque Crítico"
            >
              <div className="dash-card-painel-topo">
                <h2 className="dash-secao-titulo">
                  Alerta de Estoque Crítico (&le; {ESTOQUE_MINIMO_CRITICO} unidades)
                </h2>
                {possuiEstoqueCritico && (
                  <span className="dash-pill-erro">
                    {produtosEstoqueCritico.length} produto(s)
                  </span>
                )}
              </div>

              {!possuiEstoqueCritico ? (
                <p className="dash-kpi-subtitulo">
                  Todos os produtos ativos estão acima do nível mínimo de{' '}
                  {ESTOQUE_MINIMO_CRITICO} unidades.
                </p>
              ) : (
                <div className="dash-estoque-lista">
                  {produtosEstoqueCritico.map((produto) => (
                    <div key={produto.id} className="dash-item-faixa">
                      <div className="dash-item-faixa-esquerda">
                        <div>
                          <strong className="dash-item-faixa-titulo">{produto.nome}</strong>
                          <span className="dash-item-faixa-subtitulo">
                            {produto.categoriaNome?.trim() || 'Sem categoria'} •{' '}
                            {formatarMoedaBRL(produto.precoUnidade)}
                          </span>
                        </div>
                      </div>

                      <span className="dash-pill-erro">
                        {produto.quantidadeEstoque} un.
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )
      )}

      {mensagemToast && (
        <div className="dash-toast" role="status" aria-live="polite">
          <i className="fa-solid fa-circle-check" aria-hidden="true" />
          <span>{mensagemToast}</span>
        </div>
      )}

      <CadastroClienteModal
        aberto={modalAtivo === 'cliente'}
        aoFechar={() => definirModalAtivo(null)}
        aoCadastrarSucesso={lidarComClienteCadastrado}
        aoCadastrarEVender={lidarComCadastrarEVender}
      />

      <RegistroVendaModal
        aberto={modalAtivo === 'venda'}
        clienteIdInicial={clienteIdParaVenda}
        aoFechar={() => {
          definirModalAtivo(null);
          definirClienteIdParaVenda(null);
        }}
        aoRegistrarSucesso={lidarComVendaRegistrada}
      />

      <RegistrarPagamentoModal
        aberto={modalAtivo === 'pagamento'}
        aoFechar={() => definirModalAtivo(null)}
        aoRegistrarSucesso={lidarComPagamentoRegistrado}
      />

      <CadastrarProdutoModal
        aberto={modalAtivo === 'produto'}
        aoFechar={() => definirModalAtivo(null)}
        aoCadastrarSucesso={lidarComProdutoCadastrado}
      />
    </div>
  );
}
export default DashboardPage;
