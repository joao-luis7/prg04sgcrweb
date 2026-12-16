import type { CategoriaResponseDTO } from '../../categoria/types/categoria-types.ts';
import '../assets/css/produto.css';
import type { FiltroCategoriaProduto } from '../types/produto-types.ts';

export interface BarraFiltrosProdutosProps {
  termoBusca: string;
  categorias: CategoriaResponseDTO[];
  categoriaSelecionada: FiltroCategoriaProduto;
  aoMudarTermoBusca: (valor: string) => void;
  aoMudarCategoria: (categoria: FiltroCategoriaProduto) => void;
  desabilitado?: boolean;
}

/**
 * Barra de busca por ID/nome/categoria e chips dinâmicos de categoria (scroll horizontal no mobile).
 */
export function BarraFiltrosProdutos({
  termoBusca,
  categorias,
  categoriaSelecionada,
  aoMudarTermoBusca,
  aoMudarCategoria,
  desabilitado = false,
}: BarraFiltrosProdutosProps) {
  return (
    <section
      aria-label="Busca e filtros de produtos"
      className="produto-filtros-barra"
    >
      <div className="produto-busca-campo">
        <i
          className="fa-solid fa-magnifying-glass produto-busca-icone"
          aria-hidden="true"
        />
        <input
          type="search"
          className="produto-busca-input"
          placeholder="Buscar produto por ID, nome ou categoria..."
          aria-label="Buscar produto por ID, nome ou categoria"
          value={termoBusca}
          onChange={(evento) => aoMudarTermoBusca(evento.target.value)}
          disabled={desabilitado}
        />
        {termoBusca.length > 0 && (
          <button
            type="button"
            className="produto-busca-limpar"
            onClick={() => aoMudarTermoBusca('')}
            aria-label="Limpar busca"
            disabled={desabilitado}
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        )}
      </div>

      <div
        className="produto-chips-grupo"
        role="group"
        aria-label="Filtrar por categoria"
      >
        <button
          type="button"
          className={`produto-chip${
            categoriaSelecionada === 'todos' ? ' produto-chip--ativo' : ''
          }`}
          aria-pressed={categoriaSelecionada === 'todos'}
          onClick={() => aoMudarCategoria('todos')}
          disabled={desabilitado}
        >
          Todos
        </button>

        {categorias.map((categoria) => {
          const ativo = categoriaSelecionada === categoria.id;
          return (
            <button
              key={categoria.id}
              type="button"
              className={`produto-chip${ativo ? ' produto-chip--ativo' : ''}`}
              aria-pressed={ativo}
              onClick={() => aoMudarCategoria(categoria.id)}
              disabled={desabilitado}
            >
              {categoria.nome}
            </button>
          );
        })}
      </div>
    </section>
  );
}
