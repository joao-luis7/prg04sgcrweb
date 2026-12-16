import {
  PaginacaoControle,
  type PaginacaoControleProps,
} from '../../infrastructure/components/PaginacaoControle.tsx';
import {
  formatarDataBR,
  formatarMoedaBRL,
} from '../../infrastructure/utils/formatadores.ts';
import { ROTULOS_FORMA_PAGAMENTO } from '../../venda/types/venda-types.ts';
import '../assets/css/pagamento.css';
import type { PagamentoResponseDTO } from '../types/pagamento-types.ts';
import { obterClasseMetodoPagamento } from './VisualizarPagamentoModal.tsx';

export interface TabelaPagamentosProps {
  pagamentos: PagamentoResponseDTO[];
  carregando: boolean;
  podeGerenciarAdministrativo: boolean;
  aoVisualizarPagamento: (pagamento: PagamentoResponseDTO) => void;
  aoEditarPagamento: (pagamento: PagamentoResponseDTO) => void;
  aoSolicitarExclusao: (pagamento: PagamentoResponseDTO) => void;
  paginacao: PaginacaoControleProps;
  possuiFiltroAtivo: boolean;
  aoRegistrarNovo: () => void;
}

/**
 * Listagem responsiva de pagamentos: blocos verticais no mobile/tablet e tabela no desktop,
 * com controle de permissões (SEC-02) e paginação integrada.
 */
export function TabelaPagamentos({
  pagamentos,
  carregando,
  podeGerenciarAdministrativo,
  aoVisualizarPagamento,
  aoEditarPagamento,
  aoSolicitarExclusao,
  paginacao,
  possuiFiltroAtivo,
  aoRegistrarNovo,
}: TabelaPagamentosProps) {
  function renderizarAcoesPagamento(
    pagamento: PagamentoResponseDTO,
    nomeCliente: string
  ) {
    return (
      <div className="pagamento-acoes-grupo">
        <button
          type="button"
          className="pagamento-btn-visualizar"
          aria-label={`Visualizar pagamento de ${nomeCliente}`}
          title="Visualizar pagamento"
          onClick={() => aoVisualizarPagamento(pagamento)}
        >
          <i className="fa-regular fa-eye" aria-hidden="true" />
        </button>

        {podeGerenciarAdministrativo && (
          <>
            <button
              type="button"
              className="pagamento-btn-editar"
              aria-label={`Editar pagamento de ${nomeCliente}`}
              title="Editar pagamento"
              onClick={() => aoEditarPagamento(pagamento)}
            >
              <i className="fa-solid fa-pen" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="pagamento-btn-excluir"
              aria-label={`Excluir pagamento de ${nomeCliente}`}
              title="Excluir pagamento"
              onClick={() => aoSolicitarExclusao(pagamento)}
            >
              <i className="fa-regular fa-trash-can" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <section
      className="sgcr-card pagamento-tabela-card"
      aria-label="Listagem de pagamentos"
    >
      {carregando && pagamentos.length === 0 ? (
        <div className="pagamento-tabela-carregando" aria-busy="true">
          <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
          <span>Carregando pagamentos...</span>
        </div>
      ) : !carregando && pagamentos.length === 0 ? (
        <div className="sgcr-estado-vazio pagamento-tabela-vazia">
          <i
            className={
              possuiFiltroAtivo
                ? 'fa-solid fa-magnifying-glass'
                : 'fa-solid fa-money-bill-wave'
            }
            aria-hidden="true"
          />
          <p>
            {possuiFiltroAtivo
              ? 'Nenhum pagamento encontrado para o cliente pesquisado.'
              : 'Ainda não há pagamentos registrados.'}
          </p>
          {!possuiFiltroAtivo && (
            <button
              type="button"
              className="sgcr-btn-primary"
              onClick={aoRegistrarNovo}
            >
              <i className="fa-solid fa-plus" aria-hidden="true" />
              <span>Registrar Pagamento</span>
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Visão em blocos para Mobile e Tablet (< 992px) — sem scroll horizontal */}
          <div
            className="pagamento-lista-mobile"
            aria-busy={carregando ? true : undefined}
          >
            <header className="pagamento-lista-mobile-cabecalho">
              <span className="sgcr-label-sm">PAGAMENTOS</span>
              <span className="sgcr-label-sm pagamento-lista-mobile-cabecalho-dir">
                MÉTODO &amp; AÇÕES
              </span>
            </header>

            <div className="pagamento-lista-mobile-itens">
              {pagamentos.map((pagamento) => {
                const nomeCliente =
                  pagamento.clienteNome?.trim() || 'Não identificado';

                return (
                  <article key={pagamento.id} className="pagamento-card-mobile">
                    <div className="pagamento-card-mobile-topo">
                      <div className="pagamento-card-mobile-identidade">
                        <h3 className="pagamento-card-mobile-nome">{nomeCliente}</h3>
                        <span className="pagamento-card-mobile-data sgcr-texto-tabular">
                          {formatarDataBR(pagamento.dataHora)}
                        </span>
                      </div>

                      <span
                        className={obterClasseMetodoPagamento(
                          pagamento.formaPagamento
                        )}
                      >
                        {ROTULOS_FORMA_PAGAMENTO[
                          pagamento.formaPagamento
                        ].toUpperCase()}
                      </span>
                    </div>

                    <div className="pagamento-card-mobile-meio">
                      <strong className="pagamento-card-mobile-valor sgcr-texto-tabular">
                        {formatarMoedaBRL(pagamento.valorTotal)}
                      </strong>

                      {renderizarAcoesPagamento(pagamento, nomeCliente)}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Tabela tradicional para Desktop (>= 992px) */}
          <div
            className="pagamento-tabela-scroll"
            aria-busy={carregando ? true : undefined}
          >
            <table className="pagamento-tabela">
              <thead>
                <tr>
                  <th scope="col">CLIENTE</th>
                  <th scope="col">VALOR</th>
                  <th scope="col">DATA</th>
                  <th scope="col">MÉTODO</th>
                  <th scope="col" className="pagamento-tabela-col-acoes">
                    AÇÕES
                  </th>
                </tr>
              </thead>
              <tbody>
                {pagamentos.map((pagamento) => {
                  const nomeCliente =
                    pagamento.clienteNome?.trim() || 'Não identificado';

                  return (
                    <tr key={pagamento.id}>
                      <td className="pagamento-tabela-cliente">{nomeCliente}</td>
                      <td className="pagamento-tabela-valor sgcr-texto-tabular">
                        {formatarMoedaBRL(pagamento.valorTotal)}
                      </td>
                      <td className="pagamento-tabela-data sgcr-texto-tabular">
                        {formatarDataBR(pagamento.dataHora)}
                      </td>
                      <td>
                        <span
                          className={obterClasseMetodoPagamento(
                            pagamento.formaPagamento
                          )}
                        >
                          {ROTULOS_FORMA_PAGAMENTO[
                            pagamento.formaPagamento
                          ].toUpperCase()}
                        </span>
                      </td>
                      <td className="pagamento-tabela-acoes">
                        {renderizarAcoesPagamento(pagamento, nomeCliente)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="pagamento-tabela-rodape">
            <PaginacaoControle {...paginacao} />
          </div>
        </>
      )}
    </section>
  );
}
