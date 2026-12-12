import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext.tsx';
import {
  ehClienteNaoIdentificado,
  listarClientesAtivos,
} from '../../cliente/services/cliente-service.ts';
import type { ClienteResponseDTO } from '../../cliente/types/cliente-types.ts';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import {
  extrairMensagemErroApi,
  formatarMoedaBRL,
} from '../../infrastructure/utils/formatadores.ts';
import { listarProdutosAtivosComCategoria } from '../../produto/services/produto-service.ts';
import type { ProdutoResponseDTO } from '../../produto/types/produto-types.ts';
import '../assets/css/venda.css';
import { AdicionarProdutoPdvModal } from '../components/AdicionarProdutoPdvModal.tsx';
import { BuscaProdutosPdvSecao } from '../components/BuscaProdutosPdvSecao.tsx';
import { CancelarVendaPdvModal } from '../components/CancelarVendaPdvModal.tsx';
import { ConfirmarVendaPdvModal } from '../components/ConfirmarVendaPdvModal.tsx';
import { ListarProdutosPdvModal } from '../components/ListarProdutosPdvModal.tsx';
import { PainelResumoPdv } from '../components/PainelResumoPdv.tsx';
import { TabelaCarrinhoPdv } from '../components/TabelaCarrinhoPdv.tsx';
import { registrarVenda } from '../services/venda-service.ts';
import type {
  FormaPagamento,
  VendaResponseDTO,
} from '../types/venda-types.ts';
import {
  alterarQuantidadeItemCarrinho,
  calcularTotalEstimadoCarrinho,
  calcularTotalUnidadesCarrinho,
  obterQuantidadeNoCarrinho,
  removerItemDoCarrinho,
  tentarAdicionarItemAoCarrinho,
  validarConfirmacaoVenda,
  type ItemCarrinhoVenda,
} from '../utils/carrinho-venda.ts';

interface BannerPdv {
  variante: 'sucesso' | 'erro';
  mensagem: string;
}

/**
 * Frente de caixa (/pdv): carga concorrente de clientes e produtos,
 * carrinho validado por estoque (DOM-06) e fluxo dos 4 modais do PDV.
 */
