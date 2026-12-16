import { Fragment } from 'react';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import {
  PaginacaoControle,
  type PaginacaoControleProps,
} from '../../infrastructure/components/PaginacaoControle.tsx';
import {
  formatarDataBR,
  formatarMoedaBRL,
  formatarTelefoneBR,
} from '../../infrastructure/utils/formatadores.ts';
import type { PagamentoResponseDTO } from '../../pagamento/types/pagamento-types.ts';
import {
  ROTULOS_FORMA_PAGAMENTO,
  type VendaResponseDTO,
} from '../../venda/types/venda-types.ts';
import '../assets/css/cliente.css';
import { ehClienteNaoIdentificado } from '../services/cliente-service.ts';
import type { ClienteResponseDTO } from '../types/cliente-types.ts';

/**
 * Propriedades aceitas pela tabela paginada de clientes com linha expansível de histórico recente.
 */
export interface TabelaClientesProps {
  clientes: ClienteResponseDTO[];
  carregando: boolean;
  clienteExpandidoId: number | null;
  pagamentosPorCliente: Record<number, PagamentoResponseDTO[]>;
  vendasPorCliente: Record<number, VendaResponseDTO[]>;
  carregandoPagamentosId: number | null;
  erroPagamentosPorCliente: Record<number, string | null>;
  aoAlternarExpansao: (cliente: ClienteResponseDTO) => void;
  aoEditarCliente: (cliente: ClienteResponseDTO) => void;
  aoAbrirHistoricoCompleto: (cliente: ClienteResponseDTO) => void;
  aoRecarregarPagamentosCliente: (cliente: ClienteResponseDTO) => void;
  paginacao: PaginacaoControleProps;
  possuiFiltroAtivo: boolean;
  aoCadastrarNovo: () => void;
}

const LIMITE_MOVIMENTACOES_RECENTES = 5;

interface MovimentacaoRecenteCliente {
  chave: string;
  tipo: 'venda' | 'pagamento';
  dataHora: string;
  descricao: string;
  valorTotal: number;
  rotuloStatus: string;
  classeStatus: string;
}

function formatarDataCurtaBR(dataIso: string | null | undefined): string {
  const dataFormatada = formatarDataBR(dataIso);
  if (dataFormatada === '—' || dataFormatada.length < 5) {
    return '—';
  }
  return dataFormatada.slice(0, 5);
}

function ordenarMovimentacoesRecentes(
  vendas: VendaResponseDTO[],
  pagamentos: PagamentoResponseDTO[]
): MovimentacaoRecenteCliente[] {
  const itensVendas: MovimentacaoRecenteCliente[] = vendas.map((venda) => {
    const rotuloForma =
      ROTULOS_FORMA_PAGAMENTO[venda.formaPagamento] ?? venda.formaPagamento;
    const cancelada = venda.statusVenda === 'CANCELADA';
    const aberta = venda.statusVenda === 'ABERTA';

    return {
      chave: `venda-${venda.id}`,
      tipo: 'venda',
      dataHora: venda.dataHora,
      descricao: `Compra via ${rotuloForma}`,
      valorTotal: venda.valorTotal,
      rotuloStatus: cancelada ? 'Cancelada' : aberta ? 'Aberta' : 'Compra',
      classeStatus: cancelada
        ? 'sgcr-pill-erro'
        : aberta
          ? 'sgcr-pill-neutro'
          : 'sgcr-pill-neutro',
    };
  });

  const itensPagamentos: MovimentacaoRecenteCliente[] = pagamentos.map((pagamento) => {
    const rotuloForma =
      ROTULOS_FORMA_PAGAMENTO[pagamento.formaPagamento] ?? pagamento.formaPagamento;

    return {
      chave: `pagamento-${pagamento.id}`,
      tipo: 'pagamento',
      dataHora: pagamento.dataHora,
      descricao: `Pagamento via ${rotuloForma}`,
      valorTotal: pagamento.valorTotal,
      rotuloStatus: 'Recebido',
      classeStatus: 'sgcr-badge-sucesso',
    };
  });

  return [...itensVendas, ...itensPagamentos]
    .sort((a, b) => {
      const tempoA = Date.parse(a.dataHora);
      const tempoB = Date.parse(b.dataHora);
      const validoA = !Number.isNaN(tempoA);
      const validoB = !Number.isNaN(tempoB);
      if (!validoA && !validoB) return 0;
      if (!validoA) return 1;
      if (!validoB) return -1;
      return tempoB - tempoA;
    })
    .slice(0, LIMITE_MOVIMENTACOES_RECENTES);
}

interface SituacaoVisualCliente {
  ehBalcao: boolean;
  possuiDivida: boolean;
  classeSituacao: string;
  rotuloSituacao: string;
}

function obterSituacaoVisualCliente(cliente: ClienteResponseDTO): SituacaoVisualCliente {
  const ehBalcao = ehClienteNaoIdentificado(cliente);
  const possuiDivida = cliente.saldoDevedor > 0;

  return {
    ehBalcao,
    possuiDivida,
    classeSituacao: ehBalcao
      ? 'sgcr-pill-neutro'
      : possuiDivida
        ? 'sgcr-pill-erro'
        : 'sgcr-pill-primario',
    rotuloSituacao: ehBalcao ? 'Balcão' : possuiDivida ? 'Com dívida' : 'Em dia',
  };
}

