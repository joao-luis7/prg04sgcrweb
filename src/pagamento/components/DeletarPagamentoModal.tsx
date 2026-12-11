import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  formatarDataHoraBR,
  formatarMoedaBRL,
} from '../../infrastructure/utils/formatadores.ts';
import { ROTULOS_FORMA_PAGAMENTO } from '../../venda/types/venda-types.ts';
import '../assets/css/pagamento.css';
import type { PagamentoResponseDTO } from '../types/pagamento-types.ts';
import { obterClasseMetodoPagamento } from './VisualizarPagamentoModal.tsx';

export interface DeletarPagamentoModalProps {
  aberto: boolean;
  pagamento: PagamentoResponseDTO | null;
  deletando: boolean;
  erro: string | null;
  aoFechar: () => void;
  aoConfirmar: () => void;
}

/**
 * Modal administrativo de confirmação de exclusão permanente de pagamento com estorno no saldo devedor (DOM-05).
 */
export function DeletarPagamentoModal({
  aberto,
  pagamento,
  deletando,
  erro,
  aoFechar,
  aoConfirmar,
}: DeletarPagamentoModalProps) {
  if (!aberto || !pagamento) {
    return null;
  }

  const nomeCliente =
    pagamento.clienteNome && pagamento.clienteNome.trim().length > 0
      ? pagamento.clienteNome.trim()
      : 'Não identificado';

  const valorFormatado = formatarMoedaBRL(pagamento.valorTotal);

  const rodapeModal = (
    <>
      <button
        type="button"
        className="sgcr-btn-neutral"
        onClick={aoFechar}
        disabled={deletando}
      >
        Cancelar
      </button>
      <button
        type="button"
        className="sgcr-btn-danger"
        onClick={aoConfirmar}
        disabled={deletando}
      >
        <i className="fa-regular fa-trash-can" aria-hidden="true" />
        <span>
          {deletando ? 'Apagando...' : 'Confirmar e apagar pagamento'}
        </span>
      </button>
    </>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      tamanho="md"
      icone="fa-solid fa-trash-can"
      varianteIcone="erro"
      bloqueado={deletando}
      titulo="Deletar pagamento?"
      subtitulo="Confira os dados abaixo antes de confirmar a exclusão permanente deste registro."
      rodape={rodapeModal}
    >
      <section
        className="pagamento-exclusao-card"
        aria-label="Dados do pagamento que será apagado"
      >
        <span className="pagamento-exclusao-titulo">O QUE SERÁ APAGADO</span>

        <dl className="pagamento-exclusao-lista">
          <div className="pagamento-exclusao-linha">
            <dt>Registro</dt>
            <dd className="sgcr-mono-sm sgcr-texto-tabular">#{pagamento.id}</dd>
          </div>

          <div className="pagamento-exclusao-linha">
            <dt>Cliente</dt>
            <dd>{nomeCliente}</dd>
          </div>

          <div className="pagamento-exclusao-linha">
            <dt>Valor do pagamento</dt>
            <dd className="pagamento-exclusao-valor sgcr-texto-tabular">
              {valorFormatado}
            </dd>
          </div>

          <div className="pagamento-exclusao-linha">
            <dt>Data do recebimento</dt>
            <dd className="sgcr-texto-tabular">
              {formatarDataHoraBR(pagamento.dataHora)}
            </dd>
          </div>

          <div className="pagamento-exclusao-linha">
            <dt>Método</dt>
            <dd>
              <span className={obterClasseMetodoPagamento(pagamento.formaPagamento)}>
                {ROTULOS_FORMA_PAGAMENTO[pagamento.formaPagamento].toUpperCase()}
              </span>
            </dd>
          </div>

          <div className="pagamento-exclusao-linha">
            <dt>Saldo atual do cliente</dt>
            <dd className="sgcr-texto-tabular">
              {formatarMoedaBRL(pagamento.clienteSaldoDevedorAtual)}
            </dd>
          </div>
        </dl>
      </section>

      <div className="pagamento-alerta-exclusao" role="alert">
        <i className="fa-solid fa-triangle-exclamation" aria-hidden="true" />
        <span>
          Ao confirmar, este pagamento será removido e o valor de{' '}
          {valorFormatado} voltará a constar no saldo devedor de {nomeCliente}.
        </span>
      </div>

      <AlertaErro mensagem={erro} />
    </Modal>
  );
}
