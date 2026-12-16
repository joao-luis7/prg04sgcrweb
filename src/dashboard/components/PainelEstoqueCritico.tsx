import type { RefObject } from 'react';
import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import { ESTOQUE_MINIMO_CRITICO } from '../../produto/services/produto-service.ts';
import type { ProdutoResponseDTO } from '../../produto/types/produto-types.ts';

export interface PainelEstoqueCriticoProps {
  produtosEstoqueCritico: ProdutoResponseDTO[];
  secaoRef: RefObject<HTMLElement | null>;
}

/**
 * Painel de alerta para produtos ativos com estoque igual ou inferior a 5 unidades (DOM-06).
 */
export function PainelEstoqueCritico({
  produtosEstoqueCritico,
  secaoRef,
}: PainelEstoqueCriticoProps) {
  const possuiEstoqueCritico = produtosEstoqueCritico.length > 0;

  return (
    <section
      ref={secaoRef}
      className="sgcr-card dash-secao-card"
      aria-label="Alerta de Estoque Crítico"
    >
      <div className="sgcr-linha-entre">
        <h2 className="dash-secao-titulo">
          Alerta de Estoque Crítico (&le; {ESTOQUE_MINIMO_CRITICO} unidades)
        </h2>
        {possuiEstoqueCritico && (
          <span className="sgcr-pill-erro">
            {produtosEstoqueCritico.length} produto(s)
          </span>
        )}
      </div>

      {!possuiEstoqueCritico ? (
        <p className="sgcr-linha-subtitulo">
          Todos os produtos ativos estão acima do nível mínimo de{' '}
          {ESTOQUE_MINIMO_CRITICO} unidades.
        </p>
      ) : (
        <div className="sgcr-lista-faixas">
          {produtosEstoqueCritico.map((produto) => (
            <div key={produto.id} className="sgcr-item-faixa">
              <div className="sgcr-flex-coluna-min0">
                <strong className="sgcr-linha-titulo">{produto.nome}</strong>
                <span className="sgcr-linha-subtitulo">
                  {produto.categoriaNome?.trim() || 'Sem categoria'} •{' '}
                  {formatarMoedaBRL(produto.precoUnidade)}
                </span>
              </div>

              <span className="sgcr-pill-erro">{produto.quantidadeEstoque} un.</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
