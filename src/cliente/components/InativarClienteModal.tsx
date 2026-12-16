import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  formatarMoedaBRL,
  formatarTelefoneBR,
} from '../../infrastructure/utils/formatadores.ts';
import type { ClienteResponseDTO } from '../types/cliente-types.ts';
import '../assets/css/cliente.css';

/**
 * Propriedades aceitas pelo modal de confirmação de inativação lógica de cliente.
 */
export interface InativarClienteModalProps {
  aberto: boolean;
  cliente: ClienteResponseDTO | null;
  inativando: boolean;
  erro: string | null;
  aoFechar: () => void;
  aoConfirmar: () => void;
}

/**
 * Modal de confirmação de inativação lógica de cliente com preservação de histórico (DOM-05).
 */
export function InativarClienteModal({
  aberto,
  cliente,
  inativando,
  erro,
  aoFechar,
  aoConfirmar,
}: InativarClienteModalProps) {
  if (!aberto || !cliente) {
    return null;
  }

  const possuiDivida = cliente.saldoDevedor > 0;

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
        <i className="fa-solid fa-user-slash" aria-hidden="true" />
        <span>{inativando ? 'Inativando...' : 'Inativar cliente'}</span>
      </button>
    </>
  );

  return (
    <Modal
      aberto={aberto && cliente !== null}
      aoFechar={aoFechar}
      bloqueado={inativando}
      tamanho="sm"
      icone="fa-solid fa-user-slash"
      varianteIcone="erro"
      titulo="Inativar cliente?"
      subtitulo="O cliente deixará de aparecer nas listagens ativas, mas todo o histórico de vendas e pagamentos será preservado."
      rodape={rodapeModal}
    >
      <AlertaErro mensagem={erro} />

      <div className="cliente-resumo">
        <div className="sgcr-linha-entre">
          <strong className="cliente-resumo-nome">{cliente.nome}</strong>
          <span className={possuiDivida ? 'sgcr-pill-erro' : 'sgcr-pill-primario'}>
            {possuiDivida ? 'Com dívida' : 'Em dia'}
          </span>
        </div>

        <span className="sgcr-mono-sm sgcr-linha-subtitulo">
          <i className="fa-solid fa-phone" aria-hidden="true" />{' '}
          {formatarTelefoneBR(cliente.telefone)}
        </span>
      </div>

      {possuiDivida && (
        <div className="sgcr-alerta-info" role="status">
          <i className="fa-solid fa-circle-info mt-1" aria-hidden="true" />
          <span>
            Este cliente possui saldo devedor em aberto de{' '}
            <strong className="sgcr-texto-tabular">
              {formatarMoedaBRL(cliente.saldoDevedor)}
            </strong>
            . A inativação oculta o cliente das listagens ativas, mantendo a dívida e o
            histórico registrados.
          </span>
        </div>
      )}
    </Modal>
  );
}