export function PdvPage() {
  const { funcionario } = useAuth();
  const navigate = useNavigate();

  const [clientes, setClientes] = useState<ClienteResponseDTO[]>([]);
  const [produtos, setProdutos] = useState<ProdutoResponseDTO[]>([]);
  const [carregandoOpcoes, setCarregandoOpcoes] = useState(true);
  const [erroCarga, setErroCarga] = useState<string | null>(null);

  const [termoBusca, setTermoBusca] = useState('');
  const [produtoSelecionadoId, setProdutoSelecionadoId] =
    useState<number | null>(null);
  const [itensCarrinho, setItensCarrinho] = useState<ItemCarrinhoVenda[]>([]);
  const [clienteSelecionadoId, setClienteSelecionadoId] = useState('');
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>('PIX');
  const [erroCliente, setErroCliente] = useState<string | undefined>(
    undefined
  );
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [erroAdicao, setErroAdicao] = useState<string | null>(null);

  const [modalListarAberto, setModalListarAberto] = useState(false);
  const [modalAdicionarAberto, setModalAdicionarAberto] = useState(false);
  const [produtoAdicionar, setProdutoAdicionar] =
    useState<ProdutoResponseDTO | null>(null);
  const [modalConfirmarAberto, setModalConfirmarAberto] = useState(false);
  const [modalCancelarAberto, setModalCancelarAberto] = useState(false);

  const [salvando, setSalvando] = useState(false);
  const [erroConfirmacao, setErroConfirmacao] = useState<string | null>(null);
  const [vendaConcluida, setVendaConcluida] =
    useState<VendaResponseDTO | null>(null);

  const [banner, setBanner] = useState<BannerPdv | null>(null);

  const montadoRef = useRef(true);

  const carregarOpcoes = useCallback(async (): Promise<void> => {
    setCarregandoOpcoes(true);
    setErroCarga(null);

    try {
      const [listaClientes, listaProdutos] = await Promise.all([
        listarClientesAtivos(),
        listarProdutosAtivosComCategoria(),
      ]);

      if (!montadoRef.current) {
        return;
      }

      setClientes(
        listaClientes.filter((cliente) => !ehClienteNaoIdentificado(cliente))
      );
      setProdutos(listaProdutos);
    } catch (erro: unknown) {
      if (!montadoRef.current) {
        return;
      }
      setErroCarga(
        extrairMensagemErroApi(
          erro,
          'Não foi possível carregar clientes e produtos ativos.'
        )
      );
    } finally {
      if (montadoRef.current) {
        setCarregandoOpcoes(false);
      }
    }
  }, []);

  useEffect(() => {
    montadoRef.current = true;
    void carregarOpcoes();

    return () => {
      montadoRef.current = false;
    };
  }, [carregarOpcoes]);

  /**
   * Recarrega o catálogo em background após a venda para refletir o novo estoque (DOM-06).
   */
  async function recarregarProdutos(): Promise<void> {
    try {
      const listaProdutos = await listarProdutosAtivosComCategoria();
      if (!montadoRef.current) {
        return;
      }
      setProdutos(listaProdutos);
    } catch {
      // A venda já foi registrada; o catálogo atual permanece válido até a próxima carga.
    }
  }

  function lidarComSelecionarParaAdicionar(produto: ProdutoResponseDTO): void {
    setErroAdicao(null);
    setProdutoSelecionadoId(produto.id);
    setModalListarAberto(false);
    setProdutoAdicionar(produto);
    setModalAdicionarAberto(true);
  }

  function lidarComAbrirAdicionarSelecionado(): void {
    if (produtoSelecionadoId === null) {
      return;
    }

    const produto =
      produtos.find((item) => item.id === produtoSelecionadoId) ?? null;
    if (!produto) {
      return;
    }

    const estoqueRestante = Math.max(
      produto.quantidadeEstoque -
        obterQuantidadeNoCarrinho(itensCarrinho, produto.id),
      0
    );
    if (estoqueRestante <= 0) {
      return;
    }

    setErroAdicao(null);
    setProdutoAdicionar(produto);
    setModalAdicionarAberto(true);
  }

  function lidarComConfirmarAdicao(
    produto: ProdutoResponseDTO,
    quantidade: number
  ): void {
    const resultado = tentarAdicionarItemAoCarrinho(
      itensCarrinho,
      produtos,
      String(produto.id),
      String(quantidade)
    );

    if (!resultado.sucesso) {
      setErroAdicao(resultado.mensagemErro);
      return;
    }

    setErroAdicao(null);
    setItensCarrinho(resultado.itens);
    setModalAdicionarAberto(false);
    setProdutoAdicionar(null);
  }

  function lidarComAlterarQuantidade(produtoId: number, delta: number): void {
    setErroGeral(null);
    setItensCarrinho((anterior) =>
      alterarQuantidadeItemCarrinho(anterior, produtoId, delta)
    );
  }

  function lidarComRemoverItem(produtoId: number): void {
    setErroGeral(null);
    setItensCarrinho((anterior) => removerItemDoCarrinho(anterior, produtoId));
  }

  function lidarComFinalizarVenda(): void {
    setErroGeral(null);
    setErroCliente(undefined);

    const clienteId = clienteSelecionadoId
      ? Number(clienteSelecionadoId)
      : null;
    const errosValidacao = validarConfirmacaoVenda(
      itensCarrinho,
      formaPagamento,
      clienteId
    );

    if (errosValidacao) {
      if (errosValidacao.erroCliente) {
        setErroCliente(errosValidacao.erroCliente);
      }
      if (errosValidacao.erroGeral) {
        setErroGeral(errosValidacao.erroGeral);
      }
      return;
    }

    setErroConfirmacao(null);
    setVendaConcluida(null);
    setModalConfirmarAberto(true);
  }

  async function lidarComConfirmarVenda(): Promise<void> {
    if (salvando) {
      return;
    }

    setSalvando(true);
    setErroConfirmacao(null);

    const clienteId = clienteSelecionadoId
      ? Number(clienteSelecionadoId)
      : null;

    try {
      const venda = await registrarVenda({
        clienteId,
        formaPagamento,
        itens: itensCarrinho.map(({ produtoId, quantidade }) => ({
          produtoId,
          quantidade,
        })),
      });

      if (!montadoRef.current) {
        return;
      }

      setVendaConcluida(venda);
      setItensCarrinho([]);
      setClienteSelecionadoId('');
      setFormaPagamento('PIX');
      setProdutoSelecionadoId(null);
      setErroCliente(undefined);
      setErroGeral(null);
      setBanner({
        variante: 'sucesso',
        mensagem: `Venda #${venda.id} finalizada com sucesso (${formatarMoedaBRL(
          venda.valorTotal
        )}).`,
      });

      void recarregarProdutos();
    } catch (erro: unknown) {
      if (!montadoRef.current) {
        return;
      }
      setErroConfirmacao(
        extrairMensagemErroApi(
          erro,
          'Não foi possível registrar a venda. Verifique os itens e tente novamente.'
        )
      );
    } finally {
      if (montadoRef.current) {
        setSalvando(false);
      }
    }
  }

  function lidarComFecharConfirmacao(): void {
    if (salvando) {
      return;
    }
    setModalConfirmarAberto(false);
    setVendaConcluida(null);
    setErroConfirmacao(null);
  }

  function lidarComIniciarNovaVenda(): void {
    setModalConfirmarAberto(false);
    setVendaConcluida(null);
    setErroConfirmacao(null);
  }

  function lidarComIrParaVendas(): void {
    setModalConfirmarAberto(false);
    setVendaConcluida(null);
    setErroConfirmacao(null);
    navigate('/vendas');
  }

  function lidarComConfirmarCancelamento(): void {
    setItensCarrinho([]);
    setClienteSelecionadoId('');
    setProdutoSelecionadoId(null);
    setErroCliente(undefined);
    setErroGeral(null);
    setModalCancelarAberto(false);
    setBanner({
      variante: 'erro',
      mensagem: 'Venda cancelada e carrinho limpo.',
    });
  }

  const clienteNomeExibicao = useMemo(() => {
    if (!clienteSelecionadoId) {
      return 'Não Identificado';
    }

    const cliente =
      clientes.find((item) => String(item.id) === clienteSelecionadoId) ?? null;
    return cliente?.nome ?? 'Não Identificado';
  }, [clienteSelecionadoId, clientes]);

  return (
    <div className="pdv-pagina">
      <header className="pdv-cabecalho">
        <div>
          <h1 className="sgcr-headline-lg">PDV</h1>
          <p className="sgcr-subtitle">
            Frente de caixa: selecione os produtos, informe o cliente e
            finalize a venda.
          </p>
        </div>

        {funcionario && (
          <span className="pdv-operador-badge">
            <i className="fa-solid fa-user-shield" aria-hidden="true" />
            <span>{funcionario.nome} • Caixa ativo</span>
          </span>
        )}
      </header>

      {banner && (
        <div
          className={`pdv-status-banner pdv-status-banner--${banner.variante}`}
          role={banner.variante === 'erro' ? 'alert' : 'status'}
        >
          <i
            className={
              banner.variante === 'erro'
                ? 'fa-solid fa-circle-exclamation'
                : 'fa-solid fa-circle-check'
            }
            aria-hidden="true"
          />
          <span>{banner.mensagem}</span>
          <button
            type="button"
            className="pdv-status-banner-fechar"
            aria-label="Dispensar aviso"
            onClick={() => setBanner(null)}
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>
      )}

      <AlertaErro
        mensagem={erroCarga}
        aoTentarNovamente={() => void carregarOpcoes()}
      />
      <AlertaErro mensagem={erroGeral} />
      <AlertaErro mensagem={erroAdicao} />

      <div className="pdv-grid">
        <div className="pdv-coluna-principal">
          <BuscaProdutosPdvSecao
            produtos={produtos}
            termoBusca={termoBusca}
            produtoSelecionadoId={produtoSelecionadoId}
            itensCarrinho={itensCarrinho}
            carregando={carregandoOpcoes}
            desabilitado={salvando}
            aoMudarTermoBusca={setTermoBusca}
            aoSelecionarProduto={(produto) => {
              setErroAdicao(null);
              setProdutoSelecionadoId(produto.id);
            }}
            aoAbrirListarTodos={() => {
              setErroAdicao(null);
              setModalListarAberto(true);
            }}
            aoAbrirAdicionarSelecionado={lidarComAbrirAdicionarSelecionado}
          />

          <TabelaCarrinhoPdv
            itens={itensCarrinho}
            desabilitado={salvando}
            aoAlterarQuantidade={lidarComAlterarQuantidade}
            aoRemoverItem={lidarComRemoverItem}
          />
        </div>

        <div className="pdv-coluna-lateral">
          <PainelResumoPdv
            clientes={clientes}
            clienteSelecionadoId={clienteSelecionadoId}
            formaPagamento={formaPagamento}
            itensCarrinho={itensCarrinho}
            carregandoOpcoes={carregandoOpcoes}
            desabilitado={salvando}
            erroCliente={erroCliente}
            aoMudarCliente={(clienteId) => {
              setClienteSelecionadoId(clienteId);
              setErroCliente(undefined);
            }}
            aoMudarFormaPagamento={(forma) => {
              setFormaPagamento(forma);
              setErroCliente(undefined);
            }}
            aoSolicitarFinalizar={lidarComFinalizarVenda}
            aoSolicitarCancelar={() => setModalCancelarAberto(true)}
          />
        </div>
      </div>

      <ListarProdutosPdvModal
        aberto={modalListarAberto}
        produtos={produtos}
        itensCarrinho={itensCarrinho}
        aoSelecionarParaAdicionar={lidarComSelecionarParaAdicionar}
        aoFechar={() => setModalListarAberto(false)}
      />

      <AdicionarProdutoPdvModal
        aberto={modalAdicionarAberto}
        produto={produtoAdicionar}
        quantidadeJaNoCarrinho={
          produtoAdicionar
            ? obterQuantidadeNoCarrinho(itensCarrinho, produtoAdicionar.id)
            : 0
        }
        aoConfirmarAdicao={lidarComConfirmarAdicao}
        aoFechar={() => {
          setModalAdicionarAberto(false);
          setProdutoAdicionar(null);
        }}
      />

      <ConfirmarVendaPdvModal
        aberto={modalConfirmarAberto}
        itensCarrinho={itensCarrinho}
        clienteNomeExibicao={clienteNomeExibicao}
        formaPagamento={formaPagamento}
        salvando={salvando}
        erro={erroConfirmacao}
        vendaConcluida={vendaConcluida}
        aoConfirmar={() => void lidarComConfirmarVenda()}
        aoIniciarNovaVenda={lidarComIniciarNovaVenda}
        aoIrParaVendas={lidarComIrParaVendas}
        aoFechar={lidarComFecharConfirmacao}
      />

      <CancelarVendaPdvModal
        aberto={modalCancelarAberto}
        totalUnidades={calcularTotalUnidadesCarrinho(itensCarrinho)}
        totalEstimado={calcularTotalEstimadoCarrinho(itensCarrinho)}
        possuiClienteSelecionado={clienteSelecionadoId.length > 0}
        aoConfirmarCancelamento={lidarComConfirmarCancelamento}
        aoFechar={() => setModalCancelarAberto(false)}
      />
    </div>
  );
}

export default PdvPage;
