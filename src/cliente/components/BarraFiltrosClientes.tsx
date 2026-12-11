import '../assets/css/cliente.css';
import type { FiltroSituacaoCliente } from '../types/cliente-types.ts';

/**
 * Propriedades aceitas pela barra de busca e filtros de situação de clientes.
 */
export interface BarraFiltrosClientesProps {
  termoBusca: string;
  filtroSituacao: FiltroSituacaoCliente;
  aoMudarTermoBusca: (valor: string) => void;
  aoMudarFiltroSituacao: (filtro: FiltroSituacaoCliente) => void;
  desabilitado?: boolean;
}

const OPCOES_FILTRO_SITUACAO: ReadonlyArray<{
  valor: FiltroSituacaoCliente;
  rotulo: string;
}> = [
  { valor: 'todos', rotulo: 'Todos' },
  { valor: 'em_dia', rotulo: 'Em dia' },
  { valor: 'com_divida', rotulo: 'Com dívida' },
];

/**
 * Barra de pesquisa por nome ou telefone e filtro rápido por situação financeira.
 */
export function BarraFiltrosClientes({
  termoBusca,
  filtroSituacao,
  aoMudarTermoBusca,
  aoMudarFiltroSituacao,
  desabilitado = false,
}: BarraFiltrosClientesProps) {
  return (
    <section
      className="sgcr-card cliente-filtros-barra"
      aria-label="Filtros de clientes"
    >
      <div className="cliente-busca-campo">
        <i
          className="fa-solid fa-magnifying-glass cliente-busca-icone"
          aria-hidden="true"
        />
        <input
          type="search"
          className="cliente-busca-input"
          aria-label="Pesquisar por nome ou telefone"
          placeholder="Pesquisar por nome ou telefone..."
          value={termoBusca}
          onChange={(evento) => aoMudarTermoBusca(evento.target.value)}
          disabled={desabilitado}
        />
        {termoBusca.length > 0 && (
          <button
            type="button"
            className="cliente-busca-limpar"
            onClick={() => aoMudarTermoBusca('')}
            disabled={desabilitado}
            aria-label="Limpar busca"
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        )}
      </div>

      <div
        className="cliente-chips-grupo"
        role="group"
        aria-label="Filtrar por situação"
      >
        {OPCOES_FILTRO_SITUACAO.map((opcao) => {
          const ativo = filtroSituacao === opcao.valor;
          return (
            <button
              key={opcao.valor}
              type="button"
              className={`cliente-chip${ativo ? ' cliente-chip--ativo' : ''}`}
              aria-pressed={ativo}
              disabled={desabilitado}
              onClick={() => aoMudarFiltroSituacao(opcao.valor)}
            >
              {opcao.rotulo}
            </button>
          );
        })}
      </div>
    </section>
  );
}
