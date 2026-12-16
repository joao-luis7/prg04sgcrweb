import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ehClienteNaoIdentificado,
  listarClientesAtivos,
} from '../../cliente/services/cliente-service.ts';
import type { ClienteResponseDTO } from '../../cliente/types/cliente-types.ts';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  extrairMensagemErroApi,
  formatarDataBR,
  formatarMoedaBRL,
  limparErroCampo,
  mapearErrosCamposApi,
} from '../../infrastructure/utils/formatadores.ts';
import { listarProdutosAtivosComCategoria } from '../../produto/services/produto-service.ts';
import type { ProdutoResponseDTO } from '../../produto/types/produto-types.ts';
import '../assets/css/venda.css';
import { registrarVenda } from '../services/venda-service.ts';
import {
  FORMAS_PAGAMENTO,
  ROTULOS_FORMA_PAGAMENTO,
  type FormaPagamento,
  type VendaResponseDTO,
} from '../types/venda-types.ts';
import {
  alterarQuantidadeItemCarrinho,
  calcularTotalEstimadoCarrinho,
  removerItemDoCarrinho,
  tentarAdicionarItemAoCarrinho,
  validarConfirmacaoVenda,
  type ItemCarrinhoVenda,
} from '../utils/carrinho-venda.ts';
import { CarrinhoVendaSecao } from './CarrinhoVendaSecao.tsx';

