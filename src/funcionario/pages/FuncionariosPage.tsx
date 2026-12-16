import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext.tsx';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import type { PaginacaoControleProps } from '../../infrastructure/components/PaginacaoControle.tsx';
import { extrairMensagemErroApi } from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/funcionarios.css';
import { CadastrarFuncionarioModal } from '../components/CadastrarFuncionarioModal.tsx';
import { EditarFuncionarioModal } from '../components/EditarFuncionarioModal.tsx';
import { InativarFuncionarioModal } from '../components/InativarFuncionarioModal.tsx';
import { TabelaFuncionarios } from '../components/TabelaFuncionarios.tsx';
import {
  filtrarFuncionarios,
  inativarFuncionario,
  listarFuncionarios,
} from '../services/funcionario-service.ts';
import type {
  FiltroStatusFuncionario,
  FuncionarioResponseDTO,
} from '../types/funcionario-types.ts';

const TAMANHO_PAGINA = 10;

const OPCOES_FILTRO_STATUS: ReadonlyArray<{
  valor: FiltroStatusFuncionario;
  rotulo: string;
}> = [
  { valor: 'todos', rotulo: 'Todos' },
  { valor: 'ativo', rotulo: 'Ativos' },
  { valor: 'inativo', rotulo: 'Inativos' },
];

/**
 * Painel administrativo de Gestão de Funcionários (/funcionarios — exclusivo ADMIN).
 */
