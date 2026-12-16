import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  formatarDataHoraBR,
  formatarMoedaBRL,
} from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/venda.css';
import type { VendaResponseDTO } from '../types/venda-types.ts';
import { ROTULOS_FORMA_PAGAMENTO, ROTULOS_STATUS_VENDA } from '../types/venda-types.ts';
import {
  obterClasseMetodoVenda,
  obterClasseStatusVenda,
} from './VisualizarVendaModal.tsx';

export interface ExcluirVendaModalProps {
  aberto: boolean;
  venda: VendaResponseDTO | null;
  cancelando: boolean;
  erro: string | null;
  aoFechar: () => void;
  aoConfirmar: () => void;
}

/**
 * Modal administrativo de cancelamento transacional de venda (PATCH /vendas/cancelar/{id} — DOM-05).
 */
export function ExcluirVendaModal({
  aberto,
  venda,
  cancelando,
  erro,
  aoFechar,
  aoConfirmar,
}: ExcluirVendaModalProps) {
  if (!aberto || !venda) {
    return null;
  }

  const nomeCliente =
    venda.clienteNome && venda.clienteNome.trim().length > 0
      ? venda.clienteNome.trim()
      : 'Não Identificado';

  const valorFormatado = formatarMoedaBRL(venda.valorTotal);
  const totalUnidades = venda.itens.reduce(
    (soma, item) => soma + item.quantidade,
    0
  );
  const nomesProdutos = venda.itens.map(
    (item) => item.produtoNome ?? 'Produto removido'
  );

  const rodapeModal = (
    <>
      <button
        type="button"
        className="sgcr-btn-neutral"
        onClick={aoFechar}
        disabled={cancelando}
      >
        Cancelar
      </button>
      <button
        type="button"
        className="sgcr-btn-danger"
        onClick={aoConfirmar}
        disabled={cancelando}
      >
        <i className="fa-regular fa-trash-can" aria-hidden="true" />
        <span>
          {cancelando ? 'Excluindo...' : 'Confirmar e excluir venda'}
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
      bloqueado={cancelando}
      titulo="Excluir venda?"
      subtitulo="Confira os dados da venda abaixo antes de confirmar o cancelamento transacional."
      rodape={rodapeModal}
    >
      <section
        className="venda-exclusao-card"
        aria-label="Dados da venda que será cancelada"
      >
        <span className="venda-exclusao-titulo">DADOS DA VENDA A EXCLUIR</span>

        <dl className="venda-exclusao-lista">
          <div className="venda-exclusao-linha">
            <dt>Registro</dt>
            <dd className="sgcr-mono-sm sgcr-texto-tabular">
              Venda #{venda.id}
            </dd>
          </div>

          <div className="venda-exclusao-linha">
            <dt>Cliente</dt>
            <dd>{nomeCliente}</dd>
          </div>

          {venda.itens.length > 0 && (
            <div className="venda-exclusao-linha">
              <dt>Produtos</dt>
              <dd>
                {totalUnidades} un. — {nomesProdutos.join(', ')}
              </dd>
            </div>
          )}

          <div className="venda-exclusao-linha">
            <dt>Data da venda</dt>
            <dd className="sgcr-texto-tabular">
              {formatarDataHoraBR(venda.dataHora)}
            </dd>
          </div>

          <div className="venda-exclusao-linha">
            <dt>Método e status</dt>
            <dd>
              <span className="venda-exclusao-pilulas">
                <span className={obterClasseMetodoVenda(venda.formaPagamento)}>
                  {ROTULOS_FORMA_PAGAMENTO[venda.formaPagamento].toUpperCase()}
                </span>
                <span className={obterClasseStatusVenda(venda.statusVenda)}>
                  {ROTULOS_STATUS_VENDA[venda.statusVenda].toUpperCase()}
                </span>
              </span>
            </dd>
          </div>

          <div className="venda-exclusao-linha">
            <dt>Valor total</dt>
            <dd className="venda-exclusao-valor sgcr-texto-tabular">
              {valorFormatado}
            </dd>
          </div>
        </dl>
      </section>

      <div className="venda-alerta-exclusao" role="alert">
        <i className="fa-solid fa-triangle-exclamation" aria-hidden="true" />
        <span>
          Ao confirmar, a venda #{venda.id} será marcada como CANCELADA
          (preservando o histórico), os itens retornarão ao estoque
          {venda.formaPagamento === 'FIADO'
            ? ` e ${valorFormatado} será estornado do saldo devedor de ${nomeCliente}`
            : ''}
          .
        </span>
      </div>

      <AlertaErro mensagem={erro} />
    </Modal>
  );
}
