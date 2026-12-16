import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import { obterRotuloFormaPagamento } from '../services/relatorio-service.ts';
import type { FaturamentoFormaPagamentoDTO } from '../types/relatorio-types.ts';

export interface TabelaFormasPagamentoProps {
  itens: FaturamentoFormaPagamentoDTO[];
  totalVendido: number;
  carregando: boolean;
}

function calcularPercentual(valor: number, total: number): number {
  if (!Number.isFinite(valor) || !Number.isFinite(total) || total <= 0) {
    return 0;
  }
  return Math.min(Math.max((valor / total) * 100, 0), 100);
}

export function TabelaFormasPagamento({
  itens,
  totalVendido,
  carregando,
}: TabelaFormasPagamentoProps) {
  const itensOrdenados = [...itens].sort((a, b) => b.valorTotal - a.valorTotal);

  return (
    <section className="relatorio-bloco" aria-label="De onde veio o dinheiro">
      <h2 className="relatorio-bloco-titulo">De onde veio o dinheiro</h2>

      <div className="relatorio-secao-card">
        <div className="relatorio-subsecao-topo">
          <h3 className="relatorio-subsecao-titulo">Vendas por Forma de Pagamento</h3>
          <span className="relatorio-secao-subtitulo">
            Participação sobre o faturamento bruto do período
          </span>
        </div>

        {carregando && itensOrdenados.length === 0 ? (
          <p className="relatorio-estado-vazio">
            Carregando distribuição por forma de pagamento...
          </p>
        ) : itensOrdenados.length === 0 ? (
          <p className="relatorio-estado-vazio">
            Nenhuma venda registrada no período selecionado.
          </p>
        ) : (
          <div className="relatorio-barras-grid">
            {itensOrdenados.map((item) => {
              const percentual = calcularPercentual(item.valorTotal, totalVendido);
              const percentualTexto = `${Math.round(percentual)}%`;
              const destaque = percentual >= 30;

              return (
                <div key={item.formaPagamento} className="relatorio-barra-item">
                  <div className="relatorio-barra-cabecalho">
                    <span className="relatorio-barra-nome">
                      {obterRotuloFormaPagamento(item.formaPagamento).toUpperCase()}
                    </span>
                    <span className="relatorio-barra-valores sgcr-texto-tabular">
                      <strong>{formatarMoedaBRL(item.valorTotal)}</strong> ({percentualTexto}) ·{' '}
                      {item.quantidadeVendas}{' '}
                      {item.quantidadeVendas === 1 ? 'venda' : 'vendas'}
                    </span>
                  </div>

                  <div
                    className="relatorio-barra-trilha"
                    role="progressbar"
                    aria-valuenow={Math.round(percentual)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${obterRotuloFormaPagamento(item.formaPagamento)}: ${percentualTexto}`}
                  >
                    <div
                      className={`relatorio-barra-preenchimento${
                        destaque ? ' relatorio-barra-preenchimento--destaque' : ''
                      }`}
                      style={{ width: `${percentual.toFixed(1)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
