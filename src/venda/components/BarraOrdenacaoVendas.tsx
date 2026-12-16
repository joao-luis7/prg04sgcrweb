import { useId } from 'react';
import type { FormEvent } from 'react';
import '../assets/css/venda.css';
import type { OrdenacaoVendas } from '../types/venda-types.ts';

export interface BarraOrdenacaoVendasProps {
  ordenacaoSelecionada: OrdenacaoVendas;
  totalRegistros: number | null;
  aoMudarOrdenacao: (ordenacao: OrdenacaoVendas) => void;
  aoAplicarOrdenacao: () => void;
  desabilitado?: boolean;
}

const ROTULOS_ORDENACAO: Record<OrdenacaoVendas, string> = {
  data_desc: 'Data: Recente',
  valor_desc: 'Valor: Maior',
  nome_asc: 'Cliente: A-Z',
};

/**
 * Barra de ordenação server-side do histórico de vendas (Spring Pageable).
 */
export function BarraOrdenacaoVendas({
  ordenacaoSelecionada,
  totalRegistros,
  aoMudarOrdenacao,
  aoAplicarOrdenacao,
  desabilitado = false,
}: BarraOrdenacaoVendasProps) {
  const idOrdenacao = useId();

  const textoTotal =
    totalRegistros === null
      ? 'Histórico de vendas'
      : `${totalRegistros} venda(s) no histórico`;

  function lidarComEnvio(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    aoAplicarOrdenacao();
  }

  return (
    <section className="sgcr-card venda-ordenacao-card" aria-label="Ordenação de vendas">
      <form className="venda-ordenacao-form" onSubmit={lidarComEnvio}>
        <p className="venda-ordenacao-resumo sgcr-texto-tabular">{textoTotal}</p>

        <div className="venda-ordenacao-linha">
          <div className="venda-ordenacao-campo">
            <label className="venda-ordenacao-rotulo" htmlFor={idOrdenacao}>
              ORDENAR POR
            </label>
            <select
              id={idOrdenacao}
              className="venda-ordenacao-select"
              value={ordenacaoSelecionada}
              onChange={(evento) =>
                aoMudarOrdenacao(evento.target.value as OrdenacaoVendas)
              }
              disabled={desabilitado}
            >
              {(Object.keys(ROTULOS_ORDENACAO) as OrdenacaoVendas[]).map(
                (ordenacao) => (
                  <option key={ordenacao} value={ordenacao}>
                    {ROTULOS_ORDENACAO[ordenacao]}
                  </option>
                )
              )}
            </select>
          </div>

          <button
            type="submit"
            className="sgcr-btn-secondary venda-btn-aplicar"
            disabled={desabilitado}
          >
            <i className="fa-solid fa-arrow-down-wide-short" aria-hidden="true" />
            <span>APLICAR</span>
          </button>
        </div>
      </form>
    </section>
  );
}
