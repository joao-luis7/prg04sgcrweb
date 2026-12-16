import '../assets/css/categoria.css';
import type { FiltroDisponibilidadeCategoria } from '../types/categoria-types.ts';

export interface BarraFiltrosCategoriasProps {
  termoBusca: string;
  filtroDisponibilidade: FiltroDisponibilidadeCategoria;
  aoMudarTermoBusca: (valor: string) => void;
  aoMudarFiltroDisponibilidade: (filtro: FiltroDisponibilidadeCategoria) => void;
  desabilitado?: boolean;
}

const OPCOES_DISPONIBILIDADE: Array<{
  valor: FiltroDisponibilidadeCategoria;
  rotulo: string;
}> = [
  { valor: 'todos', rotulo: 'Todas' },
  { valor: 'ativo', rotulo: 'Ativo' },
  { valor: 'inativo', rotulo: 'Inativo' },
];

/**
 * Barra de busca por ID/nome e filtros de disponibilidade de categorias.
 */
export function BarraFiltrosCategorias({
  termoBusca,
  filtroDisponibilidade,
  aoMudarTermoBusca,
  aoMudarFiltroDisponibilidade,
  desabilitado = false,
}: BarraFiltrosCategoriasProps) {
  return (
    <section
      aria-label="Busca e filtros de categorias"
      className="categoria-filtros-barra"
    >
      <div className="categoria-busca-campo">
        <i
          className="fa-solid fa-magnifying-glass categoria-busca-icone"
          aria-hidden="true"
        />
        <input
          type="search"
          className="categoria-busca-input"
          placeholder="Buscar categoria por ID ou nome..."
          aria-label="Buscar categoria por ID ou nome"
          value={termoBusca}
          onChange={(evento) => aoMudarTermoBusca(evento.target.value)}
          disabled={desabilitado}
        />
        {termoBusca.length > 0 && (
          <button
            type="button"
            className="categoria-busca-limpar"
            onClick={() => aoMudarTermoBusca('')}
            aria-label="Limpar busca"
            disabled={desabilitado}
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        )}
      </div>

      <div
        className="categoria-chips-grupo"
        role="group"
        aria-label="Filtrar por disponibilidade"
      >
        {OPCOES_DISPONIBILIDADE.map((opcao) => {
          const ativo = filtroDisponibilidade === opcao.valor;
          return (
            <button
              key={opcao.valor}
              type="button"
              className={`categoria-chip${ativo ? ' categoria-chip--ativo' : ''}`}
              aria-pressed={ativo}
              onClick={() => aoMudarFiltroDisponibilidade(opcao.valor)}
              disabled={desabilitado}
            >
              {opcao.rotulo}
            </button>
          );
        })}
      </div>
    </section>
  );
}
