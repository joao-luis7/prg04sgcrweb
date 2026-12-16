import {
  formatarDataHoraBR,
  formatarMoedaBRL,
} from '../../infrastructure/utils/formatadores.ts';
import { ROTULOS_FORMA_PAGAMENTO } from '../../venda/types/venda-types.ts';
import type { PagamentoResponseDTO } from '../types/pagamento-types.ts';

export interface ResumoDebitoClienteProps {
  saldoDevedor: number;
  pagamentosRecentes: PagamentoResponseDTO[];
  carregandoHistorico: boolean;
  desabilitado: boolean;
  aoQuitarSaldoTotal: () => void;
}

/**
 * Painel de resumo do saldo devedor FIFO e últimos pagamentos realizados pelo cliente.
 */
export function ResumoDebitoCliente({
  saldoDevedor,
  pagamentosRecentes,
  carregandoHistorico,
  desabilitado,
  aoQuitarSaldoTotal,
}: ResumoDebitoClienteProps) {
  return (
    <div className="pagamento-painel-debitos">
      <div className="pagamento-debito-card">
        <div className="sgcr-linha-entre">
          <div className="sgcr-flex-coluna-min0">
            <strong className="sgcr-linha-titulo">
              Saldo Devedor em Aberto (Amortização FIFO)
            </strong>
            <p className="sgcr-linha-subtitulo">
              O valor pago abate automaticamente das vendas em fiado mais antigas
              para as mais novas.
            </p>
          </div>
          <span className="sgcr-pill-erro">Pendente</span>
        </div>

        <div className="sgcr-linha-entre">
          <strong className="pagamento-debito-valor sgcr-texto-tabular">
            {formatarMoedaBRL(saldoDevedor)}
          </strong>
          <button
            type="button"
            className="pagamento-btn-quitar-total"
            onClick={aoQuitarSaldoTotal}
            disabled={desabilitado}
          >
            Quitar saldo total
          </button>
        </div>
      </div>

      {carregandoHistorico ? (
        <p className="sgcr-linha-subtitulo">Carregando histórico...</p>
      ) : (
        pagamentosRecentes.map((pagamento) => (
          <div
            key={pagamento.id}
            className="sgcr-item-faixa sgcr-item-faixa--claro"
          >
            <div className="sgcr-flex-coluna-min0">
              <strong className="sgcr-linha-titulo">
                Pagamento #{pagamento.id} •{' '}
                {ROTULOS_FORMA_PAGAMENTO[pagamento.formaPagamento]}
              </strong>
              <span className="sgcr-linha-subtitulo">
                {formatarDataHoraBR(pagamento.dataHora)}
              </span>
            </div>

            <div className="sgcr-linha-acoes">
              <strong className="sgcr-texto-tabular">
                {formatarMoedaBRL(pagamento.valorTotal)}
              </strong>
              <span className="sgcr-badge-sucesso">Pago</span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
