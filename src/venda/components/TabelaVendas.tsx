import {
  PaginacaoControle,
  type PaginacaoControleProps,
} from '../../infrastructure/components/PaginacaoControle.tsx';
import {
  formatarDataBR,
  formatarMoedaBRL,
} from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/venda.css';
import { calcularDataVencimentoFiado } from '../services/venda-service.ts';
import type { VendaResponseDTO } from '../types/venda-types.ts';
import {
  ROTULOS_FORMA_PAGAMENTO,
  ROTULOS_STATUS_VENDA,
} from '../types/venda-types.ts';
import {
  obterClasseMetodoVenda,
  obterClasseStatusVenda,
} from './VisualizarVendaModal.tsx';

export interface TabelaVendasProps {
  vendas: VendaResponseDTO[];
  carregando: boolean;
  podeCancelarVenda: boolean;
  aoVisualizarVenda: (venda: VendaResponseDTO) => void;
  aoSolicitarExclusao: (venda: VendaResponseDTO) => void;
  paginacao: PaginacaoControleProps;
  aoAbrirPdv: () => void;
}

interface ResumoVisualVenda {
  nomeCliente: string;
  vendaCancelada: boolean;
  subtituloValor: string;
  classeValor: string;
  dataFormatada: string;
  rotuloFormaPagamento: string;
  rotuloStatus: string;
}

function obterResumoVisualVenda(venda: VendaResponseDTO): ResumoVisualVenda {
  const nomeCliente = venda.clienteNome?.trim() || 'Não Identificado';
  const vendaCancelada = venda.statusVenda === 'CANCELADA';
  const vendaFiado = venda.formaPagamento === 'FIADO';

  const subtituloValor = vendaCancelada
    ? 'Cancelada / estornada'
    : vendaFiado
      ? `Vence em ${formatarDataBR(calcularDataVencimentoFiado(venda.dataHora))}`
      : 'Pago à vista';

  const classeValor = vendaCancelada
    ? 'venda-tabela-valor venda-tabela-valor--cancelada'
    : vendaFiado
      ? 'venda-tabela-valor venda-tabela-valor--fiado'
      : 'venda-tabela-valor';

  return {
    nomeCliente,
    vendaCancelada,
    subtituloValor,
    classeValor,
    dataFormatada: formatarDataBR(venda.dataHora),
    rotuloFormaPagamento: ROTULOS_FORMA_PAGAMENTO[venda.formaPagamento].toUpperCase(),
    rotuloStatus: ROTULOS_STATUS_VENDA[venda.statusVenda].toUpperCase(),
  };
}

/**
 * Listagem responsiva do histórico de vendas: blocos verticais no mobile/tablet
 * e tabela no desktop, com paginação e ações por perfil (SEC-02 / DOM-05).
 */
