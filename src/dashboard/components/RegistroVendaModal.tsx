import { useEffect, useId, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ehClienteNaoIdentificado,
  listarClientesAtivos,
} from '../../cliente/services/cliente-service.ts';
import type { ClienteResponseDTO } from '../../cliente/types/cliente-types.ts';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  extrairMensagemErroApi,
  formatarDataBR,
  formatarMoedaBRL,
  mapearErrosCamposApi,
} from '../../infrastructure/utils/formatadores.ts';
import { listarProdutosAtivosComCategoria } from '../../produto/services/produto-service.ts';
import type { ProdutoResponseDTO } from '../../produto/types/produto-types.ts';
import { registrarVenda } from '../../venda/services/venda-service.ts';
import {
  ROTULOS_FORMA_PAGAMENTO,
  type FormaPagamento,
  type VendaResponseDTO,
} from '../../venda/types/venda-types.ts';

export interface RegistroVendaModalProps {
  aberto: boolean;
  clienteIdInicial?: number | null;
  aoFechar: () => void;
  aoRegistrarSucesso: (venda: VendaResponseDTO) => void;
}

interface ItemCarrinhoVisual {
  produtoId: number;
  nome: string;
  precoUnidade: number;
  quantidade: number;
  estoqueDisponivel: number;
}

const FORMAS_PAGAMENTO: FormaPagamento[] = ['DINHEIRO', 'CARTAO', 'PIX', 'FIADO'];
const TRINTA_DIAS_EM_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Modal de registro rápido de venda com carga concorrente, carrinho validado por estoque (DOM-06)
 * e proteção contra FIADO sem cliente identificado (DOM-04).
 */
