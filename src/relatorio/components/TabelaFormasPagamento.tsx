import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import { obterRotuloFormaPagamento } from '../services/relatorio-service.ts';
import type { FaturamentoFormaPagamentoDTO } from '../types/relatorio-types.ts';

export interface TabelaFormasPagamentoProps {
  itens: FaturamentoFormaPagamentoDTO[];
  totalVendido: number;
  carregando: boolean;
}

function formatarPercentual(valor: number, total: number): string {
  if (!Number.isFinite(valor) || !Number.isFinite(total) || total <= 0) {
    return '0,0%';
  }
  const percentual = (valor / total) * 100;
  return `${percentual.toFixed(1).replace('.', ',')}%`;
}

export function TabelaFormasPagamento({
  itens,
  totalVendido,
  carregando,
}: TabelaFormasPagamentoProps) {
  return (
    <section className="relatorio-secao-card" aria-label="Faturamento por forma de pagamento">
      <div className="relatorio-secao-cabecalho">
        <h2 className="sgcr-headline-md">Faturamento por Forma de Pagamento</h2>
        <p className="relatorio-secao-subtitulo">
          Distribuição das vendas válidas por meio de pagamento no período selecionado.
        </p>
      </div>

      {carregando && itens.length === 0 ? (
        <p className="relatorio-estado-vazio">Carregando distribuição por forma de pagamento...</p>
      ) : itens.length === 0 ? (
        <p className="relatorio-estado-vazio">
          Nenhuma venda registrada no período selecionado.
        </p>
      ) : (
        <div className="relatorio-tabela-wrap">
          <table className="relatorio-tabela">
            <thead>
              <tr>
                <th scope="col">Forma de Pagamento</th>
                <th scope="col" className="relatorio-col-num">Qtd. Vendas</th>
                <th scope="col" className="relatorio-col-num">Valor Total</th>
                <th scope="col" className="relatorio-col-num">Participação</th>
              </tr>
            </thead>
            <tbody>
              {itens.map((item) => (
                <tr key={item.formaPagamento}>
                  <td>
                    <span className="relatorio-badge-forma">
                      {obterRotuloFormaPagamento(item.formaPagamento)}
                    </span>
                  </td>
                  <td className="relatorio-col-num sgcr-texto-tabular">
                    {item.quantidadeVendas}
                  </td>
                  <td className="relatorio-col-num sgcr-texto-tabular">
                    {formatarMoedaBRL(item.valorTotal)}
                  </td>
                  <td className="relatorio-col-num sgcr-texto-tabular">
                    {formatarPercentual(item.valorTotal, totalVendido)}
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
