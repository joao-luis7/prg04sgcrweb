import { useEffect, useState } from 'react';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import type { ProdutoResponseDTO } from '../../produto/types/produto-types.ts';
import '../assets/css/venda.css';

export interface AdicionarProdutoPdvModalProps {
  aberto: boolean;
  produto: ProdutoResponseDTO | null;
  quantidadeJaNoCarrinho: number;
  aoConfirmarAdicao: (produto: ProdutoResponseDTO, quantidade: number) => void;
  aoFechar: () => void;
}

/**
 * Modal de seleção de quantidade com stepper validado pelo estoque restante (DOM-06).
 */
export function AdicionarProdutoPdvModal({
  aberto,
  produto,
  quantidadeJaNoCarrinho,
  aoConfirmarAdicao,
  aoFechar,
}: AdicionarProdutoPdvModalProps) {
  const [quantidade, setQuantidade] = useState(1);

  useEffect(() => {
    if (aberto) {
      setQuantidade(1);
    }
  }, [aberto, produto?.id]);

  if (!aberto || !produto) {
    return null;
  }

  const estoqueRestante = Math.max(
    produto.quantidadeEstoque - quantidadeJaNoCarrinho,
    0
  );
  const semEstoque = estoqueRestante === 0;
  const totalEstimado = produto.precoUnidade * quantidade;

  const rodapeModal = (
    <>
      <button type="button" className="sgcr-btn-neutral" onClick={aoFechar}>
        Cancelar
      </button>
      <button
        type="button"
        className="sgcr-btn-primary"
        onClick={() => aoConfirmarAdicao(produto, quantidade)}
        disabled={semEstoque || quantidade < 1}
      >
        <span>+ Adicionar</span>
      </button>
    </>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      tamanho="sm"
      icone="fa-solid fa-cart-plus"
      varianteIcone="primario"
      titulo="Adicionar Produto"
      subtitulo="Confirme o item e selecione a quantidade desejada."
      rodape={rodapeModal}
    >
      <div className="pdv-adicionar-card">
        <div className="pdv-adicionar-info">
          <span className="venda-detalhe-rotulo">PRODUTO</span>
          <strong className="pdv-adicionar-nome">{produto.nome}</strong>
          <span className="sgcr-mono-sm sgcr-texto-tabular">
            #{produto.id}
          </span>
          <span className="venda-detalhe-sub sgcr-texto-tabular">
            Preço unitário: {formatarMoedaBRL(produto.precoUnidade)}
          </span>
          <span className="venda-detalhe-sub sgcr-texto-tabular">
            Estoque restante: {estoqueRestante} un.
            {quantidadeJaNoCarrinho > 0
              ? ` (${quantidadeJaNoCarrinho} já no carrinho)`
              : ''}
          </span>
        </div>

        <div className="pdv-stepper-bloco">
          <span className="venda-detalhe-rotulo">QUANTIDADE</span>
          <div
            className="pdv-stepper"
            role="group"
            aria-label="Quantidade do produto"
          >
            <button
              type="button"
              className="pdv-stepper-btn"
              aria-label="Diminuir quantidade"
              onClick={() => setQuantidade((atual) => Math.max(1, atual - 1))}
              disabled={semEstoque || quantidade <= 1}
            >
              <i className="fa-solid fa-minus" aria-hidden="true" />
            </button>
            <span className="pdv-stepper-valor sgcr-texto-tabular">
              {quantidade}
            </span>
            <button
              type="button"
              className="pdv-stepper-btn"
              aria-label="Aumentar quantidade"
              onClick={() =>
                setQuantidade((atual) => Math.min(estoqueRestante, atual + 1))
              }
              disabled={semEstoque || quantidade >= estoqueRestante}
            >
              <i className="fa-solid fa-plus" aria-hidden="true" />
            </button>
          </div>
        </div>

        {semEstoque && (
          <div className="venda-alerta-exclusao" role="alert">
            <i className="fa-solid fa-triangle-exclamation" aria-hidden="true" />
            <span>
              {produto.quantidadeEstoque <= 0
                ? 'Este produto está sem estoque disponível para venda.'
                : 'Todo o estoque disponível deste produto já está no carrinho.'}
            </span>
          </div>
        )}

        <div className="pdv-adicionar-total">
          <span className="venda-detalhe-rotulo">TOTAL</span>
          <strong className="pdv-adicionar-total-valor sgcr-texto-tabular">
            Total: {formatarMoedaBRL(totalEstimado)}
          </strong>
        </div>
      </div>
    </Modal>
  );
}
