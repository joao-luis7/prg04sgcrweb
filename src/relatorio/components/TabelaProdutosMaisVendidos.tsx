import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import type { ProdutoMaisVendidoDTO } from '../types/relatorio-types.ts';

export interface TabelaProdutosMaisVendidosProps {
  produtos: ProdutoMaisVendidoDTO[];
  carregando: boolean;
}

export function TabelaProdutosMaisVendidos({
  produtos,
  carregando,
}: TabelaProdutosMaisVendidosProps) {
  return (
    <section className="relatorio-secao-card" aria-label="Produtos mais vendidos">
      <div className="relatorio-secao-cabecalho">
        <h2 className="sgcr-headline-md">Produtos Mais Vendidos</h2>
        <p className="relatorio-secao-subtitulo">
          Ranking dos itens com maior volume de saída no período filtrado.
        </p>
      </div>

      {carregando && produtos.length === 0 ? (
        <p className="relatorio-estado-vazio">Carregando ranking de produtos...</p>
      ) : produtos.length === 0 ? (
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
                <th scope="col" className="relatorio-col-num">Total Faturado</th>
              </tr>
            </thead>
            <tbody>
              {produtos.map((produto, indice) => (
                <tr key={produto.produtoId}>
                  <td className="sgcr-texto-tabular">{indice + 1}º</td>
                  <td className="relatorio-col-destaque">{produto.nomeProduto}</td>
                  <td className="relatorio-col-num sgcr-texto-tabular">
                    {produto.quantidadeVendida}
                  </td>
                  <td className="relatorio-col-num sgcr-texto-tabular">
                    {formatarMoedaBRL(produto.totalFaturado)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
