import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';

export interface CalculadoraLucroCardProps {
  idBase: string;
  precoCusto: string;
  margemLucro: string;
  precoVendaIdeal: number;
  erroPrecoCusto?: string;
  desabilitado: boolean;
  aoMudarPrecoCusto: (valor: string) => void;
  aoMudarMargemLucro: (valor: string) => void;
  aoAplicarPrecoIdeal: () => void;
}

/**
 * Painel lateral da Calculadora de Lucro para precificação de produtos em tempo real.
 */
export function CalculadoraLucroCard({
  idBase,
  precoCusto,
  margemLucro,
  precoVendaIdeal,
  erroPrecoCusto,
  desabilitado,
  aoMudarPrecoCusto,
  aoMudarMargemLucro,
  aoAplicarPrecoIdeal,
}: CalculadoraLucroCardProps) {
  return (
    <aside className="produto-calculadora-card" aria-label="Calculadora de Lucro">
      <div className="produto-calculadora-header">
        <div className="produto-calculadora-icone" aria-hidden="true">
          <i className="fa-solid fa-calculator" />
        </div>
        <div>
          <h3 className="sgcr-linha-titulo">Calculadora de Lucro</h3>
          <p className="sgcr-linha-subtitulo">
            Informe o custo e a margem desejada para calcular o preço ideal.
          </p>
        </div>
      </div>

      <div className="sgcr-formulario">
        <div className="sgcr-campo">
          <label htmlFor={`${idBase}-preco-custo`} className="sgcr-label">
            Preço de Custo
          </label>
          <div className="produto-input-afixo-wrapper">
            <span className="produto-input-afixo">R$</span>
            <input
              id={`${idBase}-preco-custo`}
              type="number"
              min="0"
              step="0.01"
              className={`sgcr-input sgcr-input-branco produto-input-com-prefixo sgcr-texto-tabular${
                erroPrecoCusto ? ' sgcr-input--invalido' : ''
              }`}
              placeholder="0,00"
              value={precoCusto}
              onChange={(e) => aoMudarPrecoCusto(e.target.value)}
              required
              disabled={desabilitado}
            />
          </div>
          {erroPrecoCusto && <span className="sgcr-erro-campo">{erroPrecoCusto}</span>}
        </div>

        <div className="sgcr-campo">
          <label htmlFor={`${idBase}-margem`} className="sgcr-label">
            Margem de Lucro (%)
          </label>
          <div className="produto-input-afixo-wrapper">
            <input
              id={`${idBase}-margem`}
              type="number"
              min="0"
              step="0.1"
              className="sgcr-input sgcr-input-branco produto-input-com-sufixo sgcr-texto-tabular"
              value={margemLucro}
              onChange={(e) => aoMudarMargemLucro(e.target.value)}
              disabled={desabilitado}
            />
            <span className="produto-input-afixo produto-input-afixo--direita">%</span>
          </div>
        </div>

        <div className="sgcr-campo">
          <span className="sgcr-label">Preço de Venda Ideal</span>
          <div className="produto-preco-ideal sgcr-texto-tabular">
            {formatarMoedaBRL(precoVendaIdeal)}
          </div>
          <button
            type="button"
            className="produto-btn-aplicar-preco"
            onClick={aoAplicarPrecoIdeal}
            disabled={desabilitado || precoVendaIdeal <= 0}
          >
            <i className="fa-solid fa-wand-magic-sparkles" aria-hidden="true" />
            <span>Aplicar ao Preço de Venda</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
