import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/produto.css';
import type { ProdutoResponseDTO } from '../types/produto-types.ts';

export interface ExcluirProdutoModalProps {
  aberto: boolean;
  produto: ProdutoResponseDTO | null;
  excluindo: boolean;
  erro: string | null;
  aoFechar: () => void;
  aoConfirmar: () => void;
}

/**
 * Modal administrativo de confirmação para inativação lógica de produto (DOM-05).
 */
export function ExcluirProdutoModal({
  aberto,
  produto,
  excluindo,
  erro,
  aoFechar,
  aoConfirmar,
}: ExcluirProdutoModalProps) {
  if (!produto) {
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
      titulo="Excluir Produto"
      icone="fa-solid fa-triangle-exclamation"
      varianteIcone="erro"
      rodape={rodapeModal}
    >
      <AlertaErro mensagem={erro} />

      <p className="produto-exclusao-texto">
        Tem certeza de que deseja excluir o produto selecionado? O item será
        inativado no catálogo e deixará de aparecer no PDV, preservando todo o
        histórico de vendas já registradas.
      </p>

      <div className="produto-exclusao-resumo">
        <div className="produto-exclusao-info">
          <span className="sgcr-linha-titulo">{produto.nome}</span>
          <span className="produto-codigo sgcr-texto-tabular">
            #{produto.id} &bull; {produto.categoriaNome ?? 'Sem categoria'} &bull;{' '}
            {produto.quantidadeEstoque} un.
          </span>
        </div>
        <span className="produto-exclusao-preco sgcr-texto-tabular">
          {formatarMoedaBRL(produto.precoUnidade)}
        </span>
      </div>
    </Modal>
  );
}
