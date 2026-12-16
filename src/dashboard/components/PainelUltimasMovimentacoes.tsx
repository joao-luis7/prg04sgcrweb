import {
  formatarDataHoraBR,
  formatarMoedaBRL,
} from '../../infrastructure/utils/formatadores.ts';
import { ROTULOS_FORMA_PAGAMENTO } from '../../venda/types/venda-types.ts';
import type { AtividadeRecente } from '../types/dashboard-types.ts';

export interface PainelUltimasMovimentacoesProps {
  atividadesRecentes: AtividadeRecente[];
  avisoAtividadesRecentes: string | null;
}

function obterClassePilulaAtividade(atividade: AtividadeRecente): string {
  if (atividade.tipo === 'PAGAMENTO') {
    return 'sgcr-pill-primario';
  }
  if (atividade.statusVenda === 'CANCELADA') {
    return 'sgcr-pill-erro';
  }
  if (atividade.formaPagamento === 'FIADO') {
    return 'sgcr-pill-info';
  }
  return 'sgcr-pill-neutro';
}

function obterRotuloPilulaAtividade(atividade: AtividadeRecente): string {
  if (atividade.tipo === 'PAGAMENTO') {
    return `Pagamento Recebido ${formatarMoedaBRL(atividade.valorTotal)}`;
  }
  if (atividade.statusVenda === 'CANCELADA') {
    return `Cancelada ${formatarMoedaBRL(atividade.valorTotal)}`;
  }
  return `Venda ${ROTULOS_FORMA_PAGAMENTO[atividade.formaPagamento]} ${formatarMoedaBRL(
    atividade.valorTotal
  )}`;
}

/**
 * Painel de vendas e pagamentos recentes do Dashboard.
 */
export function PainelUltimasMovimentacoes({
  atividadesRecentes,
  avisoAtividadesRecentes,
}: PainelUltimasMovimentacoesProps) {
  return (
    <article className="sgcr-card dash-secao-card">
      <h2 className="dash-secao-titulo">Últimas Movimentações</h2>

      {avisoAtividadesRecentes && (
        <div className="sgcr-alerta-info" role="status">
          <i className="fa-solid fa-circle-info" aria-hidden="true" />
          <span>{avisoAtividadesRecentes}</span>
        </div>
      )}

      {atividadesRecentes.length === 0 ? (
        <p className="sgcr-linha-subtitulo">
          Nenhuma movimentação registrada recentemente.
        </p>
      ) : (
        <div className="sgcr-lista-faixas">
          {atividadesRecentes.map((atividade) => (
            <div key={atividade.chave} className="sgcr-item-faixa">
              <div className="sgcr-flex-coluna-min0">
                <strong className="sgcr-linha-titulo">{atividade.clienteNome}</strong>
                <span className="sgcr-linha-subtitulo">
                  {formatarDataHoraBR(atividade.dataHora)}
                </span>
              </div>

              <span className={obterClassePilulaAtividade(atividade)}>
                {obterRotuloPilulaAtividade(atividade)}
              </span>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
