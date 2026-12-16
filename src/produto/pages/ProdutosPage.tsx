import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../../auth/context/AuthContext.tsx';
import { listarCategoriasAtivas } from '../../categoria/services/categoria-service.ts';
import type { CategoriaResponseDTO } from '../../categoria/types/categoria-types.ts';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import type { PaginacaoControleProps } from '../../infrastructure/components/PaginacaoControle.tsx';
import type { PaginaResponseDTO } from '../../infrastructure/types/paginacao-types.ts';
import { extrairMensagemErroApi } from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/produto.css';
import { BarraFiltrosProdutos } from '../components/BarraFiltrosProdutos.tsx';
import { CadastrarProdutoModal } from '../components/CadastrarProdutoModal.tsx';
import { ExcluirProdutoModal } from '../components/ExcluirProdutoModal.tsx';
import { TabelaProdutos } from '../components/TabelaProdutos.tsx';
import {
  filtrarProdutosCatalogo,
  inativarProduto,
  listarProdutosPaginado,
  listarTodosProdutos,
} from '../services/produto-service.ts';
import type {
  FiltroCategoriaProduto,
  ProdutoResponseDTO,
} from '../types/produto-types.ts';

const TAMANHO_PAGINA = 10;

/**
 * Painel operacional de Gestão de Produtos (/produtos).
 */