export interface RegistroVendaModalProps {
  aberto: boolean;
  clienteIdInicial?: number | null;
  aoFechar: () => void;
  aoRegistrarSucesso: (venda: VendaResponseDTO) => void;
}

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
  const montadoRef = useRef(true);
  const possuiClienteInicial =
    typeof clienteIdInicial === 'number' && Number.isFinite(clienteIdInicial);

  const [clientes, setClientes] = useState<ClienteResponseDTO[]>([]);
  const [produtos, setProdutos] = useState<ProdutoResponseDTO[]>([]);
  const [carregandoOpcoes, setCarregandoOpcoes] = useState(true);
  const [erroCarga, setErroCarga] = useState<string | null>(null);

  const [clienteSelecionadoId, setClienteSelecionadoId] = useState(() =>
    possuiClienteInicial ? String(clienteIdInicial) : ''
  );
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>(() =>
    possuiClienteInicial ? 'FIADO' : 'DINHEIRO'
  );
  const [produtoSelecionadoId, setProdutoSelecionadoId] = useState('');
  const [quantidadeSelecionada, setQuantidadeSelecionada] = useState('1');
  const [itensCarrinho, setItensCarrinho] = useState<ItemCarrinhoVenda[]>([]);

  const [salvando, setSalvando] = useState(false);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});

  const { dataHojeTexto, dataVencimentoFiadoTexto } = useMemo(() => {
    const agora = Date.now();
    return {
      dataHojeTexto: formatarDataBR(new Date(agora)),
      dataVencimentoFiadoTexto: formatarDataBR(new Date(agora + TRINTA_DIAS_EM_MS)),
    };
  }, []);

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
    if (aberto) {
      void carregarOpcoes();
    }

    return () => {
      montadoRef.current = false;
    };
  }, [aberto, carregarOpcoes]);

  function adicionarItemAoCarrinho(): void {
    setErroGeral(null);
    const resultado = tentarAdicionarItemAoCarrinho(
      itensCarrinho,
      produtos,
      produtoSelecionadoId,
      quantidadeSelecionada
    );

    if (!resultado.sucesso) {
      setErrosCampos((anterior) => ({ ...anterior, produto: resultado.mensagemErro }));
      return;
    }

    setErrosCampos((anterior) => limparErroCampo(anterior, 'produto'));
    setItensCarrinho(resultado.itens);
    setProdutoSelecionadoId('');
    setQuantidadeSelecionada('1');
  }

  function atualizarQuantidadeItem(produtoId: number, delta: number): void {
    setErroGeral(null);
    setItensCarrinho((anterior) => alterarQuantidadeItemCarrinho(anterior, produtoId, delta));
  }

  function removerItem(produtoId: number): void {
    setItensCarrinho((anterior) => removerItemDoCarrinho(anterior, produtoId));
  }

  async function lidarComEnvio(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    if (salvando) {
      return;
    }

    setErroGeral(null);
    setErrosCampos({});

    const clienteId = clienteSelecionadoId ? Number(clienteSelecionadoId) : null;
    const errosValidacao = validarConfirmacaoVenda(itensCarrinho, formaPagamento, clienteId);

    if (errosValidacao) {
      if (errosValidacao.erroGeral) {
        setErroGeral(errosValidacao.erroGeral);
      }
      if (errosValidacao.erroCliente) {
        setErrosCampos({ clienteId: errosValidacao.erroCliente });
      }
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

  const totalEstimado = calcularTotalEstimadoCarrinho(itensCarrinho);
  const dataVencimentoTexto =
    formaPagamento === 'FIADO' ? dataVencimentoFiadoTexto : 'À vista';

  const rodapeModal = (
    <>
      <button
        type="button"
        className="sgcr-btn-neutral"
        onClick={aoFechar}
        disabled={salvando}
      >
        Cancelar
      </button>
      <button
        type="submit"
        form={idFormulario}
        className="sgcr-btn-primary venda-btn-confirmar"
        disabled={carregandoOpcoes || salvando || itensCarrinho.length === 0}
      >
        {salvando ? 'CONFIRMANDO...' : 'CONFIRMAR'}
      </button>
    </>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      bloqueado={salvando}
      tamanho="lg"
      titulo="Registro de Venda"
      rodape={rodapeModal}
    >
      <AlertaErro
        mensagem={erroCarga}
        aoTentarNovamente={() => void carregarOpcoes()}
      />
      <AlertaErro mensagem={erroGeral} />

      <form
        id={idFormulario}
        className="sgcr-formulario"
        onSubmit={lidarComEnvio}
        noValidate
      >
        <div className="sgcr-campo">
          <div className="sgcr-linha-entre">
            <label htmlFor={`${idBase}-cliente`} className="sgcr-label">
              Cliente Vinculado
            </label>
            <span className="sgcr-linha-subtitulo">
              {formaPagamento === 'FIADO'
                ? 'Obrigatório no Fiado'
                : 'Apenas clientes cadastrados'}
            </span>
          </div>

          <select
            id={`${idBase}-cliente`}
            className={`sgcr-input sgcr-input-pill${
              errosCampos.clienteId ? ' sgcr-input--invalido' : ''
            }`}
            value={clienteSelecionadoId}
            onChange={(e) => {
              setClienteSelecionadoId(e.target.value);
              setErrosCampos((anterior) => limparErroCampo(anterior, 'clienteId'));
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
            <span className="sgcr-erro-campo">{errosCampos.clienteId}</span>
          )}
        </div>

        <div className="sgcr-campo">
          <span className="sgcr-label">Forma de Pagamento</span>
          <div className="venda-forma-grid" role="group" aria-label="Forma de Pagamento">
            {FORMAS_PAGAMENTO.map((forma) => {
              const selecionada = formaPagamento === forma;
              return (
                <button
                  key={forma}
                  type="button"
                  className={`venda-forma-pill${selecionada ? ' venda-forma-pill--ativa' : ''}`}
                  aria-pressed={selecionada}
                  onClick={() => {
                    setFormaPagamento(forma);
                    setErrosCampos((anterior) => limparErroCampo(anterior, 'clienteId'));
                  }}
                  disabled={salvando}
                >
                  {ROTULOS_FORMA_PAGAMENTO[forma]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="sgcr-grid-dupla">
          <div className="sgcr-campo">
            <label htmlFor={`${idBase}-data`} className="sgcr-label">
              Data
            </label>
            <input
              id={`${idBase}-data`}
              type="text"
              className="sgcr-input sgcr-input-pill sgcr-input-readonly"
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
              className="sgcr-input sgcr-input-pill sgcr-input-readonly"
              value={dataVencimentoTexto}
              readOnly
            />
          </div>
        </div>

        <CarrinhoVendaSecao
          idCampoProduto={`${idBase}-produto`}
          produtos={produtos}
          produtoSelecionadoId={produtoSelecionadoId}
          quantidadeSelecionada={quantidadeSelecionada}
          itensCarrinho={itensCarrinho}
          erroProduto={errosCampos.produto}
          desabilitado={salvando}
          carregandoProdutos={carregandoOpcoes}
          aoMudarProduto={(produtoId) => {
            setProdutoSelecionadoId(produtoId);
            setErrosCampos((anterior) => limparErroCampo(anterior, 'produto'));
          }}
          aoMudarQuantidade={setQuantidadeSelecionada}
          aoAdicionarItem={adicionarItemAoCarrinho}
          aoAlterarQuantidadeItem={atualizarQuantidadeItem}
          aoRemoverItem={removerItem}
        />

        <div className="sgcr-campo">
          <label htmlFor={`${idBase}-total`} className="sgcr-label">
            Valor total estimado (R$)
          </label>
          <input
            id={`${idBase}-total`}
            type="text"
            className="sgcr-input sgcr-input-pill sgcr-input-readonly sgcr-texto-tabular"
            value={formatarMoedaBRL(totalEstimado)}
            readOnly
          />
          <span className="sgcr-linha-subtitulo">Valor final recalculado pelo servidor</span>
        </div>
      </form>
    </Modal>
  );
}
