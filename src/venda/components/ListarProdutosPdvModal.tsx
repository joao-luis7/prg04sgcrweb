import { useEffect, useId, useMemo, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import { ESTOQUE_MINIMO_CRITICO } from '../../produto/services/produto-service.ts';
import type { ProdutoResponseDTO } from '../../produto/types/produto-types.ts';
import '../assets/css/venda.css';
import {
  obterQuantidadeNoCarrinho,
  type ItemCarrinhoVenda,
} from '../utils/carrinho-venda.ts';

export interface ListarProdutosPdvModalProps {
  aberto: boolean;
  produtos: ProdutoResponseDTO[];
  itensCarrinho: ItemCarrinhoVenda[];
  aoSelecionarParaAdicionar: (produto: ProdutoResponseDTO) => void;
  aoFechar: () => void;
}

type VarianteEstoquePdv = 'normal' | 'critico' | 'esgotado';

/**
 * Remove acentos e padroniza o termo de busca do catálogo do PDV.
 */
function normalizarTermoBusca(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Classifica o estoque restante em normal, crítico (<= 5) ou esgotado (0) — DOM-06.
 */
function obterVarianteEstoquePdv(estoqueRestante: number): VarianteEstoquePdv {
  if (estoqueRestante <= 0) {
    return 'esgotado';
  }
  if (estoqueRestante <= ESTOQUE_MINIMO_CRITICO) {
    return 'critico';
  }
  return 'normal';
}

/**
 * Modal de catálogo pesquisável de produtos ativos do PDV com controle de estoque restante (DOM-06).
 */
export function ListarProdutosPdvModal({
  aberto,
  produtos,
  itensCarrinho,
  aoSelecionarParaAdicionar,
  aoFechar,
}: ListarProdutosPdvModalProps) {
  const idBusca = useId();
  const [termoFiltro, setTermoFiltro] = useState('');

  useEffect(() => {
    if (aberto) {
      setTermoFiltro('');
    }
  }, [aberto]);

  const produtosFiltrados = useMemo(() => {
    const termo = normalizarTermoBusca(termoFiltro);
    if (!termo) {
      return produtos;
    }

    const termoSemCardinal = termo.replace('#', '');

    return produtos.filter((produto) => {
      const nome = normalizarTermoBusca(produto.nome);
      const categoria = normalizarTermoBusca(produto.categoriaNome ?? '');
      const codigo = String(produto.id);

      return (
        nome.includes(termo) ||
        categoria.includes(termo) ||
        codigo.includes(termo) ||
        (termoSemCardinal.length > 0 && codigo.includes(termoSemCardinal))
      );
    });
  }, [produtos, termoFiltro]);

  const rodapeModal = (
    <button type="button" className="sgcr-btn-secondary" onClick={aoFechar}>
      Fechar
    </button>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      tamanho="lg"
      icone="fa-solid fa-boxes-stacked"
      varianteIcone="primario"
      titulo="Listar Todos os Produtos"
      subtitulo={`${produtos.length} produto(s) cadastrado(s) no catálogo`}
      rodape={rodapeModal}
    >
      <div className="pdv-modal-busca">
        <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
        <input
          id={idBusca}
          type="search"
          className="pdv-modal-busca-input"
          placeholder="Buscar por nome, categoria ou #código"
          aria-label="Buscar produtos no catálogo"
          value={termoFiltro}
          onChange={(evento) => setTermoFiltro(evento.target.value)}
        />
      </div>

      {produtosFiltrados.length === 0 && (
        <div className="sgcr-estado-vazio">
          <i className="fa-solid fa-box-open" aria-hidden="true" />
          <p>
            {termoFiltro.trim().length > 0
              ? `Nenhum produto encontrado para "${termoFiltro.trim()}".`
              : 'Nenhum produto ativo cadastrado no catálogo.'}
          </p>
        </div>
      )}

      {produtosFiltrados.length > 0 && (
        <div className="pdv-catalogo-scroll">
          <table className="pdv-catalogo-tabela">
            <thead>
              <tr>
                <th scope="col">PRODUTO</th>
                <th scope="col">CÓDIGO</th>
                <th scope="col">PREÇO</th>
                <th scope="col">ESTOQUE</th>
              </tr>
            </thead>
            <tbody>
              {produtosFiltrados.map((produto) => {
                const quantidadeNoCarrinho = obterQuantidadeNoCarrinho(
                  itensCarrinho,
                  produto.id
                );
                const estoqueRestante = Math.max(
                  produto.quantidadeEstoque - quantidadeNoCarrinho,
                  0
                );
                const variante = obterVarianteEstoquePdv(estoqueRestante);
                const disponivel = estoqueRestante > 0;

                function selecionar(): void {
                  if (disponivel) {
                    aoSelecionarParaAdicionar(produto);
                  }
                }

                function lidarComTecla(
                  evento: KeyboardEvent<HTMLTableRowElement>
                ): void {
                  if (evento.key === 'Enter' || evento.key === ' ') {
                    evento.preventDefault();
                    selecionar();
                  }
                }

                return (
                  <tr
                    key={produto.id}
                    className={`pdv-catalogo-linha${
                      disponivel ? '' : ' pdv-catalogo-linha--esgotado'
                    }`}
                    aria-disabled={!disponivel}
                    tabIndex={disponivel ? 0 : -1}
                    onClick={selecionar}
                    onKeyDown={lidarComTecla}
                  >
                    <td>
                      <span className="pdv-catalogo-produto-nome">
                        {produto.nome}
                      </span>
                      {produto.categoriaNome && (
                        <span className="pdv-catalogo-produto-categoria">
                          {produto.categoriaNome}
                        </span>
                      )}
                      {quantidadeNoCarrinho > 0 && (
                        <span className="pdv-catalogo-carrinho-nota">
                          ({quantidadeNoCarrinho} no carrinho)
                        </span>
                      )}
                    </td>
                    <td className="sgcr-mono-sm sgcr-texto-tabular">
                      #{produto.id}
                    </td>
                    <td className="sgcr-texto-tabular">
                      {formatarMoedaBRL(produto.precoUnidade)}
                    </td>
                    <td>
                      <span
                        className={`pdv-estoque-pill pdv-estoque-pill--${variante}`}
                      >
                        {variante === 'esgotado'
                          ? '0 un.'
                          : `${estoqueRestante} un.`}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  );
}
