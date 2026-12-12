import { Modal } from '../../infrastructure/components/Modal.tsx';
import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/venda.css';

export interface CancelarVendaPdvModalProps {
  aberto: boolean;
  totalUnidades: number;
  totalEstimado: number;
  possuiClienteSelecionado: boolean;
  aoConfirmarCancelamento: () => void;
  aoFechar: () => void;
}

/**
 * Modal local de cancelamento da venda em andamento no PDV — nenhuma requisição HTTP.
 */
export function CancelarVendaPdvModal({
  aberto,
  totalUnidades,
  totalEstimado,
  possuiClienteSelecionado,
  aoConfirmarCancelamento,
  aoFechar,
}: CancelarVendaPdvModalProps) {
  if (!aberto) {
    return null;
  }

  const rodapeModal = (
    <>
      <button type="button" className="sgcr-btn-neutral" onClick={aoFechar}>
        Manter Venda
      </button>
      <button
        type="button"
        className="sgcr-btn-danger"
        onClick={aoConfirmarCancelamento}
      >
        <span>Cancelar</span>
      </button>
    </>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      tamanho="sm"
      icone="fa-solid fa-triangle-exclamation"
      varianteIcone="erro"
      titulo="Cancelar Venda"
      subtitulo="Tem certeza que deseja cancelar a venda atual?"
      rodape={rodapeModal}
    >
      <div className="venda-alerta-exclusao" role="alert">
        <i className="fa-solid fa-triangle-exclamation" aria-hidden="true" />
        <span>
          Ao confirmar, {totalUnidades}{' '}
          {totalUnidades === 1 ? 'item' : 'itens'} (
          {formatarMoedaBRL(totalEstimado)}) serão descartados do carrinho
          {possuiClienteSelecionado
            ? ' e o cliente selecionado será desvinculado'
            : ''}
          . Nenhuma venda será registrada.
        </span>
      </div>
    </Modal>
  );
}
