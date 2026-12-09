import type { TipoModalAcaoRapida } from '../types/dashboard-types.ts';

export interface PainelAcoesRapidasProps {
  aoAcionarModal: (modal: TipoModalAcaoRapida) => void;
}

interface ItemAcaoRapida {
  modal: TipoModalAcaoRapida;
  icone: string;
  rotulo: string;
}

const ACOES_RAPIDAS: ItemAcaoRapida[] = [
  { modal: 'cliente', icone: 'fa-solid fa-user-plus', rotulo: 'Cadastrar Cliente' },
  {
    modal: 'pagamento',
    icone: 'fa-solid fa-hand-holding-dollar',
    rotulo: 'Registrar pagamento',
  },
  { modal: 'venda', icone: 'fa-solid fa-cart-shopping', rotulo: 'Realizar Venda (PDV)' },
  { modal: 'produto', icone: 'fa-solid fa-box-open', rotulo: 'Cadastrar Produto' },
];

/**
 * Barra de atalhos operacionais rápidos do painel principal.
 */
export function PainelAcoesRapidas({ aoAcionarModal }: PainelAcoesRapidasProps) {
  return (
    <section className="sgcr-card dash-secao-card" aria-label="Ações Rápidas">
      <h2 className="dash-secao-titulo">Ações Rápidas</h2>

      <div className="dash-acoes-grid">
        {ACOES_RAPIDAS.map((acao) => (
          <button
            key={acao.modal}
            type="button"
            className="dash-acao-tile"
            onClick={() => aoAcionarModal(acao.modal)}
          >
            <i className={acao.icone} aria-hidden="true" />
            <span>{acao.rotulo}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