export function RegistroVendaModal({
  aberto,
  clienteIdInicial = null,
  aoFechar,
  aoRegistrarSucesso,
}: RegistroVendaModalProps) {
  const idBase = useId();
  const idFormulario = `${idBase}-form-venda`;

  const [clientes, setClientes] = useState<ClienteResponseDTO[]>([]);
  const [produtos, setProdutos] = useState<ProdutoResponseDTO[]>([]);
  const [carregandoOpcoes, setCarregandoOpcoes] = useState(false);
  const [erroCarga, setErroCarga] = useState<string | null>(null);
  const [tentativaCarga, setTentativaCarga] = useState(0);

  const [clienteSelecionadoId, setClienteSelecionadoId] = useState('');
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>('DINHEIRO');
  const [produtoSelecionadoId, setProdutoSelecionadoId] = useState('');
  const [quantidadeSelecionada, setQuantidadeSelecionada] = useState('1');
  const [itensCarrinho, setItensCarrinho] = useState<ItemCarrinhoVisual[]>([]);

  const [salvando, setSalvando] = useState(false);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!aberto) {
      setItensCarrinho([]);
      setErroGeral(null);
      setErroCarga(null);
      setErrosCampos({});
      setProdutoSelecionadoId('');
      setQuantidadeSelecionada('1');
      setFormaPagamento('DINHEIRO');
      setClienteSelecionadoId('');
      setSalvando(false);
      return;
    }

    let cancelado = false;

    if (typeof clienteIdInicial === 'number' && Number.isFinite(clienteIdInicial)) {
      setClienteSelecionadoId(String(clienteIdInicial));
      setFormaPagamento('FIADO');
    } else {
      setClienteSelecionadoId('');
      setFormaPagamento('DINHEIRO');
    }

    async function carregarOpcoes(): Promise<void> {
      setCarregandoOpcoes(true);
      setErroCarga(null);

      try {
        const [listaClientes, listaProdutos] = await Promise.all([
          listarClientesAtivos(),
          listarProdutosAtivosComCategoria(),
        ]);

        if (cancelado) {
          return;
        }

        const clientesIdentificados = listaClientes.filter(
          (cliente) => !ehClienteNaoIdentificado(cliente)
        );
        setClientes(clientesIdentificados);
        setProdutos(listaProdutos);
      } catch (erro: unknown) {
        if (cancelado) {
          return;
        }
        setErroCarga(
          extrairMensagemErroApi(
            erro,
            'Não foi possível carregar clientes e produtos ativos.'
          )
        );
      } finally {
        if (!cancelado) {
          setCarregandoOpcoes(false);
        }
      }
    }

    void carregarOpcoes();

    return () => {
      cancelado = true;
    };
  }, [aberto, clienteIdInicial, tentativaCarga]);

  function adicionarItemAoCarrinho(): void {
    setErroGeral(null);

    if (!produtoSelecionadoId) {
      setErrosCampos((anterior) => ({
        ...anterior,
        produto: 'Selecione um produto para adicionar ao carrinho.',
      }));
      return;
    }

    const produtoId = Number(produtoSelecionadoId);
    const produto = produtos.find((item) => item.id === produtoId);

    if (!produto) {
      setErrosCampos((anterior) => ({
        ...anterior,
        produto: 'Produto selecionado não encontrado.',
      }));
      return;
    }

    const quantidadeInteira = Number.parseInt(quantidadeSelecionada, 10);
    if (!Number.isFinite(quantidadeInteira) || quantidadeInteira < 1) {
      setErrosCampos((anterior) => ({
        ...anterior,
        produto: 'Informe uma quantidade inteira igual ou superior a 1.',
      }));
      return;
    }

    const itemExistente = itensCarrinho.find((item) => item.produtoId === produto.id);
    const novaQuantidade = (itemExistente?.quantidade ?? 0) + quantidadeInteira;

    if (novaQuantidade > produto.quantidadeEstoque) {
      setErrosCampos((anterior) => ({
        ...anterior,
        produto: `Estoque insuficiente para "${produto.nome}". Disponível: ${produto.quantidadeEstoque} unidade(s).`,
      }));
      return;
    }

    setErrosCampos((anterior) => {
      const proximo = { ...anterior };
      delete proximo.produto;
      return proximo;
    });

    if (itemExistente) {
      setItensCarrinho((anterior) =>
        anterior.map((item) =>
          item.produtoId === produto.id ? { ...item, quantidade: novaQuantidade } : item
        )
      );
    } else {
      setItensCarrinho((anterior) => [
        ...anterior,
        {
          produtoId: produto.id,
          nome: produto.nome,
          precoUnidade: produto.precoUnidade,
          quantidade: quantidadeInteira,
          estoqueDisponivel: produto.quantidadeEstoque,
        },
      ]);
    }

    setProdutoSelecionadoId('');
    setQuantidadeSelecionada('1');
  }

  function atualizarQuantidadeItem(produtoId: number, delta: number): void {
    setErroGeral(null);
    setItensCarrinho((anterior) =>
      anterior.map((item) => {
        if (item.produtoId !== produtoId) {
          return item;
        }
        const proximaQuantidade = item.quantidade + delta;
        if (proximaQuantidade < 1 || proximaQuantidade > item.estoqueDisponivel) {
          return item;
        }
        return { ...item, quantidade: proximaQuantidade };
      })
    );
  }

  function removerItem(produtoId: number): void {
    setItensCarrinho((anterior) => anterior.filter((item) => item.produtoId !== produtoId));
  }

  async function lidarComEnvio(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    if (salvando) {
      return;
    }

    setErroGeral(null);
    setErrosCampos({});

    if (itensCarrinho.length === 0) {
      setErroGeral('Adicione pelo menos um produto ao carrinho antes de confirmar a venda.');
      return;
    }

    const clienteId = clienteSelecionadoId ? Number(clienteSelecionadoId) : null;

    if (formaPagamento === 'FIADO' && clienteId === null) {
      setErrosCampos({
        clienteId: 'Vendas em Fiado exigem um cliente cadastrado identificado.',
      });
      return;
    }

    setSalvando(true);

    try {
      const vendaCriada = await registrarVenda({
        clienteId,
        formaPagamento,
        itens: itensCarrinho.map((item) => ({
          produtoId: item.produtoId,
          quantidade: item.quantidade,
        })),
      });

      aoRegistrarSucesso(vendaCriada);
      aoFechar();
    } catch (erro: unknown) {
      setErrosCampos(mapearErrosCamposApi(erro));
      setErroGeral(
        extrairMensagemErroApi(
          erro,
          'Não foi possível registrar a venda. Verifique os itens e tente novamente.'
        )
      );
    } finally {
      setSalvando(false);
    }
  }

  const totalEstimado = itensCarrinho.reduce(
    (soma, item) => soma + item.precoUnidade * item.quantidade,
    0
  );
  const dataHojeTexto = formatarDataBR(new Date());
  const dataVencimentoTexto =
    formaPagamento === 'FIADO'
      ? formatarDataBR(new Date(Date.now() + TRINTA_DIAS_EM_MS))
      : 'À vista';

  const rodapeModal = (
    <div className="dash-modal-rodape-acoes">
      <button
        type="button"
        className="dash-btn-cancelar-suave"
        onClick={aoFechar}
        disabled={salvando}
      >
        Cancelar
      </button>
      <button
        type="submit"
        form={idFormulario}
        className="dash-btn-primario-pill dash-btn-confirmar-venda"
        disabled={carregandoOpcoes || salvando || itensCarrinho.length === 0}
      >
        {salvando ? 'CONFIRMANDO...' : 'CONFIRMAR'}
      </button>
    </div>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      tamanho="lg"
      titulo="Registro de Venda"
      rodape={rodapeModal}
    >
      {erroCarga && (
        <div className="sgcr-alerta-erro" role="alert">
          <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
          <div className="dash-alerta-conteudo">
            <span>{erroCarga}</span>
            <button
              type="button"
              className="dash-btn-link-alerta"
              onClick={() => setTentativaCarga((n) => n + 1)}
            >
              Tentar novamente
            </button>
          </div>
        </div>
      )}

      {erroGeral && (
        <div className="sgcr-alerta-erro" role="alert">
          <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
          <span>{erroGeral}</span>
        </div>
      )}

      <form
        id={idFormulario}
        className="sgcr-formulario"
        onSubmit={lidarComEnvio}
        noValidate
      >
        <div className="sgcr-campo">
          <div className="dash-label-linha">
            <label htmlFor={`${idBase}-cliente`} className="sgcr-label">
              Cliente Vinculado
            </label>
            <span className="dash-label-dica">
              {formaPagamento === 'FIADO'
                ? 'Obrigatório no Fiado'
                : 'Apenas clientes cadastrados'}
            </span>
          </div>

          <select
            id={`${idBase}-cliente`}
            className={`sgcr-input dash-input-pill${
              errosCampos.clienteId ? ' sgcr-input--invalido' : ''
            }`}
            value={clienteSelecionadoId}
            onChange={(e) => {
              setClienteSelecionadoId(e.target.value);
              setErrosCampos((anterior) => {
                const proximo = { ...anterior };
                delete proximo.clienteId;
                return proximo;
              });
            }}
            disabled={carregandoOpcoes || salvando}
          >
            <option value="">
              {formaPagamento === 'FIADO'
                ? 'Selecione um cliente...'
                : 'Venda à vista sem cliente (Não Identificado)'}
            </option>
            {clientes.map((cliente) => (
              <option key={cliente.id} value={String(cliente.id)}>
                {cliente.nome}
              </option>
            ))}
          </select>
          {errosCampos.clienteId && (
            <span className="dash-erro-campo">{errosCampos.clienteId}</span>
          )}
        </div>

        <div className="sgcr-campo">
          <span className="sgcr-label">Forma de Pagamento</span>
          <div className="dash-forma-grid" role="group" aria-label="Forma de Pagamento">
            {FORMAS_PAGAMENTO.map((forma) => {
              const selecionada = formaPagamento === forma;
              return (
                <button
                  key={forma}
                  type="button"
                  className={`dash-forma-pill${selecionada ? ' dash-forma-pill--ativa' : ''}`}
                  aria-pressed={selecionada}
                  onClick={() => {
                    setFormaPagamento(forma);
                    setErrosCampos((anterior) => {
                      const proximo = { ...anterior };
                      delete proximo.clienteId;
                      return proximo;
                    });
                  }}
                  disabled={salvando}
                >
                  {ROTULOS_FORMA_PAGAMENTO[forma]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="dash-grid-dupla">
          <div className="sgcr-campo">
            <label htmlFor={`${idBase}-data`} className="sgcr-label">
              Data
            </label>
            <input
              id={`${idBase}-data`}
              type="text"
              className="sgcr-input dash-input-pill dash-input-readonly"
              value={dataHojeTexto}
              readOnly
            />
          </div>

          <div className="sgcr-campo">
            <label htmlFor={`${idBase}-vencimento`} className="sgcr-label">
              Vencimento
            </label>
            <input
              id={`${idBase}-vencimento`}
              type="text"
              className="sgcr-input dash-input-pill dash-input-readonly"
              value={dataVencimentoTexto}
              readOnly
            />
          </div>
        </div>

        <div className="sgcr-campo">
          <label htmlFor={`${idBase}-produto`} className="sgcr-label">
            Produto(s)
          </label>
          <div className="dash-adicionar-produto-row">
            <select
              id={`${idBase}-produto`}
              className={`sgcr-input dash-input-pill dash-select-produto${
                errosCampos.produto ? ' sgcr-input--invalido' : ''
              }`}
              value={produtoSelecionadoId}
              onChange={(e) => setProdutoSelecionadoId(e.target.value)}
              disabled={carregandoOpcoes || salvando}
            >
              <option value="">
                {carregandoOpcoes ? 'Carregando produtos...' : 'Selecione um produto...'}
              </option>
              {produtos.map((produto) => {
                const semEstoque = produto.quantidadeEstoque <= 0;
                return (
                  <option
                    key={produto.id}
                    value={String(produto.id)}
                    disabled={semEstoque}
                  >
                    {produto.nome} — {formatarMoedaBRL(produto.precoUnidade)} (
                    {semEstoque ? 'Sem estoque' : `Estoque: ${produto.quantidadeEstoque}`})
                  </option>
                );
              })}
            </select>

            <input
              type="number"
              aria-label="Quantidade do produto"
              className="sgcr-input dash-input-pill dash-input-qtd"
              min={1}
              step={1}
              value={quantidadeSelecionada}
              onChange={(e) => setQuantidadeSelecionada(e.target.value)}
              disabled={carregandoOpcoes || salvando}
            />

            <button
              type="button"
              className="dash-btn-adicionar-item"
              onClick={adicionarItemAoCarrinho}
              disabled={carregandoOpcoes || salvando}
            >
              <i className="fa-solid fa-plus" aria-hidden="true" />
              <span>Adicionar</span>
            </button>
          </div>
          {errosCampos.produto && (
            <span className="dash-erro-campo">{errosCampos.produto}</span>
          )}

          {itensCarrinho.length > 0 && (
            <ul className="dash-carrinho-lista" aria-label="Itens selecionados">
              {itensCarrinho.map((item) => (
                <li key={item.produtoId} className="dash-carrinho-item">
                  <div className="dash-carrinho-item-info">
                    <strong className="dash-carrinho-item-nome">{item.nome}</strong>
                    <span className="dash-carrinho-item-unit">
                      {formatarMoedaBRL(item.precoUnidade)} un.
                    </span>
                  </div>

                  <div className="dash-carrinho-item-controles">
                    <button
                      type="button"
                      className="dash-btn-qtd"
                      aria-label={`Diminuir quantidade de ${item.nome}`}
                      onClick={() => atualizarQuantidadeItem(item.produtoId, -1)}
                      disabled={salvando || item.quantidade <= 1}
                    >
                      -
                    </button>
                    <span className="dash-carrinho-qtd-valor">{item.quantidade}</span>
                    <button
                      type="button"
                      className="dash-btn-qtd"
                      aria-label={`Aumentar quantidade de ${item.nome}`}
                      onClick={() => atualizarQuantidadeItem(item.produtoId, 1)}
                      disabled={salvando || item.quantidade >= item.estoqueDisponivel}
                    >
                      +
                    </button>

                    <strong className="dash-carrinho-subtotal">
                      {formatarMoedaBRL(item.precoUnidade * item.quantidade)}
                    </strong>

                    <button
                      type="button"
                      className="dash-btn-remover-item"
                      aria-label={`Remover ${item.nome}`}
                      onClick={() => removerItem(item.produtoId)}
                      disabled={salvando}
                    >
                      <i className="fa-solid fa-trash" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="sgcr-campo">
          <label htmlFor={`${idBase}-total`} className="sgcr-label">
            Valor total estimado (R$)
          </label>
          <input
            id={`${idBase}-total`}
            type="text"
            className="sgcr-input dash-input-pill dash-input-readonly dash-texto-tabular"
            value={formatarMoedaBRL(totalEstimado)}
            readOnly
          />
          <span className="dash-label-dica">Valor final recalculado pelo servidor</span>
        </div>
      </form>
    </Modal>
  );
}