export function FuncionariosPage() {
  const {
    funcionario: funcionarioLogado,
    atualizarFuncionarioSessao,
    encerrarSessaoComAviso,
  } = useAuth();
  const navegar = useNavigate();

  const [funcionarios, setFuncionarios] = useState<FuncionarioResponseDTO[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroCarregamento, setErroCarregamento] = useState<string | null>(null);
  const [mensagemStatus, setMensagemStatus] = useState<string | null>(null);

  const [termoBusca, setTermoBusca] = useState('');
  const [filtroStatus, setFiltroStatus] =
    useState<FiltroStatusFuncionario>('todos');
  const [paginaAtual, setPaginaAtual] = useState(0);

  const [modalCadastroAberto, setModalCadastroAberto] = useState(false);
  const [funcionarioEmEdicao, setFuncionarioEmEdicao] =
    useState<FuncionarioResponseDTO | null>(null);
  const [funcionarioParaInativar, setFuncionarioParaInativar] =
    useState<FuncionarioResponseDTO | null>(null);
  const [inativando, setInativando] = useState(false);
  const [erroInativacao, setErroInativacao] = useState<string | null>(null);

  const idRequisicaoRef = useRef(0);

  const carregarFuncionarios = useCallback(async (): Promise<void> => {
    const idRequisicao = ++idRequisicaoRef.current;
    setCarregando(true);
    setErroCarregamento(null);

    try {
      const lista = await listarFuncionarios();
      if (idRequisicao !== idRequisicaoRef.current) {
        return;
      }
      setFuncionarios(lista);
    } catch (erro: unknown) {
      if (idRequisicao !== idRequisicaoRef.current) {
        return;
      }
      setErroCarregamento(
        extrairMensagemErroApi(
          erro,
          'Não foi possível carregar os funcionários cadastrados.'
        )
      );
    } finally {
      if (idRequisicao === idRequisicaoRef.current) {
        setCarregando(false);
      }
    }
  }, []);

  useEffect(() => {
    void carregarFuncionarios();

    return () => {
      idRequisicaoRef.current += 1;
    };
  }, [carregarFuncionarios]);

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

  const funcionariosFiltrados = useMemo(
    () => filtrarFuncionarios(funcionarios, termoBusca, filtroStatus),
    [funcionarios, termoBusca, filtroStatus]
  );

  const totalElementos = funcionariosFiltrados.length;
  const totalPaginas =
    totalElementos > 0 ? Math.ceil(totalElementos / TAMANHO_PAGINA) : 0;
  const paginaSegura =
    totalPaginas > 0 ? Math.min(paginaAtual, totalPaginas - 1) : 0;

  const funcionariosPagina = useMemo(() => {
    const inicio = paginaSegura * TAMANHO_PAGINA;
    return funcionariosFiltrados.slice(inicio, inicio + TAMANHO_PAGINA);
  }, [funcionariosFiltrados, paginaSegura]);

  const possuiFiltroAtivo =
    termoBusca.trim().length > 0 || filtroStatus !== 'todos';

  function lidarComMudancaTermoBusca(valor: string): void {
    setTermoBusca(valor);
    setPaginaAtual(0);
  }

  function lidarComMudancaFiltro(filtro: FiltroStatusFuncionario): void {
    setFiltroStatus(filtro);
    setPaginaAtual(0);
  }

  function lidarComCadastroSucesso(criado: FuncionarioResponseDTO): void {
    setMensagemStatus(`Funcionário "${criado.nome}" cadastrado com sucesso!`);
    void carregarFuncionarios();
  }

  function lidarComEdicaoSucesso(
    funcionarioAtualizado: FuncionarioResponseDTO,
    usernameAlterado: boolean
  ): void {
    const editouProprio = funcionarioLogado?.id === funcionarioAtualizado.id;

    if (editouProprio && usernameAlterado) {
      encerrarSessaoComAviso(
        'Seu usuário de acesso foi alterado. Faça login novamente com o novo username.'
      );
      navegar('/auth/login', { replace: true });
      return;
    }

    if (editouProprio) {
      atualizarFuncionarioSessao(funcionarioAtualizado);
    }

    setMensagemStatus(
      `Funcionário "${funcionarioAtualizado.nome}" atualizado com sucesso!`
    );
    void carregarFuncionarios();
  }

  function abrirModalInativacao(item: FuncionarioResponseDTO): void {
    if (funcionarioLogado?.id === item.id || !item.ativo) {
      return;
    }
    setErroInativacao(null);
    setFuncionarioParaInativar(item);
  }

  function fecharModalInativacao(): void {
    if (inativando) {
      return;
    }
    setFuncionarioParaInativar(null);
    setErroInativacao(null);
  }

  async function confirmarInativacao(): Promise<void> {
    if (!funcionarioParaInativar || inativando) {
      return;
    }

    setInativando(true);
    setErroInativacao(null);

    try {
      const nomeInativado = funcionarioParaInativar.nome;
      await inativarFuncionario(funcionarioParaInativar.id);
      setFuncionarioParaInativar(null);
      setMensagemStatus(`Funcionário "${nomeInativado}" inativado com sucesso.`);
      void carregarFuncionarios();
    } catch (erro: unknown) {
      setErroInativacao(
        extrairMensagemErroApi(
          erro,
          'Não foi possível inativar o funcionário selecionado.'
        )
      );
    } finally {
      setInativando(false);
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
    <div className="funcionario-pagina">
      <header className="funcionario-cabecalho">
        <div className="funcionario-cabecalho-info">
          <h1 className="sgcr-headline-lg">Painel de Funcionários</h1>
          <p className="funcionario-cabecalho-subtitulo">
            Gerencie os acessos, perfis e status dos colaboradores da loja.
          </p>
        </div>

        <button
          type="button"
          className="sgcr-btn-primary funcionario-btn-novo"
          onClick={() => setModalCadastroAberto(true)}
        >
          <i className="fa-solid fa-user-plus" aria-hidden="true" />
          <span>Cadastrar Funcionário</span>
        </button>
      </header>

      {mensagemStatus && (
        <div className="funcionario-banner-sucesso" role="status">
          <div className="funcionario-banner-conteudo">
            <i className="fa-solid fa-circle-check" aria-hidden="true" />
            <span>{mensagemStatus}</span>
          </div>
          <button
            type="button"
            className="funcionario-banner-fechar"
            onClick={() => setMensagemStatus(null)}
            aria-label="Fechar aviso"
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>
      )}

      <AlertaErro
        mensagem={erroCarregamento}
        aoTentarNovamente={() => void carregarFuncionarios()}
      />

      <section
        className="funcionario-filtros-barra"
        aria-label="Filtros de funcionários"
      >
        <div className="funcionario-busca-campo">
          <i
            className="fa-solid fa-magnifying-glass funcionario-busca-icone"
            aria-hidden="true"
          />
          <input
            type="search"
            className="funcionario-busca-input"
            value={termoBusca}
            onChange={(e) => lidarComMudancaTermoBusca(e.target.value)}
            placeholder="Buscar por nome ou usuário..."
            aria-label="Buscar funcionário por nome ou usuário"
            disabled={carregando && funcionarios.length === 0}
          />
        </div>

        <div className="funcionario-filtro-grupo" role="group" aria-label="Filtrar por status">
          {OPCOES_FILTRO_STATUS.map((opcao) => (
            <button
              key={opcao.valor}
              type="button"
              className={`funcionario-filtro-btn${
                filtroStatus === opcao.valor ? ' funcionario-filtro-btn--ativo' : ''
              }`}
              onClick={() => lidarComMudancaFiltro(opcao.valor)}
              aria-pressed={filtroStatus === opcao.valor}
            >
              {opcao.rotulo}
            </button>
          ))}
        </div>
      </section>

      <TabelaFuncionarios
        funcionarios={funcionariosPagina}
        usuarioLogadoId={funcionarioLogado?.id ?? null}
        carregando={carregando}
        possuiFiltroAtivo={possuiFiltroAtivo}
        totalVisivel={totalElementos}
        paginacao={paginacaoProps}
        aoEditar={setFuncionarioEmEdicao}
        aoSolicitarInativacao={abrirModalInativacao}
        aoCadastrarNovo={() => setModalCadastroAberto(true)}
      />

      <CadastrarFuncionarioModal
        aberto={modalCadastroAberto}
        aoFechar={() => setModalCadastroAberto(false)}
        aoSalvarSucesso={lidarComCadastroSucesso}
      />

      <EditarFuncionarioModal
        aberto={Boolean(funcionarioEmEdicao)}
        funcionario={funcionarioEmEdicao}
        ehProprioUsuario={
          Boolean(
            funcionarioEmEdicao &&
              funcionarioLogado &&
              funcionarioEmEdicao.id === funcionarioLogado.id
          )
        }
        aoFechar={() => setFuncionarioEmEdicao(null)}
        aoSalvarSucesso={lidarComEdicaoSucesso}
      />

      <InativarFuncionarioModal
        aberto={Boolean(funcionarioParaInativar)}
        funcionario={funcionarioParaInativar}
        inativando={inativando}
        erro={erroInativacao}
        aoFechar={fecharModalInativacao}
        aoConfirmar={() => void confirmarInativacao()}
      />
    </div>
  );
}

export default FuncionariosPage;
