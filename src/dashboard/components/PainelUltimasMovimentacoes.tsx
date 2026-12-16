import { Link } from 'react-router-dom';
import {
  formatarDataHoraBR,
  formatarMoedaBRL,
  formatarTempoRelativoBR,
} from '../../infrastructure/utils/formatadores.ts';
import { ROTULOS_FORMA_PAGAMENTO } from '../../venda/types/venda-types.ts';
import type { AtividadeRecente } from '../types/dashboard-types.ts';

export interface PainelUltimasMovimentacoesProps {
  atividadesRecentes: AtividadeRecente[];
  avisoAtividadesRecentes: string | null;
}

interface VisualMovimentacao {
  classeIcone: string;
  iconeFa: string;
  rotuloTipo: string;
  valorFormatado: string;
  classeValor: string;
  statusRotulo: string;
  classeStatus: string;
}

function obterVisualMovimentacao(atividade: AtividadeRecente): VisualMovimentacao {
  const valorBase = formatarMoedaBRL(atividade.valorTotal);

  if (atividade.tipo === 'PAGAMENTO') {
    return {
      classeIcone: 'dash-mov-icone dash-mov-icone-primario',
      iconeFa: 'fa-solid fa-money-bill-wave',
      rotuloTipo: 'Pagamento',
      valorFormatado: `+ ${valorBase}`,
      classeValor: 'dash-mov-valor dash-mov-tom-primario',
      statusRotulo: 'Recebido',
      classeStatus: 'dash-mov-status dash-mov-tom-primario',
    };
  }

  if (atividade.statusVenda === 'CANCELADA') {
    return {
      classeIcone: 'dash-mov-icone dash-mov-icone-erro',
      iconeFa: 'fa-solid fa-circle-xmark',
      rotuloTipo: 'Cancelamento',
      valorFormatado: `- ${valorBase}`,
      classeValor: 'dash-mov-valor dash-mov-tom-erro',
      statusRotulo: 'Cancelado',
      classeStatus: 'dash-mov-status dash-mov-tom-erro',
    };
  }

  if (atividade.formaPagamento === 'FIADO') {
    return {
      classeIcone: 'dash-mov-icone dash-mov-icone-aviso',
      iconeFa: 'fa-solid fa-file-invoice-dollar',
      rotuloTipo: 'Venda crediário',
      valorFormatado: valorBase,
      classeValor: 'dash-mov-valor dash-mov-tom-neutro',
      statusRotulo: 'Em aberto',
      classeStatus: 'dash-mov-status dash-mov-tom-aviso',
    };
  }

  return {
    classeIcone: 'dash-mov-icone dash-mov-icone-primario',
    iconeFa: 'fa-solid fa-cash-register',
    rotuloTipo: `Venda PDV (${ROTULOS_FORMA_PAGAMENTO[atividade.formaPagamento]})`,
    valorFormatado: `+ ${valorBase}`,
    classeValor: 'dash-mov-valor dash-mov-tom-primario',
    statusRotulo: 'Pago',
    classeStatus: 'dash-mov-status dash-mov-tom-primario',
  };
}

/**
 * Painel de vendas e pagamentos recentes do Dashboard no padrão Prazo Pay.
 */
export function PainelUltimasMovimentacoes({
  atividadesRecentes,
  avisoAtividadesRecentes,
}: PainelUltimasMovimentacoesProps) {
  const totalRegistros = atividadesRecentes.length;

  return (
    <article
      className="sgcr-card dash-painel-lista"
      aria-label="Últimas Movimentações"
    >
      <header className="dash-card-header">
        <div className="dash-card-header-esquerda">
          <span className="dash-card-icone-circulo dash-card-icone-primario">
            <i className="fa-solid fa-right-left" aria-hidden="true" />
          </span>
          <h2 className="dash-card-titulo">Últimas Movimentações</h2>
        </div>

        <span className="dash-card-badge dash-card-badge-neutro">Recentes</span>
      </header>

      {avisoAtividadesRecentes && (
        <div className="sgcr-alerta-info" role="status">
          <i className="fa-solid fa-circle-info" aria-hidden="true" />
          <span>{avisoAtividadesRecentes}</span>
        </div>
      )}

      {totalRegistros === 0 ? (
        <p className="dash-card-vazio">
          Nenhuma movimentação registrada recentemente.
        </p>
      ) : (
        <ul className="dash-lista-dividida">
          {atividadesRecentes.map((atividade) => {
            const visual = obterVisualMovimentacao(atividade);
            const dataCompleta = formatarDataHoraBR(atividade.dataHora);
            const tempoRelativo = formatarTempoRelativoBR(atividade.dataHora);

            return (
              <li key={atividade.chave} className="dash-lista-item">
                <div className="dash-item-esquerda">
                  <span className={visual.classeIcone}>
                    <i className={visual.iconeFa} aria-hidden="true" />
                  </span>
                  <div className="dash-item-texto">
                    <span className="dash-item-nome" title={atividade.clienteNome}>
                      {atividade.clienteNome}
                    </span>
                    <span className="dash-item-subtitulo" title={dataCompleta}>
                      {visual.rotuloTipo} • {tempoRelativo}
                    </span>
                  </div>
                </div>

                <div className="dash-mov-direita">
                  <span className={visual.classeValor}>{visual.valorFormatado}</span>
                  <span className={visual.classeStatus}>{visual.statusRotulo}</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <footer className="dash-card-footer">
        <span className="dash-card-footer-info">
          {totalRegistros === 1
            ? '1 registro recente'
            : `${totalRegistros} registros recentes`}
        </span>
        <Link to="/pagamentos" className="dash-card-footer-link">
          <span>Ver todas movimentações</span>
          <i className="fa-solid fa-arrow-right" aria-hidden="true" />
        </Link>
      </footer>
    </article>
  );
}
