export interface AlertaErroProps {
  mensagem: string | null;
  aoTentarNovamente?: () => void;
}

/**
 * Banner reutilizável de erro com ação opcional de nova tentativa.
 */
export function AlertaErro({ mensagem, aoTentarNovamente }: AlertaErroProps) {
  if (!mensagem) {
    return null;
  }

  return (
    <div className="sgcr-alerta-erro" role="alert">
      <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
      <div className="sgcr-alerta-conteudo">
        <span>{mensagem}</span>
        {aoTentarNovamente && (
          <button
            type="button"
            className="sgcr-btn-link-alerta"
            onClick={aoTentarNovamente}
          >
            Tentar novamente
          </button>
        )}
      </div>
    </div>
  );
}
