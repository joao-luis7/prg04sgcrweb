import type { ClienteResponseDTO } from '../../cliente/types/cliente-types.ts';
import {
  formatarMoedaBRL,
  formatarTelefoneBR,
} from '../../infrastructure/utils/formatadores.ts';

export interface PainelMaioresDevedoresProps {
  maioresDevedores: ClienteResponseDTO[];
}

/**
 * Ranking dos clientes ativos com maior saldo devedor em aberto.
 */
export function PainelMaioresDevedores({
  maioresDevedores,
}: PainelMaioresDevedoresProps) {
  return (
    <article className="sgcr-card dash-secao-card">
      <h2 className="dash-secao-titulo">Maiores Devedores</h2>

      {maioresDevedores.length === 0 ? (
        <p className="sgcr-linha-subtitulo">
          Nenhum cliente com saldo devedor em aberto.
        </p>
      ) : (
        <div className="sgcr-lista-faixas">
          {maioresDevedores.map((devedor, indice) => (
            <div key={devedor.id} className="sgcr-item-faixa">
              <div className="sgcr-item-faixa-esquerda">
                <span className="dash-ranking-circulo">{indice + 1}°</span>
                <div className="sgcr-flex-coluna-min0">
                  <strong className="sgcr-linha-titulo">{devedor.nome}</strong>
                  <span className="sgcr-linha-subtitulo sgcr-mono-sm">
                    {formatarTelefoneBR(devedor.telefone)}
                  </span>
                </div>
              </div>

              <span className="sgcr-pill-erro">
                {formatarMoedaBRL(devedor.saldoDevedor)}
              </span>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
