import { Link } from 'react-router-dom';
import type { ClienteResponseDTO } from '../../cliente/types/cliente-types.ts';
import {
  formatarMoedaBRL,
  formatarTelefoneBR,
} from '../../infrastructure/utils/formatadores.ts';

export interface PainelMaioresDevedoresProps {
  maioresDevedores: ClienteResponseDTO[];
  totalClientesDevedores: number;
  dividaTotal: number;
  aoCobrarCliente: (cliente: ClienteResponseDTO) => void;
}

/**
 * Ranking dos clientes ativos com maior saldo devedor em aberto no padrão Prazo Pay.
 */
export function PainelMaioresDevedores({
  maioresDevedores,
  totalClientesDevedores,
  dividaTotal,
  aoCobrarCliente,
}: PainelMaioresDevedoresProps) {
  return (
    <article
      className="sgcr-card dash-painel-lista"
      aria-label="Maiores Devedores"
    >
      <header className="dash-card-header">
        <div className="dash-card-header-esquerda">
          <span className="dash-card-icone-circulo dash-card-icone-erro">
            <i className="fa-solid fa-wallet" aria-hidden="true" />
          </span>
          <h2 className="dash-card-titulo">Maiores Devedores</h2>
        </div>

        <span className="dash-card-badge dash-card-badge-erro">
          {formatarMoedaBRL(dividaTotal)}
        </span>
      </header>

      {maioresDevedores.length === 0 ? (
        <p className="dash-card-vazio">
          Nenhum cliente com saldo devedor em aberto.
        </p>
      ) : (
        <ul className="dash-lista-dividida">
          {maioresDevedores.map((devedor, indice) => (
            <li key={devedor.id} className="dash-lista-item dash-lista-item-devedor">
              <div className="dash-item-esquerda">
                <span className="dash-ranking-circulo">{indice + 1}º</span>
                <div className="dash-item-texto">
                  <span className="dash-item-nome" title={devedor.nome}>
                    {devedor.nome}
                  </span>
                  <span className="dash-item-subtitulo sgcr-mono-sm">
                    {formatarTelefoneBR(devedor.telefone)}
                  </span>
                </div>
              </div>

              <div className="dash-devedor-direita">
                <span className="dash-devedor-valor">
                  {formatarMoedaBRL(devedor.saldoDevedor)}
                </span>
                <button
                  type="button"
                  className="dash-btn-cobrar"
                  onClick={() => aoCobrarCliente(devedor)}
                  aria-label={`Registrar pagamento de ${devedor.nome}`}
                >
                  Cobrar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <footer className="dash-card-footer">
        <span className="dash-card-footer-info">
          {totalClientesDevedores === 1
            ? '1 cliente com saldo em aberto'
            : `${totalClientesDevedores} clientes com saldo em aberto`}
        </span>
        <Link to="/clientes" className="dash-card-footer-link">
          <span>Ver lista de devedores</span>
          <i className="fa-solid fa-arrow-right" aria-hidden="true" />
        </Link>
      </footer>
    </article>
  );
}