export function ProdutosPage() {
  const { funcionario } = useAuth();
  const podeGerenciarCatalogo = funcionario?.perfil === 'ADMIN';

  const [paginaProdutos, setPaginaProdutos] =
    useState<PaginaResponseDTO<ProdutoResponseDTO> | null>(null);
  const [todosProdutos, setTodosProdutos] = useState<ProdutoResponseDTO[]>([]);
  const [categoriasAtivas, setCategoriasAtivas] = useState<CategoriaResponseDTO[]>([]);
  const [paginaServidor, setPaginaServidor] = useState(0);
  const [paginaFiltrada, setPaginaFiltrada] = useState(0);

  const [termoBusca, setTermoBusca] = useState('');
  const [categoriaSelecionada, setCategoriaSelecionada] =
    useState<FiltroCategoriaProduto>('todos');

  const [carregando, setCarregando] = useState(true);
  const [erroCarregamento, setErroCarregamento] = useState<string | null>(null);
  const [mensagemStatus, setMensagemStatus] = useState<string | null>(null);

  const [modalProdutoAberto, setModalProdutoAberto] = useState(false);
  const [produtoEmEdicao, setProdutoEmEdicao] =
    useState<ProdutoResponseDTO | null>(null);

  const [produtoParaExcluir, setProdutoParaExcluir] =
    useState<ProdutoResponseDTO | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const [erroExclusao, setErroExclusao] = useState<string | null>(null);

  const idRequisicaoRef = useRef(0);

  const carregarPainel = useCallback(async (paginaAlvo: number): Promise<void> => {
    const idRequisicao = ++idRequisicaoRef.current;
    setCarregando(true);
    setErroCarregamento(null);

    try {
      const [paginaResposta, catalogoCompleto, categoriasResposta] =
        await Promise.all([
          listarProdutosPaginado(paginaAlvo, TAMANHO_PAGINA),
          listarTodosProdutos(),
          listarCategoriasAtivas(),
        ]);

      if (idRequisicao !== idRequisicaoRef.current) {
        return;
      }

      setPaginaProdutos(paginaResposta);
      setTodosProdutos(catalogoCompleto);
      setCategoriasAtivas(categoriasResposta);
    } catch (erro: unknown) {
      if (idRequisicao !== idRequisicaoRef.current) {
        return;
      }
      setErroCarregamento(
        extrairMensagemErroApi(
          erro,
          'Não foi possível carregar o catálogo de produtos.'
        )
      );
    } finally {
      if (idRequisicao === idRequisicaoRef.current) {
        setCarregando(false);
      }
    }
  }, []);

  useEffect(() => {
    void carregarPainel(paginaServidor);

    return () => {
      idRequisicaoRef.current += 1;
    };
  }, [carregarPainel, paginaServidor]);

  useEffect(() => {
    if (!mensagemStatus) {
      return;
    }

    const temporizador = window.setTimeout(() => {
      setMensagemStatus(null);
    }, 4000);

    return () => {
      window.clearTimeout(temporizador);
    };
  }, [mensagemStatus]);

  const possuiFiltroAtivo =
    termoBusca.trim().length > 0 || categoriaSelecionada !== 'todos';

  const produtosFiltrados = useMemo(
    () =>
      possuiFiltroAtivo
        ? filtrarProdutosCatalogo(todosProdutos, termoBusca, categoriaSelecionada)
        : [],
    [possuiFiltroAtivo, todosProdutos, termoBusca, categoriaSelecionada]
  );

  const totalElementosFiltrados = produtosFiltrados.length;
  const totalPaginasFiltradas =
    totalElementosFiltrados > 0
      ? Math.ceil(totalElementosFiltrados / TAMANHO_PAGINA)
      : 0;
  const paginaFiltradaSegura =
    totalPaginasFiltradas > 0
      ? Math.min(paginaFiltrada, totalPaginasFiltradas - 1)
      : 0;

  const produtosExibidos = useMemo(() => {
    if (possuiFiltroAtivo) {
      const inicio = paginaFiltradaSegura * TAMANHO_PAGINA;
      return produtosFiltrados.slice(inicio, inicio + TAMANHO_PAGINA);
    }
    return paginaProdutos?.content ?? [];
  }, [
    possuiFiltroAtivo,
    paginaFiltradaSegura,
    produtosFiltrados,
    paginaProdutos,
  ]);

  const totalVisivel = possuiFiltroAtivo
    ? totalElementosFiltrados
    : (paginaProdutos?.totalElements ?? 0);

  const paginacaoProps: PaginacaoControleProps = possuiFiltroAtivo
    ? {
        paginaAtual: paginaFiltradaSegura,
        totalPaginas: totalPaginasFiltradas,
        totalElementos: totalElementosFiltrados,
        primeiraPagina: paginaFiltradaSegura <= 0,
        ultimaPagina:
          totalPaginasFiltradas === 0 ||
          paginaFiltradaSegura >= totalPaginasFiltradas - 1,
        carregando,
        aoMudarPagina: setPaginaFiltrada,
      }
    : {
        paginaAtual: paginaProdutos?.number ?? paginaServidor,
        totalPaginas: paginaProdutos?.totalPages ?? 0,
        totalElementos: paginaProdutos?.totalElements ?? 0,
        primeiraPagina: paginaProdutos?.first ?? true,
        ultimaPagina: paginaProdutos?.last ?? true,
        carregando,
        aoMudarPagina: setPaginaServidor,
      };

  function lidarComMudancaTermoBusca(valor: string): void {
    setTermoBusca(valor);
    setPaginaFiltrada(0);
  }

  function lidarComMudancaCategoria(categoria: FiltroCategoriaProduto): void {
    setCategoriaSelecionada(categoria);
    setPaginaFiltrada(0);
  }

  function abrirModalCadastro(): void {
    if (!podeGerenciarCatalogo) {
      return;
    }
    setProdutoEmEdicao(null);
    setModalProdutoAberto(true);
  }

  function abrirModalEdicao(produto: ProdutoResponseDTO): void {
    if (!podeGerenciarCatalogo) {
      return;
    }
    setProdutoEmEdicao(produto);
    setModalProdutoAberto(true);
  }

  function fecharModalProduto(): void {
    setModalProdutoAberto(false);
    setProdutoEmEdicao(null);
  }

  function lidarComCadastroSucesso(produtoCriado: ProdutoResponseDTO): void {
    setMensagemStatus(`Produto "${produtoCriado.nome}" cadastrado com sucesso!`);
    void carregarPainel(paginaServidor);
  }

  function lidarComAtualizacaoSucesso(produtoAtualizado: ProdutoResponseDTO): void {
    setMensagemStatus(
      `Produto "${produtoAtualizado.nome}" atualizado com sucesso!`
    );
    void carregarPainel(paginaServidor);
  }

  function abrirModalExclusao(produto: ProdutoResponseDTO): void {
    if (!podeGerenciarCatalogo || !produto.ativo) {
      return;
    }
    setErroExclusao(null);
    setProdutoParaExcluir(produto);
  }

  function fecharModalExclusao(): void {
    if (excluindo) {
      return;
    }
    setProdutoParaExcluir(null);
    setErroExclusao(null);
  }

  async function confirmarExclusao(): Promise<void> {
    if (!produtoParaExcluir || excluindo) {
      return;
    }

    setExcluindo(true);
    setErroExclusao(null);

    try {
      const nomeExcluido = produtoParaExcluir.nome;
      await inativarProduto(produtoParaExcluir.id);
      setProdutoParaExcluir(null);
      setMensagemStatus(`Produto "${nomeExcluido}" inativado com sucesso.`);
      void carregarPainel(paginaServidor);
    } catch (erro: unknown) {
      setErroExclusao(
        extrairMensagemErroApi(
          erro,
          'Não foi possível inativar o produto selecionado.'
        )
      );
    } finally {
      setExcluindo(false);
    }
  }

  return (
    <div className="produto-pagina">
      <header className="produto-cabecalho">
        <div className="produto-cabecalho-info">
          <h1 className="sgcr-headline-lg">Painel de Produtos</h1>
          <p className="produto-cabecalho-subtitulo">
            Gerencie seu catálogo de produtos, preços e disponibilidade em estoque.
          </p>
        </div>

        {podeGerenciarCatalogo && (
          <button
            type="button"
            className="sgcr-btn-primary produto-btn-novo"
            onClick={abrirModalCadastro}
          >
            <i className="fa-solid fa-plus" aria-hidden="true" />
            <span>Cadastrar Novo Produto</span>
          </button>
        )}
      </header>

      {mensagemStatus && (
        <div className="produto-banner-sucesso" role="status">
          <div className="produto-banner-conteudo">
            <i className="fa-solid fa-circle-check" aria-hidden="true" />
            <span>{mensagemStatus}</span>
          </div>
          <button
            type="button"
            className="produto-banner-fechar"
            onClick={() => setMensagemStatus(null)}
            aria-label="Fechar aviso"
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>
      )}

      <AlertaErro
        mensagem={erroCarregamento}
        aoTentarNovamente={() => void carregarPainel(paginaServidor)}
      />

      <BarraFiltrosProdutos
        termoBusca={termoBusca}
        categorias={categoriasAtivas}
        categoriaSelecionada={categoriaSelecionada}
        aoMudarTermoBusca={lidarComMudancaTermoBusca}
        aoMudarCategoria={lidarComMudancaCategoria}
        desabilitado={carregando && totalVisivel === 0}
      />

      <TabelaProdutos
        produtos={produtosExibidos}
        carregando={carregando}
        podeGerenciarCatalogo={podeGerenciarCatalogo}
        aoEditarProduto={abrirModalEdicao}
        aoSolicitarExclusao={abrirModalExclusao}
        paginacao={paginacaoProps}
        possuiFiltroAtivo={possuiFiltroAtivo}
        totalVisivel={totalVisivel}
        aoCadastrarNovo={abrirModalCadastro}
      />

      {podeGerenciarCatalogo && (
        <>
          <CadastrarProdutoModal
            aberto={modalProdutoAberto}
            produtoParaEdicao={produtoEmEdicao}
            aoFechar={fecharModalProduto}
            aoCadastrarSucesso={lidarComCadastroSucesso}
            aoAtualizarSucesso={lidarComAtualizacaoSucesso}
          />

          <ExcluirProdutoModal
            aberto={Boolean(produtoParaExcluir)}
            produto={produtoParaExcluir}
            excluindo={excluindo}
            erro={erroExclusao}
            aoFechar={fecharModalExclusao}
            aoConfirmar={() => void confirmarExclusao()}
          />
        </>
      )}
    </div>
  );
}

export default ProdutosPage;
