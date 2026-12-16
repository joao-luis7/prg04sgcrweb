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
import { ROTULOS_FORMA_PAGAMENTO } from '../../venda/types/venda-types.ts';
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

const LIMITE_PAGAMENTOS_RECENTES = 3;

function formatarDataCurtaBR(dataIso: string | null | undefined): string {
  const dataFormatada = formatarDataBR(dataIso);
  if (dataFormatada === '—' || dataFormatada.length < 5) {
    return '—';
  }
  return dataFormatada.slice(0, 5);
}

function ordenarPagamentosRecentes(
  pagamentos: PagamentoResponseDTO[]
): PagamentoResponseDTO[] {
  return [...pagamentos]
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
    .slice(0, LIMITE_PAGAMENTOS_RECENTES);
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
    const pagamentosRecentes = ordenarPagamentosRecentes(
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
            <span>Carregando pagamentos recentes...</span>
          </p>
        ) : erroPagamentos ? (
          <AlertaErro
            mensagem={erroPagamentos}
            aoTentarNovamente={() => aoRecarregarPagamentosCliente(cliente)}
          />
        ) : (
          <>
            {pagamentosRecentes.length === 0 ? (
              <p className="cliente-painel-expandido-vazio">
                Nenhum pagamento registrado para este cliente.
              </p>
            ) : (
              <ul className="cliente-painel-expandido-lista">
                {pagamentosRecentes.map((item) => {
                  const rotuloForma =
                    ROTULOS_FORMA_PAGAMENTO[item.formaPagamento] ?? item.formaPagamento;
                  return (
                    <li key={item.id} className="cliente-painel-expandido-item">
                      <div className="cliente-painel-expandido-item-info">
                        <span className="sgcr-mono-sm sgcr-texto-tabular cliente-painel-expandido-data">
                          {formatarDataCurtaBR(item.dataHora)}
                        </span>
                        <span className="cliente-painel-expandido-descricao">
                          Pagamento via {rotuloForma}
                        </span>
                      </div>

                      <div className="cliente-painel-expandido-item-valor">
                        <strong className="sgcr-texto-tabular cliente-valor-sucesso">
                          {formatarMoedaBRL(item.valorTotal)}
                        </strong>
                        <span className="sgcr-badge-sucesso">Recebido</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            <p className="cliente-painel-expandido-nota">
              <i className="fa-solid fa-circle-info" aria-hidden="true" />
              <span>
                O histórico detalhado de compras entrará assim que{' '}
                <code className="sgcr-mono-sm">
                  GET /vendas/cliente/&#123;idCliente&#125;
                </code>{' '}
                estiver disponível.
              </span>
            </p>
          </>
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
