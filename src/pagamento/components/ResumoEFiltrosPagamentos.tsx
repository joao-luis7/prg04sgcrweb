import { useId } from 'react';
import type { FormEvent } from 'react';
import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/pagamento.css';
import type { OrdenacaoPagamentos } from '../types/pagamento-types.ts';

export interface ResumoEFiltrosPagamentosProps {
  faturamentoUltimos30Dias: number | null;
  carregandoFaturamento: boolean;
  termoBusca: string;
  ordenacaoSelecionada: OrdenacaoPagamentos;
  aoMudarTermoBusca: (valor: string) => void;
  aoLimparBusca: () => void;
  aoMudarOrdenacao: (ordenacao: OrdenacaoPagamentos) => void;
  aoAplicarFiltros: () => void;
  desabilitado?: boolean;
}

const OPCOES_ORDENACAO: Array<{ valor: OrdenacaoPagamentos; rotulo: string }> = [
  { valor: 'data_desc', rotulo: 'Data: Recente' },
  { valor: 'valor_desc', rotulo: 'Valor: Maior' },
  { valor: 'nome_asc', rotulo: 'Nome: A-Z' },
];

function interpretarOrdenacao(valor: string): OrdenacaoPagamentos | null {
  const encontrada = OPCOES_ORDENACAO.find((opcao) => opcao.valor === valor);
  return encontrada ? encontrada.valor : null;
}

/**
 * Faixa superior do painel de pagamentos com card de total recebido (30 dias) e filtros de busca/ordenação.
 */
export function ResumoEFiltrosPagamentos({
  faturamentoUltimos30Dias,
  carregandoFaturamento,
  termoBusca,
  ordenacaoSelecionada,
  aoMudarTermoBusca,
  aoLimparBusca,
  aoMudarOrdenacao,
  aoAplicarFiltros,
  desabilitado = false,
}: ResumoEFiltrosPagamentosProps) {
  const idSelectOrdenacao = useId();

  function lidarComEnvio(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    if (desabilitado) {
      return;
    }
    aoAplicarFiltros();
  }

  let textoFaturamento: string;
  if (carregandoFaturamento) {
    textoFaturamento = 'Carregando...';
  } else if (faturamentoUltimos30Dias === null) {
    textoFaturamento = '—';
  } else {
    textoFaturamento = formatarMoedaBRL(faturamentoUltimos30Dias);
  }

  return (
    <section
      className="pagamento-topo-grid"
      aria-label="Resumo financeiro e filtros de pagamentos"
    >
      <article className="sgcr-card pagamento-kpi-card">
        <div className="sgcr-linha-entre">
          <span className="pagamento-kpi-titulo">Total Recebido</span>
          <i
            className="fa-solid fa-money-bill-wave pagamento-kpi-icone"
            aria-hidden="true"
          />
        </div>

        <strong
          className={`pagamento-kpi-valor sgcr-texto-tabular${
            carregandoFaturamento ? ' pagamento-kpi-valor--carregando' : ''
          }`}
        >
          {textoFaturamento}
        </strong>

        <p className="sgcr-linha-subtitulo">
          Últimos 30 dias · PIX • Cartão • Dinheiro
        </p>
      </article>

      <article className="sgcr-card pagamento-filtros-card">
        <form
          className="pagamento-filtros-form"
          role="search"
          onSubmit={lidarComEnvio}
        >
          <div className="pagamento-busca-campo">
            <i
              className="fa-solid fa-magnifying-glass pagamento-busca-icone"
              aria-hidden="true"
            />
            <input
              type="search"
              className="pagamento-busca-input"
              placeholder="Pesquisar por nome ou telefone..."
              aria-label="Pesquisar por nome ou telefone"
              value={termoBusca}
              onChange={(evento) => aoMudarTermoBusca(evento.target.value)}
              disabled={desabilitado}
            />
            {termoBusca.length > 0 && (
              <button
                type="button"
                className="pagamento-busca-limpar"
                aria-label="Limpar busca"
                onClick={aoLimparBusca}
                disabled={desabilitado}
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="pagamento-filtros-linha">
            <div className="pagamento-ordenacao-campo">
              <label
                htmlFor={idSelectOrdenacao}
                className="pagamento-filtro-rotulo"
              >
                ORDENAR POR
              </label>
              <select
                id={idSelectOrdenacao}
                className="sgcr-input pagamento-ordenacao-select"
                value={ordenacaoSelecionada}
                onChange={(evento) => {
                  const novaOrdenacao = interpretarOrdenacao(evento.target.value);
                  if (novaOrdenacao) {
                    aoMudarOrdenacao(novaOrdenacao);
                  }
                }}
                disabled={desabilitado}
              >
                {OPCOES_ORDENACAO.map((opcao) => (
                  <option key={opcao.valor} value={opcao.valor}>
                    {opcao.rotulo}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="sgcr-btn-secondary pagamento-btn-aplicar"
              disabled={desabilitado}
            >
              APLICAR
            </button>
          </div>
        </form>
      </article>
    </section>
  );
}
