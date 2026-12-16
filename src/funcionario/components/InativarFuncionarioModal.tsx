import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import '../assets/css/funcionarios.css';
import {
  ROTULO_PERFIL,
  type FuncionarioResponseDTO,
} from '../types/funcionario-types.ts';

export interface InativarFuncionarioModalProps {
  aberto: boolean;
  funcionario: FuncionarioResponseDTO | null;
  inativando: boolean;
  erro: string | null;
  aoFechar: () => void;
  aoConfirmar: () => void;
}

/**
 * Modal de confirmação de inativação lógica (soft delete DOM-05) de funcionário.
 */
export function InativarFuncionarioModal({
  aberto,
  funcionario,
  inativando,
  erro,
  aoFechar,
  aoConfirmar,
}: InativarFuncionarioModalProps) {
  if (!funcionario) {
    return null;
  }

  const rodapeModal = (
    <>
      <button
        type="button"
        className="sgcr-btn-neutral"
        onClick={aoFechar}
        disabled={inativando}
      >
        Cancelar
      </button>
      <button
        type="button"
        className="sgcr-btn-danger"
        onClick={aoConfirmar}
        disabled={inativando}
      >
        {inativando ? 'Inativando...' : 'Confirmar Inativação'}
      </button>
    </>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      bloqueado={inativando}
      tamanho="sm"
      titulo="Inativar Funcionário"
      icone="fa-solid fa-user-slash"
      varianteIcone="erro"
      rodape={rodapeModal}
    >
      <AlertaErro mensagem={erro} />

      <p className="funcionario-inativacao-texto">
        Tem certeza de que deseja inativar este funcionário? O acesso ao sistema
        será bloqueado imediatamente, mantendo todo o histórico operacional
        preservado (inativação lógica).
      </p>

      <div className="funcionario-inativacao-resumo">
        <div className="funcionario-inativacao-info">
          <span className="sgcr-linha-titulo">{funcionario.nome}</span>
          <span className="funcionario-codigo sgcr-texto-tabular">
            @{funcionario.username} &bull; {ROTULO_PERFIL[funcionario.perfil]}
          </span>
        </div>
        <span
          className={
            funcionario.ativo ? 'funcionario-pill-ativo' : 'funcionario-pill-inativo'
          }
        >
          {funcionario.ativo ? 'Ativo' : 'Inativo'}
        </span>
      </div>
    </Modal>
  );
}