export function TabelaVendas({
  vendas,
  carregando,
  podeCancelarVenda,
  aoVisualizarVenda,
  aoSolicitarExclusao,
  paginacao,
  aoAbrirPdv,
}: TabelaVendasProps) {
  function renderizarAcoesVenda(venda: VendaResponseDTO, vendaCancelada: boolean) {
    return (
      <div className="venda-acoes-grupo">
        <button
          type="button"
          className="venda-btn-visualizar"
          aria-label={`Visualizar venda #${venda.id}`}
          title="Visualizar venda"
          onClick={() => aoVisualizarVenda(venda)}
        >
          <i className="fa-regular fa-eye" aria-hidden="true" />
        </button>

        {podeCancelarVenda && (
          <button
            type="button"
            className="venda-btn-excluir"
            aria-label={`Excluir venda #${venda.id}`}
            title={
              vendaCancelada ? 'Venda já cancelada' : 'Excluir venda (cancelar)'
            }
            disabled={vendaCancelada}
            onClick={() => aoSolicitarExclusao(venda)}
          >
            <i className="fa-regular fa-trash-can" aria-hidden="true" />
          </button>
        )}
      </div>
    );
  }

  return (
    <section className="sgcr-card venda-tabela-card" aria-label="Listagem de vendas">
      {carregando && vendas.length === 0 ? (
        <div className="venda-tabela-carregando" aria-busy="true">
          <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
          <span>Carregando vendas...</span>
        </div>
      ) : !carregando && vendas.length === 0 ? (
        <div className="sgcr-estado-vazio venda-tabela-vazia">
          <i className="fa-solid fa-cart-shopping" aria-hidden="true" />
          <p>Ainda não há vendas registradas.</p>
          <button type="button" className="sgcr-btn-primary" onClick={aoAbrirPdv}>
            <i className="fa-solid fa-cash-register" aria-hidden="true" />
            <span>Ir para o PDV</span>
          </button>
        </div>
      ) : (
        <>
          {/* Visão em blocos para Mobile e Tablet (< 992px) — sem scroll horizontal */}
          <div
            className="venda-lista-mobile"
            aria-busy={carregando ? true : undefined}
          >
            <header className="venda-lista-mobile-cabecalho">
              <span className="sgcr-label-sm">VENDAS</span>
              <span className="sgcr-label-sm venda-lista-mobile-cabecalho-dir">
                VALOR &amp; AÇÕES
              </span>
            </header>

            <div className="venda-lista-mobile-itens">
              {vendas.map((venda) => {
                const resumo = obterResumoVisualVenda(venda);

                return (
                  <article key={venda.id} className="venda-card-mobile">
                    <div className="venda-card-mobile-topo">
                      <div className="venda-card-mobile-identidade">
                        <h3 className="venda-card-mobile-nome">
                          {resumo.nomeCliente}
                        </h3>
                        <span className="venda-card-mobile-registro sgcr-texto-tabular">
                          Venda #{venda.id}
                        </span>
                        <span className="venda-card-mobile-meta sgcr-texto-tabular">
                          {resumo.dataFormatada} • {resumo.rotuloFormaPagamento}
                        </span>
                      </div>

                      <span className={obterClasseStatusVenda(venda.statusVenda)}>
                        {resumo.rotuloStatus}
                      </span>
                    </div>

                    <div className="venda-card-mobile-meio">
                      <div className="venda-card-mobile-valores">
                        <strong className={`${resumo.classeValor} sgcr-texto-tabular`}>
                          {formatarMoedaBRL(venda.valorTotal)}
                        </strong>
                        <span className="venda-tabela-valor-sub">
                          {resumo.subtituloValor}
                        </span>
                      </div>

                      {renderizarAcoesVenda(venda, resumo.vendaCancelada)}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Tabela tradicional para Desktop (>= 992px) */}
          <div
            className="venda-tabela-scroll"
            aria-busy={carregando ? true : undefined}
          >
            <table className="venda-tabela">
              <thead>
                <tr>
                  <th scope="col">CLIENTE</th>
                  <th scope="col">REGISTRO</th>
                  <th scope="col">VALOR</th>
                  <th scope="col">DATA</th>
                  <th scope="col">MÉTODO</th>
                  <th scope="col">STATUS</th>
                  <th scope="col" className="venda-tabela-col-acoes">
                    AÇÕES
                  </th>
                </tr>
              </thead>
              <tbody>
                {vendas.map((venda) => {
                  const resumo = obterResumoVisualVenda(venda);

                  return (
                    <tr key={venda.id}>
                      <td className="venda-tabela-cliente">{resumo.nomeCliente}</td>

                      <td>
                        <strong className="venda-tabela-registro-id sgcr-texto-tabular">
                          Venda #{venda.id}
                        </strong>
                        <span className="venda-tabela-registro-sub">
                          Ver itens no detalhe
                        </span>
                      </td>

                      <td>
                        <strong className={`${resumo.classeValor} sgcr-texto-tabular`}>
                          {formatarMoedaBRL(venda.valorTotal)}
                        </strong>
                        <span className="venda-tabela-valor-sub">
                          {resumo.subtituloValor}
                        </span>
                      </td>

                      <td className="venda-tabela-data sgcr-texto-tabular">
                        {resumo.dataFormatada}
                      </td>

                      <td>
                        <span className={obterClasseMetodoVenda(venda.formaPagamento)}>
                          {resumo.rotuloFormaPagamento}
                        </span>
                      </td>

                      <td>
                        <span className={obterClasseStatusVenda(venda.statusVenda)}>
                          {resumo.rotuloStatus}
                        </span>
                      </td>

                      <td className="venda-tabela-acoes">
                        {renderizarAcoesVenda(venda, resumo.vendaCancelada)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="venda-tabela-rodape">
            <PaginacaoControle {...paginacao} />
          </div>
        </>
      )}
    </section>
  );
}
