import type { CamposFormularioCliente } from '../types/cliente-types.ts';

export interface CamposEnderecoClienteProps {
  idBase: string;
  campos: Pick<CamposFormularioCliente, 'rua' | 'numero' | 'bairro' | 'pontoReferencia'>;
  aberto: boolean;
  desabilitado: boolean;
  errosCampos: Record<string, string>;
  aoAlternarAberto: () => void;
  aoMudarCampo: (
    campo: 'rua' | 'numero' | 'bairro' | 'pontoReferencia',
    valor: string,
    chaveErro?: string
  ) => void;
}

/**
 * Bloco retrátil de endereço opcional para formulários de cadastro e edição de cliente.
 */
export function CamposEnderecoCliente({
  idBase,
  campos,
  aberto,
  desabilitado,
  errosCampos,
  aoAlternarAberto,
  aoMudarCampo,
}: CamposEnderecoClienteProps) {
  return (
    <div className="cliente-bloco-endereco">
      <button
        type="button"
        className="cliente-toggle-endereco"
        aria-expanded={aberto}
        onClick={aoAlternarAberto}
        disabled={desabilitado}
      >
        <span>Adicionar endereço (opcional)</span>
        <i
          className={`fa-solid ${aberto ? 'fa-chevron-up' : 'fa-chevron-down'}`}
          aria-hidden="true"
        />
      </button>

      {aberto && (
        <div className="cliente-endereco-campos">
          <div className="sgcr-campo">
            <label htmlFor={`${idBase}-rua`} className="sgcr-label">
              Rua
            </label>
            <input
              id={`${idBase}-rua`}
              type="text"
              className={`sgcr-input sgcr-input-pill${
                errosCampos['endereco.rua'] ? ' sgcr-input--invalido' : ''
              }`}
              placeholder="Nome da rua"
              value={campos.rua}
              onChange={(e) => aoMudarCampo('rua', e.target.value, 'endereco.rua')}
              maxLength={150}
              disabled={desabilitado}
            />
            {errosCampos['endereco.rua'] && (
              <span className="sgcr-erro-campo">{errosCampos['endereco.rua']}</span>
            )}
          </div>

          <div className="sgcr-grid-dupla">
            <div className="sgcr-campo">
              <label htmlFor={`${idBase}-numero`} className="sgcr-label">
                Número
              </label>
              <input
                id={`${idBase}-numero`}
                type="text"
                className={`sgcr-input sgcr-input-pill${
                  errosCampos['endereco.numero'] ? ' sgcr-input--invalido' : ''
                }`}
                placeholder="Ex: 245"
                value={campos.numero}
                onChange={(e) =>
                  aoMudarCampo('numero', e.target.value, 'endereco.numero')
                }
                maxLength={20}
                disabled={desabilitado}
              />
              {errosCampos['endereco.numero'] && (
                <span className="sgcr-erro-campo">{errosCampos['endereco.numero']}</span>
              )}
            </div>

            <div className="sgcr-campo">
              <label htmlFor={`${idBase}-bairro`} className="sgcr-label">
                Bairro
              </label>
              <input
                id={`${idBase}-bairro`}
                type="text"
                className={`sgcr-input sgcr-input-pill${
                  errosCampos['endereco.bairro'] ? ' sgcr-input--invalido' : ''
                }`}
                placeholder="Ex: Centro"
                value={campos.bairro}
                onChange={(e) =>
                  aoMudarCampo('bairro', e.target.value, 'endereco.bairro')
                }
                maxLength={100}
                disabled={desabilitado}
              />
              {errosCampos['endereco.bairro'] && (
                <span className="sgcr-erro-campo">{errosCampos['endereco.bairro']}</span>
              )}
            </div>
          </div>

          <div className="sgcr-campo">
            <label htmlFor={`${idBase}-referencia`} className="sgcr-label">
              Ponto de referência (opcional)
            </label>
            <input
              id={`${idBase}-referencia`}
              type="text"
              className="sgcr-input sgcr-input-pill"
              placeholder="Próximo à praça, portão verde..."
              value={campos.pontoReferencia}
              onChange={(e) => aoMudarCampo('pontoReferencia', e.target.value)}
              maxLength={150}
              disabled={desabilitado}
            />
          </div>
        </div>
      )}
    </div>
  );
}