/**
 * Listagem operacional de clientes: blocos empilhados no mobile/tablet e tabela no desktop,
 * ambos com expansão inline do histórico recente de pagamentos.
 */
export function TabelaClientes({
  clientes,
  carregando,
  clienteExpandidoId,
  pagamentosPorCliente,
  vendasPorCliente,
  carregandoPagamentosId,
  erroPagamentosPorCliente,
  aoAlternarExpansao,
  aoEditarCliente,
  aoAbrirHistoricoCompleto,
  aoRecarregarPagamentosCliente,
  paginacao,
  possuiFiltroAtivo,
  aoCadastrarNovo,
}: TabelaClientesProps) {
  function renderizarAcoesCliente(
    cliente: ClienteResponseDTO,
    ehBalcao: boolean,
    expandido: boolean,
    idPainelHistorico: string
  ) {
    return (
      <div className="cliente-acoes-linha">
        {!ehBalcao && (
          <button
            type="button"
            className="cliente-btn-editar"
            onClick={() => aoEditarCliente(cliente)}
            aria-label={`Editar cliente ${cliente.nome}`}
            title={`Editar ${cliente.nome}`}
          >
            <i className="fa-solid fa-pen" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          className={`cliente-btn-visualizar${
            expandido ? ' cliente-btn-visualizar--ativo' : ''
          }`}
          onClick={() => aoAlternarExpansao(cliente)}
          aria-expanded={expandido}
          aria-controls={expandido ? idPainelHistorico : undefined}
          aria-label={
            expandido
              ? `Recolher histórico de ${cliente.nome}`
              : `Visualizar histórico de ${cliente.nome}`
          }
          title={expandido ? 'Recolher histórico' : 'Visualizar histórico'}
        >
          <i className="fa-regular fa-eye" aria-hidden="true" />
        </button>
      </div>
    );
  }

  function renderizarPainelHistorico(cliente: ClienteResponseDTO) {
    const carregandoPagamentos = carregandoPagamentosId === cliente.id;
    const erroPagamentos = erroPagamentosPorCliente[cliente.id] ?? null;
    const movimentacoesRecentes = ordenarMovimentacoesRecentes(
      vendasPorCliente[cliente.id] ?? [],
      pagamentosPorCliente[cliente.id] ?? []
    );

    return (
      <div className="cliente-painel-expandido">
        <div className="cliente-painel-expandido-cabecalho">
          <span className="sgcr-label-sm cliente-painel-expandido-titulo">
            HISTÓRICO RECENTE
          </span>
          <button
            type="button"
            className="cliente-btn-link-historico"
            onClick={() => aoAbrirHistoricoCompleto(cliente)}
          >
            <span>Mostrar todo histórico</span>
            <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
          </button>
        </div>

        {carregandoPagamentos ? (
          <p className="cliente-painel-expandido-estado" role="status">
            <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
            <span>Carregando histórico recente...</span>
          </p>
        ) : erroPagamentos ? (
          <AlertaErro
            mensagem={erroPagamentos}
            aoTentarNovamente={() => aoRecarregarPagamentosCliente(cliente)}
          />
        ) : movimentacoesRecentes.length === 0 ? (
          <p className="cliente-painel-expandido-vazio">
            Nenhuma movimentação registrada para este cliente.
          </p>
        ) : (
          <ul className="cliente-painel-expandido-lista">
            {movimentacoesRecentes.map((item) => (
              <li key={item.chave} className="cliente-painel-expandido-item">
                <div className="cliente-painel-expandido-item-info">
                  <span className="sgcr-mono-sm sgcr-texto-tabular cliente-painel-expandido-data">
                    {formatarDataCurtaBR(item.dataHora)}
                  </span>
                  <span className="cliente-painel-expandido-descricao">
                    {item.descricao}
                  </span>
                </div>

                <div className="cliente-painel-expandido-item-valor">
                  <strong
                    className={`sgcr-texto-tabular ${
                      item.tipo === 'pagamento' ? 'cliente-valor-sucesso' : ''
                    }`}
                  >
                    {formatarMoedaBRL(item.valorTotal)}
                  </strong>
                  <span className={item.classeStatus}>{item.rotuloStatus}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  function renderizarConteudoTabela() {
    if (carregando && clientes.length === 0) {
      return (
        <div className="cliente-tabela-carregando" role="status">
          <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
          <span>Carregando clientes...</span>
        </div>
      );
    }

    if (clientes.length === 0) {
      return (
        <div className="sgcr-estado-vazio cliente-tabela-vazia">
          <i className="fa-solid fa-users" aria-hidden="true" />
          <p>
            {possuiFiltroAtivo
              ? 'Nenhum cliente encontrado para os filtros aplicados.'
              : 'Nenhum cliente cadastrado até o momento.'}
          </p>
          {!possuiFiltroAtivo && (
            <button
              type="button"
              className="sgcr-btn-primary"
              onClick={aoCadastrarNovo}
            >
              <i className="fa-solid fa-user-plus" aria-hidden="true" />
              <span>Cadastrar Clientes</span>
            </button>
          )}
        </div>
      );
    }

    return (
      <>
        {/* Visão em blocos para Mobile e Tablet (< 992px) — sem scroll horizontal */}
        <div className="cliente-lista-mobile">
          <header className="cliente-lista-mobile-cabecalho">
            <span className="sgcr-label-sm">CLIENTES</span>
            <span className="sgcr-label-sm cliente-lista-mobile-cabecalho-dir">
              DÍVIDA &amp; AÇÕES
            </span>
          </header>

          <div className="cliente-lista-mobile-itens">
            {clientes.map((cliente) => {
              const { ehBalcao, possuiDivida, classeSituacao, rotuloSituacao } =
                obterSituacaoVisualCliente(cliente);
              const expandido = clienteExpandidoId === cliente.id;
              const idPainelMobile = `historico-cliente-mobile-${cliente.id}`;

              return (
                <article
                  key={cliente.id}
                  className={`cliente-card-mobile${
                    expandido ? ' cliente-card-mobile--expandido' : ''
                  }`}
                >
                  <div className="cliente-card-mobile-topo">
                    <div className="cliente-card-mobile-identidade">
                      <h3 className="cliente-nome-principal cliente-card-mobile-nome">
                        {cliente.nome}
                      </h3>
                      <span className="sgcr-mono-sm sgcr-texto-tabular cliente-card-mobile-tel">
                        {formatarTelefoneBR(cliente.telefone)}
                      </span>
                    </div>
                    <span className={classeSituacao}>{rotuloSituacao}</span>
                  </div>

                  <div className="cliente-card-mobile-meio">
                    <div className="cliente-divida-celula">
                      <strong
                        className={`sgcr-texto-tabular cliente-divida-valor ${
                          possuiDivida ? 'cliente-valor-erro' : 'cliente-valor-sucesso'
                        }`}
                      >
                        {formatarMoedaBRL(cliente.saldoDevedor)}
                      </strong>
                      <span className="sgcr-linha-subtitulo">
                        {possuiDivida ? 'Saldo em aberto' : 'Sem débitos em aberto'}
                      </span>
                    </div>

                    {renderizarAcoesCliente(cliente, ehBalcao, expandido, idPainelMobile)}
                  </div>

                  {expandido && (
                    <div id={idPainelMobile} className="cliente-card-mobile-historico">
                      {renderizarPainelHistorico(cliente)}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>

        {/* Tabela tradicional para Desktop (>= 992px) */}
        <div className="cliente-tabela-scroll">
          <table className="cliente-tabela">
            <thead>
              <tr>
                <th scope="col">CLIENTE</th>
                <th scope="col">DÍVIDA TOTAL</th>
                <th scope="col">CONTATO</th>
                <th scope="col">STATUS</th>
                <th scope="col" className="cliente-col-acoes">
                  AÇÕES
                </th>
              </tr>
            </thead>
            <tbody>
              {clientes.map((cliente) => {
                const { ehBalcao, possuiDivida, classeSituacao, rotuloSituacao } =
                  obterSituacaoVisualCliente(cliente);
                const expandido = clienteExpandidoId === cliente.id;
                const idPainelTabela = `historico-cliente-tabela-${cliente.id}`;

                return (
                  <Fragment key={cliente.id}>
                    <tr className={expandido ? 'cliente-linha-ativa' : undefined}>
                      <td>
                        <span className="cliente-nome-principal">{cliente.nome}</span>
                      </td>
                      <td>
                        <div className="cliente-divida-celula">
                          <strong
                            className={`sgcr-texto-tabular cliente-divida-valor ${
                              possuiDivida
                                ? 'cliente-valor-erro'
                                : 'cliente-valor-sucesso'
                            }`}
                          >
                            {formatarMoedaBRL(cliente.saldoDevedor)}
                          </strong>
                          <span className="sgcr-linha-subtitulo">
                            {possuiDivida ? 'Saldo em aberto' : 'Sem débitos em aberto'}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="sgcr-mono-sm sgcr-texto-tabular">
                          {formatarTelefoneBR(cliente.telefone)}
                        </span>
                      </td>
                      <td>
                        <span className={classeSituacao}>{rotuloSituacao}</span>
                      </td>
                      <td className="cliente-celula-acoes">
                        {renderizarAcoesCliente(
                          cliente,
                          ehBalcao,
                          expandido,
                          idPainelTabela
                        )}
                      </td>
                    </tr>

                    {expandido && (
                      <tr id={idPainelTabela} className="cliente-linha-historico">
                        <td colSpan={5}>{renderizarPainelHistorico(cliente)}</td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </>
    );
  }

  return (
    <section
      className="sgcr-card cliente-tabela-card"
      aria-label="Lista de clientes"
      aria-busy={carregando || undefined}
    >
      {renderizarConteudoTabela()}

      {paginacao.totalElementos > 0 && (
        <div className="cliente-tabela-rodape">
          <PaginacaoControle {...paginacao} />
        </div>
      )}
    </section>
  );
}
