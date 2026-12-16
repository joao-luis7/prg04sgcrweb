import type { ProdutoResponseDTO } from '../../produto/types/produto-types.ts';
import type { FormaPagamento } from '../types/venda-types.ts';

export interface ItemCarrinhoVenda {
  produtoId: number;
  nome: string;
  precoUnidade: number;
  quantidade: number;
  estoqueDisponivel: number;
}

export type ResultadoAdicaoCarrinho =
  | { sucesso: true; itens: ItemCarrinhoVenda[] }
  | { sucesso: false; mensagemErro: string };

export interface ErrosConfirmacaoVenda {
  erroGeral?: string;
  erroCliente?: string;
}

/**
 * Valida seleção, quantidade inteira e limite de estoque (DOM-06) ao adicionar produto no carrinho.
 */
export function tentarAdicionarItemAoCarrinho(
  itensAtuais: ItemCarrinhoVenda[],
  produtosDisponiveis: ProdutoResponseDTO[],
  produtoSelecionadoId: string,
  quantidadeTexto: string
): ResultadoAdicaoCarrinho {
  if (!produtoSelecionadoId) {
    return {
      sucesso: false,
      mensagemErro: 'Selecione um produto para adicionar ao carrinho.',
    };
  }

  const produtoId = Number(produtoSelecionadoId);
  const produto = produtosDisponiveis.find((item) => item.id === produtoId);

  if (!produto) {
    return {
      sucesso: false,
      mensagemErro: 'Produto selecionado não encontrado.',
    };
  }

  const quantidadeInteira = Number.parseInt(quantidadeTexto, 10);
  if (!Number.isFinite(quantidadeInteira) || quantidadeInteira < 1) {
    return {
      sucesso: false,
      mensagemErro: 'Informe uma quantidade inteira igual ou superior a 1.',
    };
  }

  const itemExistente = itensAtuais.find((item) => item.produtoId === produto.id);
  const novaQuantidade = (itemExistente?.quantidade ?? 0) + quantidadeInteira;

  if (novaQuantidade > produto.quantidadeEstoque) {
    return {
      sucesso: false,
      mensagemErro: `Estoque insuficiente para "${produto.nome}". Disponível: ${produto.quantidadeEstoque} unidade(s).`,
    };
  }

  if (itemExistente) {
    return {
      sucesso: true,
      itens: itensAtuais.map((item) =>
        item.produtoId === produto.id ? { ...item, quantidade: novaQuantidade } : item
      ),
    };
  }

  return {
    sucesso: true,
    itens: [
      ...itensAtuais,
      {
        produtoId: produto.id,
        nome: produto.nome,
        precoUnidade: produto.precoUnidade,
        quantidade: quantidadeInteira,
        estoqueDisponivel: produto.quantidadeEstoque,
      },
    ],
  };
}

/**
 * Altera a quantidade de um item do carrinho respeitando o intervalo [1, estoqueDisponivel].
 */
export function alterarQuantidadeItemCarrinho(
  itensAtuais: ItemCarrinhoVenda[],
  produtoId: number,
  delta: number
): ItemCarrinhoVenda[] {
  return itensAtuais.map((item) => {
    if (item.produtoId !== produtoId) {
      return item;
    }
    const proximaQuantidade = item.quantidade + delta;
    if (proximaQuantidade < 1 || proximaQuantidade > item.estoqueDisponivel) {
      return item;
    }
    return { ...item, quantidade: proximaQuantidade };
  });
}

/**
 * Remove um item do carrinho pelo identificador do produto.
 */
export function removerItemDoCarrinho(
  itensAtuais: ItemCarrinhoVenda[],
  produtoId: number
): ItemCarrinhoVenda[] {
  return itensAtuais.filter((item) => item.produtoId !== produtoId);
}

/**
 * Calcula o valor total estimado do carrinho (apenas informativo; servidor recalcula na venda).
 */
export function calcularTotalEstimadoCarrinho(itens: ItemCarrinhoVenda[]): number {
  return itens.reduce((soma, item) => soma + item.precoUnidade * item.quantidade, 0);
}

/**
 * Valida invariantes antes de confirmar a venda (carrinho não vazio e FIADO exige cliente — DOM-04).
 */
export function validarConfirmacaoVenda(
  itens: ItemCarrinhoVenda[],
  formaPagamento: FormaPagamento,
  clienteId: number | null
): ErrosConfirmacaoVenda | null {
  if (itens.length === 0) {
    return {
      erroGeral: 'Adicione pelo menos um produto ao carrinho antes de confirmar a venda.',
    };
  }

  if (formaPagamento === 'FIADO' && clienteId === null) {
    return {
      erroCliente: 'Vendas em Fiado exigem um cliente cadastrado identificado.',
    };
  }

  return null;
}

/**
 * Soma a quantidade total de unidades presentes no carrinho.
 */
export function calcularTotalUnidadesCarrinho(itens: ItemCarrinhoVenda[]): number {
  return itens.reduce((soma, item) => soma + item.quantidade, 0);
}

/**
 * Retorna a quantidade já adicionada ao carrinho para um produto específico.
 */
export function obterQuantidadeNoCarrinho(
  itens: ItemCarrinhoVenda[],
  produtoId: number
): number {
  return itens.find((item) => item.produtoId === produtoId)?.quantidade ?? 0;
}
