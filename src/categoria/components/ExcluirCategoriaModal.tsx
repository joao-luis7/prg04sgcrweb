import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import '../assets/css/categoria.css';
import type { CategoriaResponseDTO } from '../types/categoria-types.ts';

export interface ExcluirCategoriaModalProps {
  aberto: boolean;
  categoria: CategoriaResponseDTO | null;
  excluindo: boolean;
  erro: string | null;
  aoFechar: () => void;
  aoConfirmar: () => void;
}

/**
 * Modal administrativo de confirmação para inativação lógica de categoria (DOM-05).
 */
export function ExcluirCategoriaModal({
  aberto,
  categoria,
  excluindo,
  erro,
  aoFechar,
  aoConfirmar,
}: ExcluirCategoriaModalProps) {
  if (!categoria) {
    return null;
  }

  const rodapeModal = (
    <>
      <button
        type="button"
        className="sgcr-btn-neutral"
        onClick={aoFechar}
        disabled={excluindo}
      >
        Cancelar
      </button>
      <button
        type="button"
        className="sgcr-btn-danger"
        onClick={aoConfirmar}
        disabled={excluindo}
      >
        {excluindo ? 'Excluindo...' : 'Excluir'}
      </button>
    </>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      bloqueado={excluindo}
      tamanho="sm"
      titulo="Excluir Categoria"
      icone="fa-solid fa-triangle-exclamation"
      varianteIcone="erro"
      rodape={rodapeModal}
    >
      <AlertaErro mensagem={erro} />

      <p className="categoria-exclusao-texto">
        Tem certeza de que deseja excluir a categoria selecionada? Ela será inativada
        e deixará de aparecer para novos cadastros, preservando os vínculos já
        existentes no histórico.
      </p>

      <div className="categoria-exclusao-resumo">
        <div className="categoria-exclusao-info">
          <span className="sgcr-linha-titulo">{categoria.nome}</span>
          <span className="categoria-codigo sgcr-texto-tabular">
            #{categoria.id} &bull; {categoria.descricao?.trim() || 'Sem descrição'}
          </span>
        </div>
        <span
          className={
            categoria.ativo ? 'categoria-pill-ativo' : 'categoria-pill-inativo'
          }
        >
          {categoria.ativo ? 'Ativo' : 'Inativo'}
        </span>
      </div>
    </Modal>
  );
}
