import { useEffect, useId } from 'react';
import type { MouseEvent, ReactNode } from 'react';

/**
 * Tamanhos predefinidos para a largura máxima da caixa de diálogo.
 */
export type TamanhoModal = 'sm' | 'md' | 'lg';

/**
 * Variantes visuais para o círculo de ícone do cabeçalho do modal.
 */
export type VarianteIconeModal = 'primario' | 'erro' | 'info';

/**
 * Propriedades do componente estrutural reutilizável Modal.
 */
export interface ModalProps {
  aberto: boolean;
  aoFechar: () => void;
  titulo?: string;
  subtitulo?: string;
  icone?: string;
  varianteIcone?: VarianteIconeModal;
  tamanho?: TamanhoModal;
  ocultarCabecalho?: boolean;
  fecharAoClicarFora?: boolean;
  classeConteudo?: string;
  rodape?: ReactNode;
  children: ReactNode;
}

/**
 * Casca estrutural acessível para modais no tema Prazo Pay — Creme & Pedra.
 */
export function Modal({
  aberto,
  aoFechar,
  titulo,
  subtitulo,
  icone,
  varianteIcone = 'primario',
  tamanho = 'md',
  ocultarCabecalho = false,
  fecharAoClicarFora = true,
  classeConteudo = '',
  rodape = null,
  children,
}: ModalProps) {
  const idTitulo = useId();

  useEffect(() => {
    if (!aberto) {
      return;
    }

    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function lidarComTecla(evento: KeyboardEvent): void {
      if (evento.key === 'Escape') {
        aoFechar();
      }
    }

    window.addEventListener('keydown', lidarComTecla);

    return () => {
      document.body.style.overflow = overflowAnterior;
      window.removeEventListener('keydown', lidarComTecla);
    };
  }, [aberto, aoFechar]);

  if (!aberto) {
    return null;
  }

  function lidarComCliqueFundo(evento: MouseEvent<HTMLDivElement>): void {
    if (fecharAoClicarFora && evento.target === evento.currentTarget) {
      aoFechar();
    }
  }

  const exibirCabecalho = !ocultarCabecalho && Boolean(titulo || subtitulo || icone);
  const classesDialogo = [
    'sgcr-modal-dialog',
    `sgcr-modal-dialog--${tamanho}`,
    classeConteudo.trim(),
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="sgcr-modal-backdrop" onClick={lidarComCliqueFundo}>
      <div
        className={classesDialogo}
        role="dialog"
        aria-modal="true"
        aria-labelledby={exibirCabecalho && titulo ? idTitulo : undefined}
      >
        {exibirCabecalho && (
          <header className="sgcr-modal-header">
            <div className="sgcr-modal-header-info">
              {icone && (
                <div
                  className={`sgcr-modal-icone sgcr-modal-icone--${varianteIcone}`}
                  aria-hidden="true"
                >
                  <i className={icone} />
                </div>
              )}
              <div>
                {titulo && (
                  <h2 id={idTitulo} className="sgcr-headline-md">
                    {titulo}
                  </h2>
                )}
                {subtitulo && <p className="sgcr-modal-subtitulo">{subtitulo}</p>}
              </div>
            </div>

            <button
              type="button"
              className="sgcr-modal-fechar"
              onClick={aoFechar}
              aria-label="Fechar janela"
            >
              <i className="fa-solid fa-xmark" aria-hidden="true" />
            </button>
          </header>
        )}

        <div className="sgcr-modal-body">{children}</div>

        {rodape && <footer className="sgcr-modal-footer">{rodape}</footer>}
      </div>
    </div>
  );
}
