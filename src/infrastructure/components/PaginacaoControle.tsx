/**
 * Propriedades do componente transversal de paginação para contratos Page<T>.
 */
export interface PaginacaoControleProps {
  paginaAtual: number;
  totalPaginas: number;
  totalElementos: number;
  primeiraPagina: boolean;
  ultimaPagina: boolean;
  carregando?: boolean;
  aoMudarPagina: (novaPagina: number) => void;
}

type ItemPaginacao = number | 'reticencias-inicio' | 'reticencias-fim';

/**
 * Monta a janela compacta de índices (base 0) sem exibir reticências para uma única página oculta.
 */
function gerarItensPaginacao(paginaAtual: number, totalPaginas: number): ItemPaginacao[] {
  if (totalPaginas <= 5) {
    return Array.from({ length: totalPaginas }, (_, indice) => indice);
  }

  const ultimoIndice = totalPaginas - 1;
  const itens: ItemPaginacao[] = [0];

  const inicioJanela = Math.max(1, paginaAtual - 1);
  const fimJanela = Math.min(ultimoIndice - 1, paginaAtual + 1);

  if (inicioJanela > 2) {
    itens.push('reticencias-inicio');
  } else if (inicioJanela === 2) {
    itens.push(1);
  }

  for (let pagina = inicioJanela; pagina <= fimJanela; pagina += 1) {
    itens.push(pagina);
  }

  if (fimJanela < ultimoIndice - 2) {
    itens.push('reticencias-fim');
  } else if (fimJanela === ultimoIndice - 2) {
    itens.push(ultimoIndice - 1);
  }

  itens.push(ultimoIndice);
  return itens;
}

function formatarTotalRegistros(totalElementos: number): string {
  const quantidadeFormatada = totalElementos.toLocaleString('pt-BR');
  return `${quantidadeFormatada} ${totalElementos === 1 ? 'registro' : 'registros'}`;
}

/**
 * Controle compartilhado de paginação para listagens baseadas em PaginaResponseDTO<T>.
 */
export function PaginacaoControle({
  paginaAtual,
  totalPaginas,
  totalElementos,
  primeiraPagina,
  ultimaPagina,
  carregando = false,
  aoMudarPagina,
}: PaginacaoControleProps) {
  if (totalElementos <= 0 || totalPaginas <= 0) {
    return null;
  }

  const paginaSegura = Math.min(Math.max(paginaAtual, 0), totalPaginas - 1);

  if (totalPaginas === 1) {
    return (
      <nav
        className="sgcr-paginacao"
        aria-label="Paginação"
        aria-busy={carregando || undefined}
      >
        <p className="sgcr-paginacao-resumo sgcr-texto-tabular">
          Exibindo {formatarTotalRegistros(totalElementos)}
        </p>
      </nav>
    );
  }

  const desabilitarAnterior = carregando || primeiraPagina || paginaSegura <= 0;
  const desabilitarProxima =
    carregando || ultimaPagina || paginaSegura >= totalPaginas - 1;
  const itensPaginacao = gerarItensPaginacao(paginaSegura, totalPaginas);

  function irParaPagina(novaPagina: number): void {
    if (
      carregando ||
      novaPagina === paginaSegura ||
      novaPagina < 0 ||
      novaPagina >= totalPaginas
    ) {
      return;
    }
    aoMudarPagina(novaPagina);
  }

  return (
    <nav
      className="sgcr-paginacao"
      aria-label="Paginação"
      aria-busy={carregando || undefined}
    >
      <p className="sgcr-paginacao-resumo sgcr-texto-tabular">
        Página {paginaSegura + 1} de {totalPaginas} · {formatarTotalRegistros(totalElementos)}
      </p>

      <div className="sgcr-paginacao-controles">
        <button
          type="button"
          className="sgcr-paginacao-btn sgcr-paginacao-btn--direcao"
          onClick={() => irParaPagina(paginaSegura - 1)}
          disabled={desabilitarAnterior}
          aria-label="Página anterior"
        >
          <i className="fa-solid fa-chevron-left" aria-hidden="true" />
          <span>Anterior</span>
        </button>

        {itensPaginacao.map((item) => {
          if (typeof item !== 'number') {
            return (
              <span
                key={item}
                className="sgcr-paginacao-reticencias"
                aria-hidden="true"
              >
                &hellip;
              </span>
            );
          }

          const numeroExibicao = item + 1;
          const paginaAtiva = item === paginaSegura;

          return (
            <button
              key={item}
              type="button"
              className={`sgcr-paginacao-btn${paginaAtiva ? ' sgcr-paginacao-btn--ativo' : ''}`}
              onClick={() => irParaPagina(item)}
              disabled={carregando}
              aria-current={paginaAtiva ? 'page' : undefined}
              aria-label={`Ir para página ${numeroExibicao}`}
            >
              {numeroExibicao}
            </button>
          );
        })}

        <button
          type="button"
          className="sgcr-paginacao-btn sgcr-paginacao-btn--direcao"
          onClick={() => irParaPagina(paginaSegura + 1)}
          disabled={desabilitarProxima}
          aria-label="Próxima página"
        >
          <span>Próxima</span>
          <i className="fa-solid fa-chevron-right" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
