import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  ROTULO_PERFIL,
  type FuncionarioResponseDTO,
} from '../types/auth-types.ts';

/**
 * Propriedades aceitas pelo modal de confirmação de saída da conta.
 */
export interface ConfirmarSaidaModalProps {
  aberto: boolean;
  aoFechar: () => void;
  aoConfirmar: () => void;
  funcionario?: FuncionarioResponseDTO | null;
}

/**
 * Modal de confirmação de encerramento de sessão alinhado ao protótipo Prazo Pay.
 */
export function ConfirmarSaidaModal({
  aberto,
  aoFechar,
  aoConfirmar,
  funcionario = null,
}: ConfirmarSaidaModalProps) {
  const rotuloPerfil = funcionario
    ? ROTULO_PERFIL[funcionario.perfil]
    : ROTULO_PERFIL.CAIXA;

  const rodapeModal = (
    <>
      <button type="button" className="sgcr-btn-neutral" onClick={aoFechar}>
        Cancelar
      </button>
      <button type="button" className="sgcr-btn-danger" onClick={aoConfirmar}>
        <i className="fa-solid fa-right-from-bracket" aria-hidden="true" />
        <span>Confirmar saída</span>
      </button>
    </>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      tamanho="sm"
      icone="fa-solid fa-right-from-bracket"
      varianteIcone="erro"
      titulo="Sair da conta?"
      subtitulo="Você será desconectado deste dispositivo e precisará entrar novamente para acessar o sistema."
      rodape={rodapeModal}
    >
      <div className="conta-conectada-card">
        <div className="d-flex flex-column gap-1">
          <span className="sgcr-label-sm">CONTA CONECTADA</span>
          <strong className="conta-conectada-nome">
            {funcionario?.nome ?? 'Funcionário autenticado'}
          </strong>
          <span className="sgcr-subtitle">
            {funcionario?.username ?? '-'}
          </span>
        </div>

        <span className="conta-badge conta-badge--neutro">{rotuloPerfil}</span>
      </div>
    </Modal>
  );
}
