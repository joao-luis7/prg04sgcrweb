import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  formatarDataBR,
  formatarMoedaBRL,
} from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/venda.css';
import { calcularDataVencimentoFiado } from '../services/venda-service.ts';
import {
  ROTULOS_FORMA_PAGAMENTO,
  type FormaPagamento,
  type VendaResponseDTO,
} from '../types/venda-types.ts';
import {
  calcularTotalEstimadoCarrinho,
  calcularTotalUnidadesCarrinho,
  type ItemCarrinhoVenda,
} from '../utils/carrinho-venda.ts';
import { obterClasseMetodoVenda } from './VisualizarVendaModal.tsx';

export interface ConfirmarVendaPdvModalProps {
  aberto: boolean;
  itensCarrinho: ItemCarrinhoVenda[];
  clienteNomeExibicao: string;
  formaPagamento: FormaPagamento;
  salvando: boolean;
  erro: string | null;
  vendaConcluida: VendaResponseDTO | null;
  aoConfirmar: () => void;
  aoIniciarNovaVenda: () => void;
  aoIrParaVendas: () => void;
  aoFechar: () => void;
}

/**
 * Modal de revisão e confirmação de venda do PDV (POST /vendas/save — SEC-03)
 * com alternância para o resumo pós-venda oficial retornado pelo servidor.
 */
export function ConfirmarVendaPdvModal({
  aberto,
  itensCarrinho,
  clienteNomeExibicao,
  formaPagamento,
  salvando,
  erro,
  vendaConcluida,
  aoConfirmar,
  aoIniciarNovaVenda,
  aoIrParaVendas,
  aoFechar,
}: ConfirmarVendaPdvModalProps) {
  if (vendaConcluida === null) {
    const totalEstimado = calcularTotalEstimadoCarrinho(itensCarrinho);
    const totalUnidades = calcularTotalUnidadesCarrinho(itensCarrinho);
    const vencimentoFiado =
      formaPagamento === 'FIADO'
        ? calcularDataVencimentoFiado(new Date())
        : null;

    const rodapeRevisao = (
      <>
        <button
          type="button"
          className="sgcr-btn-secondary"
          onClick={aoFechar}
          disabled={salvando}
        >
          Voltar
        </button>
        <button
          type="button"
          className="sgcr-btn-primary"
          onClick={aoConfirmar}
          disabled={salvando}
        >
          <span>{salvando ? 'Confirmando...' : 'Confirmar'}</span>
        </button>
      </>
    );

    return (
      <Modal
        aberto={aberto}
        aoFechar={aoFechar}
        bloqueado={salvando}
        tamanho="md"
        icone="fa-solid fa-circle-check"
        varianteIcone="primario"
        titulo="Confirmar Venda"
        subtitulo="Revise os dados finais antes de registrar a venda."
        rodape={rodapeRevisao}
      >
        <div className="pdv-confirmar-total-card">
          <span className="venda-detalhe-rotulo">TOTAL DA VENDA</span>
          <div className="pdv-confirmar-total-linha">
            <strong className="pdv-confirmar-total-valor sgcr-texto-tabular">
              {formatarMoedaBRL(totalEstimado)}
            </strong>
            <span className="sgcr-badge-sucesso">
              {totalUnidades} {totalUnidades === 1 ? 'item' : 'itens'}
            </span>
          </div>
          <span className="venda-detalhe-sub">
            Valor final recalculado pelo servidor
          </span>
        </div>

        <dl className="pdv-confirmar-info-card">
          <div className="pdv-confirmar-info-linha">
            <dt>Cliente</dt>
            <dd>{clienteNomeExibicao}</dd>
          </div>

          <div className="pdv-confirmar-info-linha">
            <dt>Forma de pagamento</dt>
            <dd>
              <span className={obterClasseMetodoVenda(formaPagamento)}>
                {ROTULOS_FORMA_PAGAMENTO[formaPagamento].toUpperCase()}
              </span>
            </dd>
          </div>

          {vencimentoFiado !== null && (
            <div className="pdv-confirmar-info-linha">
              <dt>Vencimento</dt>
              <dd className="sgcr-texto-tabular">
                {formatarDataBR(vencimentoFiado)}
              </dd>
            </div>
          )}
        </dl>

        <AlertaErro mensagem={erro} />
      </Modal>
    );
  }

  const nomeCliente =
    vendaConcluida.clienteNome && vendaConcluida.clienteNome.trim().length > 0
      ? vendaConcluida.clienteNome.trim()
      : 'Não Identificado';

  const rodapeConcluida = (
    <>
      <button
        type="button"
        className="sgcr-btn-secondary"
        onClick={aoIrParaVendas}
      >
        Ver em Vendas
      </button>
      <button
        type="button"
        className="sgcr-btn-primary"
        onClick={aoIniciarNovaVenda}
      >
        <span>Nova Venda</span>
      </button>
    </>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      bloqueado={salvando}
      tamanho="md"
      icone="fa-solid fa-circle-check"
      varianteIcone="primario"
      titulo="Venda Registrada"
      subtitulo={`Venda #${vendaConcluida.id} concluída com sucesso.`}
      rodape={rodapeConcluida}
    >
      <section
        className="pdv-posvenda-card"
        aria-label="Valor total da venda registrada"
      >
        <span className="venda-detalhe-rotulo">VALOR TOTAL CONFIRMADO</span>
        <strong className="pdv-posvenda-valor sgcr-texto-tabular">
          {formatarMoedaBRL(vendaConcluida.valorTotal)}
        </strong>
        <span className="venda-detalhe-sub">
          Valor oficial retornado pelo servidor
        </span>
      </section>

      <dl className="pdv-confirmar-info-card">
        <div className="pdv-confirmar-info-linha">
          <dt>Cliente</dt>
          <dd>{nomeCliente}</dd>
        </div>

        <div className="pdv-confirmar-info-linha">
          <dt>Forma de pagamento</dt>
          <dd>
            <span className={obterClasseMetodoVenda(vendaConcluida.formaPagamento)}>
              {ROTULOS_FORMA_PAGAMENTO[vendaConcluida.formaPagamento].toUpperCase()}
            </span>
          </dd>
        </div>
      </dl>

      {vendaConcluida.itens.length > 0 && (
        <div className="pdv-posvenda-itens">
          <span className="venda-detalhe-rotulo">ITENS DA VENDA</span>
          <ul>
            {vendaConcluida.itens.map((item) => (
              <li key={item.id}>
                <span>{item.produtoNome ?? 'Produto removido'}</span>
                <span className="sgcr-texto-tabular">
                  {item.quantidade} un × {formatarMoedaBRL(item.precoUnitario)}
                </span>
                <strong className="sgcr-texto-tabular">
                  {formatarMoedaBRL(item.subtotal)}
                </strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Modal>
  );
}
