import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../../auth/context/AuthContext.tsx';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import type { PaginacaoControleProps } from '../../infrastructure/components/PaginacaoControle.tsx';
import { extrairMensagemErroApi } from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/categoria.css';
import { BarraFiltrosCategorias } from '../components/BarraFiltrosCategorias.tsx';
import { CategoriaFormModal } from '../components/CategoriaFormModal.tsx';
import { ExcluirCategoriaModal } from '../components/ExcluirCategoriaModal.tsx';
import { TabelaCategorias } from '../components/TabelaCategorias.tsx';
import {
  filtrarCategorias,
  inativarCategoria,
  listarTodasCategorias,
} from '../services/categoria-service.ts';
import type {
  CategoriaResponseDTO,
  FiltroDisponibilidadeCategoria,
} from '../types/categoria-types.ts';

const TAMANHO_PAGINA = 10;

/**
 * Painel operacional de Gestão de Categorias (/categorias).
 */
export function CategoriasPage() {
  const { funcionario } = useAuth();
  const podeGerenciarCatalogo = funcionario?.perfil === 'ADMIN';

  const [categorias, setCategorias] = useState<CategoriaResponseDTO[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroCarregamento, setErroCarregamento] = useState<string | null>(null);
  const [mensagemStatus, setMensagemStatus] = useState<string | null>(null);

  const [termoBusca, setTermoBusca] = useState('');
  const [filtroDisponibilidade, setFiltroDisponibilidade] =
    useState<FiltroDisponibilidadeCategoria>('todos');
  const [paginaAtual, setPaginaAtual] = useState(0);

  const [modalFormularioAberto, setModalFormularioAberto] = useState(false);
  const [categoriaEmEdicao, setCategoriaEmEdicao] =
    useState<CategoriaResponseDTO | null>(null);

  const [categoriaParaExcluir, setCategoriaParaExcluir] =
    useState<CategoriaResponseDTO | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const [erroExclusao, setErroExclusao] = useState<string | null>(null);

  const idRequisicaoRef = useRef(0);

  const carregarCategorias = useCallback(async (): Promise<void> => {
    const idRequisicao = ++idRequisicaoRef.current;
    setCarregando(true);
    setErroCarregamento(null);

    try {
      const lista = await listarTodasCategorias();
      if (idRequisicao !== idRequisicaoRef.current) {
        return;
      }
      setCategorias(lista);
    } catch (erro: unknown) {
      if (idRequisicao !== idRequisicaoRef.current) {
        return;
      }
      setErroCarregamento(
        extrairMensagemErroApi(
          erro,
          'Não foi possível carregar as categorias cadastradas.'
        )
      );
    } finally {
      if (idRequisicao === idRequisicaoRef.current) {
        setCarregando(false);
      }
    }
  }, []);

  useEffect(() => {
    void carregarCategorias();

    return () => {
      idRequisicaoRef.current += 1;
    };
  }, [carregarCategorias]);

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

  const categoriasFiltradas = useMemo(
    () => filtrarCategorias(categorias, termoBusca, filtroDisponibilidade),
    [categorias, termoBusca, filtroDisponibilidade]
  );

  const totalElementos = categoriasFiltradas.length;
  const totalPaginas =
    totalElementos > 0 ? Math.ceil(totalElementos / TAMANHO_PAGINA) : 0;
  const paginaSegura =
    totalPaginas > 0 ? Math.min(paginaAtual, totalPaginas - 1) : 0;

  const categoriasPagina = useMemo(() => {
    const inicio = paginaSegura * TAMANHO_PAGINA;
    return categoriasFiltradas.slice(inicio, inicio + TAMANHO_PAGINA);
  }, [categoriasFiltradas, paginaSegura]);

  const possuiFiltroAtivo =
    termoBusca.trim().length > 0 || filtroDisponibilidade !== 'todos';

  function lidarComMudancaTermoBusca(valor: string): void {
    setTermoBusca(valor);
    setPaginaAtual(0);
  }

  function lidarComMudancaFiltro(filtro: FiltroDisponibilidadeCategoria): void {
    setFiltroDisponibilidade(filtro);
    setPaginaAtual(0);
  }

  function abrirModalCadastro(): void {
    if (!podeGerenciarCatalogo) {
      return;
    }
    setCategoriaEmEdicao(null);
    setModalFormularioAberto(true);
  }

  function abrirModalEdicao(categoria: CategoriaResponseDTO): void {
    if (!podeGerenciarCatalogo) {
      return;
    }
    setCategoriaEmEdicao(categoria);
    setModalFormularioAberto(true);
  }

  function fecharModalFormulario(): void {
    setModalFormularioAberto(false);
    setCategoriaEmEdicao(null);
  }

  function lidarComSalvarSucesso(
    categoriaSalva: CategoriaResponseDTO,
    modoEdicao: boolean
  ): void {
    setMensagemStatus(
      modoEdicao
        ? `Categoria "${categoriaSalva.nome}" atualizada com sucesso!`
        : `Categoria "${categoriaSalva.nome}" cadastrada com sucesso!`
    );
    void carregarCategorias();
  }

  function abrirModalExclusao(categoria: CategoriaResponseDTO): void {
    if (!podeGerenciarCatalogo || !categoria.ativo) {
      return;
    }
    setErroExclusao(null);
    setCategoriaParaExcluir(categoria);
  }

  function fecharModalExclusao(): void {
    if (excluindo) {
      return;
    }
    setCategoriaParaExcluir(null);
    setErroExclusao(null);
  }

  async function confirmarExclusao(): Promise<void> {
    if (!categoriaParaExcluir || excluindo) {
      return;
    }

    setExcluindo(true);
    setErroExclusao(null);

    try {
      const nomeExcluido = categoriaParaExcluir.nome;
      await inativarCategoria(categoriaParaExcluir.id);
      setCategoriaParaExcluir(null);
      setMensagemStatus(`Categoria "${nomeExcluido}" inativada com sucesso.`);
      void carregarCategorias();
    } catch (erro: unknown) {
      setErroExclusao(
        extrairMensagemErroApi(
          erro,
          'Não foi possível inativar a categoria selecionada.'
        )
      );
    } finally {
      setExcluindo(false);
    }
  }

  const paginacaoProps: PaginacaoControleProps = {
    paginaAtual: paginaSegura,
    totalPaginas,
    totalElementos,
    primeiraPagina: paginaSegura <= 0,
    ultimaPagina: totalPaginas === 0 || paginaSegura >= totalPaginas - 1,
    carregando,
    aoMudarPagina: setPaginaAtual,
  };

  return (
    <div className="categoria-pagina">
      <header className="categoria-cabecalho">
        <div className="categoria-cabecalho-info">
          <h1 className="sgcr-headline-lg">Painel de Categorias</h1>
          <p className="categoria-cabecalho-subtitulo">
            Organize as categorias do seu catálogo e controle a disponibilidade de
            exibição.
          </p>
        </div>

        {podeGerenciarCatalogo && (
          <button
            type="button"
            className="sgcr-btn-primary categoria-btn-novo"
            onClick={abrirModalCadastro}
          >
            <i className="fa-solid fa-plus" aria-hidden="true" />
            <span>Cadastrar Nova Categoria</span>
          </button>
        )}
      </header>

      {mensagemStatus && (
        <div className="categoria-banner-sucesso" role="status">
          <div className="categoria-banner-conteudo">
            <i className="fa-solid fa-circle-check" aria-hidden="true" />
            <span>{mensagemStatus}</span>
          </div>
          <button
            type="button"
            className="categoria-banner-fechar"
            onClick={() => setMensagemStatus(null)}
            aria-label="Fechar aviso"
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>
      )}

      <AlertaErro
        mensagem={erroCarregamento}
        aoTentarNovamente={() => void carregarCategorias()}
      />

      <BarraFiltrosCategorias
        termoBusca={termoBusca}
        filtroDisponibilidade={filtroDisponibilidade}
        aoMudarTermoBusca={lidarComMudancaTermoBusca}
        aoMudarFiltroDisponibilidade={lidarComMudancaFiltro}
        desabilitado={carregando && categorias.length === 0}
      />

      <TabelaCategorias
        categorias={categoriasPagina}
        carregando={carregando}
        podeGerenciarCatalogo={podeGerenciarCatalogo}
        aoEditarCategoria={abrirModalEdicao}
        aoSolicitarExclusao={abrirModalExclusao}
        paginacao={paginacaoProps}
        possuiFiltroAtivo={possuiFiltroAtivo}
        totalVisivel={totalElementos}
        aoCadastrarNovo={abrirModalCadastro}
      />

      {podeGerenciarCatalogo && (
        <>
          <CategoriaFormModal
            aberto={modalFormularioAberto}
            categoriaParaEdicao={categoriaEmEdicao}
            aoFechar={fecharModalFormulario}
            aoSalvarSucesso={lidarComSalvarSucesso}
          />

          <ExcluirCategoriaModal
            aberto={Boolean(categoriaParaExcluir)}
            categoria={categoriaParaExcluir}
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

export default CategoriasPage;
