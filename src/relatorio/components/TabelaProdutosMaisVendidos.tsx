import { useMemo, useState } from 'react';
import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import type { ProdutoMaisVendidoDTO } from '../types/relatorio-types.ts';

type CriterioOrdenacaoProdutos = 'QUANTIDADE' | 'FATURAMENTO';

export interface TabelaProdutosMaisVendidosProps {
  produtos: ProdutoMaisVendidoDTO[];
  carregando: boolean;
}

export function TabelaProdutosMaisVendidos({
  produtos,
  carregando,
}: TabelaProdutosMaisVendidosProps) {
  const [ordenacao, definirOrdenacao] =
    useState<CriterioOrdenacaoProdutos>('QUANTIDADE');

  const produtosOrdenados = useMemo(() => {
    const copia = [...produtos];
    if (ordenacao === 'FATURAMENTO') {
      copia.sort((a, b) => b.totalFaturado - a.totalFaturado);
    } else {
      copia.sort((a, b) => b.quantidadeVendida - a.quantidadeVendida);
    }
    return copia;
  }, [produtos, ordenacao]);

  const faturamentoTotalRanking = useMemo(
    () => produtos.reduce((soma, item) => soma + item.totalFaturado, 0),
    [produtos]
  );

  return (
    <section className="relatorio-bloco" aria-label="Desempenho de Produtos">
      <h2 className="relatorio-bloco-titulo">Desempenho de Produtos</h2>

      <div className="relatorio-secao-card">
        <div className="relatorio-subsecao-topo relatorio-subsecao-topo--wrap">
          <div>
            <h3 className="relatorio-subsecao-titulo">Produtos Mais Vendidos</h3>
            <p className="relatorio-secao-subtitulo">
              Ranking dos itens com maior saída no período filtrado.
            </p>
          </div>

          <div
            className="relatorio-toggle-grupo relatorio-nao-imprimir"
            role="group"
            aria-label="Ordenação do ranking de produtos"
          >
            <button
              type="button"
              className={`relatorio-toggle-btn${
                ordenacao === 'QUANTIDADE' ? ' relatorio-toggle-btn--ativo' : ''
              }`}
              onClick={() => definirOrdenacao('QUANTIDADE')}
              aria-pressed={ordenacao === 'QUANTIDADE'}
            >
              Por Quantidade
            </button>
            <button
              type="button"
              className={`relatorio-toggle-btn${
                ordenacao === 'FATURAMENTO' ? ' relatorio-toggle-btn--ativo' : ''
              }`}
              onClick={() => definirOrdenacao('FATURAMENTO')}
              aria-pressed={ordenacao === 'FATURAMENTO'}
            >
              Por Faturamento
            </button>
          </div>
        </div>

        {carregando && produtosOrdenados.length === 0 ? (
          <p className="relatorio-estado-vazio">Carregando ranking de produtos...</p>
        ) : produtosOrdenados.length === 0 ? (
          <p className="relatorio-estado-vazio">
            Nenhum produto vendido no período selecionado.
          </p>
        ) : (
          <div className="relatorio-tabela-wrap">
            <table className="relatorio-tabela">
              <thead>
                <tr>
                  <th scope="col">Posição</th>
                  <th scope="col">Produto</th>
                  <th scope="col" className="relatorio-col-num">Qtd. Vendida</th>
                  <th scope="col" className="relatorio-col-num">Faturamento Gerado</th>
                  <th scope="col" className="relatorio-col-num">Part. no Ranking</th>
                </tr>
              </thead>
              <tbody>
                {produtosOrdenados.map((produto, indice) => {
                  const participacao =
                    faturamentoTotalRanking > 0
                      ? ((produto.totalFaturado / faturamentoTotalRanking) * 100)
                          .toFixed(1)
                          .replace('.', ',')
                      : '0,0';

                  return (
                    <tr key={produto.produtoId}>
                      <td className="sgcr-texto-tabular">{indice + 1}º</td>
                      <td className="relatorio-col-destaque">{produto.nomeProduto}</td>
                      <td className="relatorio-col-num sgcr-texto-tabular">
                        {produto.quantidadeVendida} un.
                      </td>
                      <td className="relatorio-col-num relatorio-col-destaque sgcr-texto-tabular">
                        {formatarMoedaBRL(produto.totalFaturado)}
                      </td>
                      <td className="relatorio-col-num sgcr-texto-tabular">
                        {participacao}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
