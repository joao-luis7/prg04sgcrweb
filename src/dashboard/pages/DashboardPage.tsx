import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ClienteResponseDTO } from '../../cliente/types/cliente-types.ts';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import {
  extrairMensagemErroApi,
  formatarDataHoraBR,
  formatarMoedaBRL,
  formatarTelefoneBR,
} from '../../infrastructure/utils/formatadores.ts';
import { ESTOQUE_MINIMO_CRITICO } from '../../produto/services/produto-service.ts';
import { ROTULOS_FORMA_PAGAMENTO } from '../../venda/types/venda-types.ts';
import '../assets/css/dashboard.css';
import { CadastroClienteModal } from '../../cliente/components/CadastroClienteModal.tsx';
import { RegistrarPagamentoModal } from '../../pagamento/components/RegistrarPagamentoModal.tsx';
import { CadastrarProdutoModal } from '../../produto/components/CadastrarProdutoModal.tsx';
import { RegistroVendaModal } from '../../venda/components/RegistroVendaModal.tsx';
import { carregarPainelDashboard } from '../services/dashboard-service.ts';
import type {
  AtividadeRecente,
  DadosPainelDashboard,
} from '../types/dashboard-types.ts';

type ModalAtivoDashboard = 'cliente' | 'venda' | 'pagamento' | 'produto' | null;

function obterClassePilulaAtividade(atividade: AtividadeRecente): string {
  if (atividade.tipo === 'PAGAMENTO') {
    return 'sgcr-pill-primario';
  }
  if (atividade.statusVenda === 'CANCELADA') {
    return 'sgcr-pill-erro';
  }
  if (atividade.formaPagamento === 'FIADO') {
    return 'sgcr-pill-info';
  }
  return 'sgcr-pill-neutro';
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

  const clientesEncontrados = useMemo(() => {
    const termo = termoBuscaCliente.trim().toLowerCase();
    if (!termo || !dadosPainel) {
      return [];
    }

    const apenasDigitos = termo.replace(/\D/g, '');
    return dadosPainel.clientesAtivos
      .filter(
        (cliente) =>
          cliente.nome.toLowerCase().includes(termo) ||
          cliente.telefone.includes(apenasDigitos || termo)
      )
      .slice(0, 6);
  }, [termoBuscaCliente, dadosPainel]);

  function abrirVendaParaCliente(idCliente: number | null): void {
    definirClienteIdParaVenda(idCliente);
    definirModalAtivo('venda');
    definirTermoBuscaCliente('');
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
            <div
              className="sgcr-dropdown-lista dash-busca-sugestoes"
              role="region"
              aria-label="Resultados de clientes"
            >
              {clientesEncontrados.length === 0 ? (
                <p className="dash-busca-sugestao-vazio">
                  Nenhum cliente ativo encontrado para "{termoBuscaCliente.trim()}".
                </p>
              ) : (
                clientesEncontrados.map((cliente) => (
                  <button
                    key={cliente.id}
                    type="button"
                    className="sgcr-dropdown-item"
                    onClick={() => {
                      if (cliente.saldoDevedor > 0) {
                        definirTermoBuscaCliente('');
                        definirModalAtivo('pagamento');
                      } else {
                        abrirVendaParaCliente(cliente.id);
                      }
                    }}
                  >
                    <div className="sgcr-flex-coluna-min0">
                      <strong className="sgcr-linha-titulo">{cliente.nome}</strong>
                      <span className="sgcr-linha-subtitulo sgcr-mono-sm">
                        {formatarTelefoneBR(cliente.telefone)}
                      </span>
                    </div>

                    {cliente.saldoDevedor > 0 ? (
                      <span className="sgcr-pill-erro">
                        {formatarMoedaBRL(cliente.saldoDevedor)}
                      </span>
                    ) : (
                      <span className="sgcr-badge-sucesso">Em dia</span>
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

      <section className="sgcr-card dash-secao-card" aria-label="Ações Rápidas">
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
            <section className="dash-kpi-grid" aria-label="Indicadores principais">
              <article className="sgcr-card dash-kpi-card">
                <div className="sgcr-linha-entre">
                  <span className="dash-kpi-titulo">Faturamento do dia</span>
                  <i className="fa-solid fa-dollar-sign dash-kpi-icone" aria-hidden="true" />
                </div>
                <strong className="sgcr-display-sm sgcr-texto-tabular">
                  {formatarMoedaBRL(dadosPainel.resumo.faturamentoDoDia)}
                </strong>
                <p className="sgcr-linha-subtitulo">Vendas válidas de hoje</p>
              </article>

              <article className="sgcr-card dash-kpi-card">
                <div className="sgcr-linha-entre">
                  <span className="dash-kpi-titulo">Vendas do dia</span>
                  <i className="fa-solid fa-chart-line dash-kpi-icone" aria-hidden="true" />
                </div>
                <strong className="sgcr-display-sm sgcr-texto-tabular">
                  {dadosPainel.resumo.totalVendasDoDia}
                </strong>
                <p className="sgcr-linha-subtitulo">Registradas hoje</p>
              </article>

              <article className="sgcr-card dash-kpi-card">
                <div className="sgcr-linha-entre">
                  <span className="dash-kpi-titulo">Faturamento (30 dias)</span>
                  <i className="fa-solid fa-wallet dash-kpi-icone" aria-hidden="true" />
                </div>
                <strong className="sgcr-display-sm sgcr-texto-tabular">
                  {formatarMoedaBRL(dadosPainel.faturamentoUltimos30Dias)}
                </strong>
                <p className="sgcr-linha-subtitulo dash-texto-sucesso">
                  Pagamentos recebidos
                </p>
              </article>

              <article className="sgcr-card dash-kpi-card">
                <div className="sgcr-linha-entre">
                  <span className="dash-kpi-titulo">Clientes ativos</span>
                  <i className="fa-solid fa-users dash-kpi-icone" aria-hidden="true" />
                </div>
                <strong className="sgcr-display-sm sgcr-texto-tabular">
                  {dadosPainel.resumo.totalClientesAtivos}
                </strong>
                <p className="sgcr-linha-subtitulo">Cadastrados no crediário</p>
              </article>
            </section>

            <section className="dash-paineis-grid" aria-label="Movimentações e Devedores">
              <article className="sgcr-card dash-secao-card">
                <h2 className="dash-secao-titulo">Últimas Movimentações</h2>

                {dadosPainel.avisoAtividadesRecentes && (
                  <div className="sgcr-alerta-info" role="status">
                    <i className="fa-solid fa-circle-info" aria-hidden="true" />
                    <span>{dadosPainel.avisoAtividadesRecentes}</span>
                  </div>
                )}

                {dadosPainel.atividadesRecentes.length === 0 ? (
                  <p className="sgcr-linha-subtitulo">
                    Nenhuma movimentação registrada recentemente.
                  </p>
                ) : (
                  <div className="sgcr-lista-faixas">
                    {dadosPainel.atividadesRecentes.map((atividade) => (
                      <div key={atividade.chave} className="sgcr-item-faixa">
                        <div className="sgcr-flex-coluna-min0">
                          <strong className="sgcr-linha-titulo">{atividade.clienteNome}</strong>
                          <span className="sgcr-linha-subtitulo">
                            {formatarDataHoraBR(atividade.dataHora)}
                          </span>
                        </div>

                        <span className={obterClassePilulaAtividade(atividade)}>
                          {obterRotuloPilulaAtividade(atividade)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </article>

              <article className="sgcr-card dash-secao-card">
                <h2 className="dash-secao-titulo">Maiores Devedores</h2>

                {dadosPainel.maioresDevedores.length === 0 ? (
                  <p className="sgcr-linha-subtitulo">
                    Nenhum cliente com saldo devedor em aberto.
                  </p>
                ) : (
                  <div className="sgcr-lista-faixas">
                    {dadosPainel.maioresDevedores.map((devedor, indice) => (
                      <div key={devedor.id} className="sgcr-item-faixa">
                        <div className="sgcr-item-faixa-esquerda">
                          <span className="dash-ranking-circulo">{indice + 1}°</span>
                          <div className="sgcr-flex-coluna-min0">
                            <strong className="sgcr-linha-titulo">{devedor.nome}</strong>
                            <span className="sgcr-linha-subtitulo sgcr-mono-sm">
                              {formatarTelefoneBR(devedor.telefone)}
                            </span>
                          </div>
                        </div>

                        <span className="sgcr-pill-erro">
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
              className="sgcr-card dash-secao-card"
              aria-label="Alerta de Estoque Crítico"
            >
              <div className="sgcr-linha-entre">
                <h2 className="dash-secao-titulo">
                  Alerta de Estoque Crítico (&le; {ESTOQUE_MINIMO_CRITICO} unidades)
                </h2>
                {possuiEstoqueCritico && (
                  <span className="sgcr-pill-erro">
                    {produtosEstoqueCritico.length} produto(s)
                  </span>
                )}
              </div>

              {!possuiEstoqueCritico ? (
                <p className="sgcr-linha-subtitulo">
                  Todos os produtos ativos estão acima do nível mínimo de{' '}
                  {ESTOQUE_MINIMO_CRITICO} unidades.
                </p>
              ) : (
                <div className="sgcr-lista-faixas">
                  {produtosEstoqueCritico.map((produto) => (
                    <div key={produto.id} className="sgcr-item-faixa">
                      <div className="sgcr-flex-coluna-min0">
                        <strong className="sgcr-linha-titulo">{produto.nome}</strong>
                        <span className="sgcr-linha-subtitulo">
                          {produto.categoriaNome?.trim() || 'Sem categoria'} •{' '}
                          {formatarMoedaBRL(produto.precoUnidade)}
                        </span>
                      </div>

                      <span className="sgcr-pill-erro">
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
          aoFechar={() => definirModalAtivo(null)}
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
