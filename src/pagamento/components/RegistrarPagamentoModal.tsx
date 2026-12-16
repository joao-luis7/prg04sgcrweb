import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  filtrarClientesDevedores,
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
import { ROTULOS_FORMA_PAGAMENTO } from '../../venda/types/venda-types.ts';
import '../assets/css/pagamento.css';
import {
  listarPagamentosPorCliente,
  registrarPagamento,
  validarValorPagamento,
} from '../services/pagamento-service.ts';
import type {
  FormaPagamentoQuitacao,
  PagamentoResponseDTO,
} from '../types/pagamento-types.ts';
import { ResumoDebitoCliente } from './ResumoDebitoCliente.tsx';

export interface RegistrarPagamentoModalProps {
  aberto: boolean;
  aoFechar: () => void;
  aoRegistrarSucesso: (pagamento: PagamentoResponseDTO) => void;
  clienteIdInicial?: number | null;
}

const METODOS_QUITACAO: FormaPagamentoQuitacao[] = ['PIX', 'CARTAO', 'DINHEIRO'];

/**
 * Modal de recebimento de pagamento com seletor de clientes devedores,
 * histórico real do cliente e amortização FIFO (DOM-01).
 */
export function RegistrarPagamentoModal({
  aberto,
  aoFechar,
  aoRegistrarSucesso,
  clienteIdInicial = null,
}: RegistrarPagamentoModalProps) {
  const idBase = useId();
  const idFormulario = `${idBase}-form-pagamento`;
  const idRequisicaoDevedoresRef = useRef(0);
  const idRequisicaoHistoricoRef = useRef(0);

  const [devedores, setDevedores] = useState<ClienteResponseDTO[]>([]);
  const [carregandoDevedores, setCarregandoDevedores] = useState(true);
  const [erroCarga, setErroCarga] = useState<string | null>(null);

  const [clienteSelecionadoId, setClienteSelecionadoId] = useState<number | null>(null);
  const [listaDevedoresAberta, setListaDevedoresAberta] = useState(false);

  const [pagamentosCliente, setPagamentosCliente] = useState<PagamentoResponseDTO[]>([]);
  const [carregandoHistorico, setCarregandoHistorico] = useState(false);

  const [valorTexto, setValorTexto] = useState('');
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamentoQuitacao>('PIX');
  const [salvando, setSalvando] = useState(false);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});

  const dataHojeTexto = useMemo(() => formatarDataBR(new Date()), []);

  const carregarHistoricoCliente = useCallback(async (idCliente: number): Promise<void> => {
    const idRequisicao = ++idRequisicaoHistoricoRef.current;
    setCarregandoHistorico(true);
    setPagamentosCliente([]);

    try {
      const historico = await listarPagamentosPorCliente(idCliente);
      if (idRequisicao !== idRequisicaoHistoricoRef.current) {
        return;
      }

      const ordenado = [...historico].sort(
        (a, b) => Date.parse(b.dataHora) - Date.parse(a.dataHora)
      );
      setPagamentosCliente(ordenado.slice(0, 3));
    } catch {
      if (idRequisicao === idRequisicaoHistoricoRef.current) {
        setPagamentosCliente([]);
      }
    } finally {
      if (idRequisicao === idRequisicaoHistoricoRef.current) {
        setCarregandoHistorico(false);
      }
    }
  }, []);

  const carregarDevedores = useCallback(async (): Promise<void> => {
    const idRequisicao = ++idRequisicaoDevedoresRef.current;
    idRequisicaoHistoricoRef.current += 1;

    setCarregandoDevedores(true);
    setErroCarga(null);
    setClienteSelecionadoId(null);
    setDevedores([]);
    setPagamentosCliente([]);
    setCarregandoHistorico(false);
    setListaDevedoresAberta(false);
    setValorTexto('');
    setFormaPagamento('PIX');
    setErroGeral(null);
    setErrosCampos({});

    try {
      const clientes = await listarClientesAtivos();
      if (idRequisicao !== idRequisicaoDevedoresRef.current) {
        return;
      }

      const listaDevedores = filtrarClientesDevedores(clientes);
      setDevedores(listaDevedores);

      const clienteInicial =
        clienteIdInicial != null
          ? listaDevedores.find((c) => c.id === clienteIdInicial) ?? null
          : null;

      if (clienteInicial) {
        setClienteSelecionadoId(clienteInicial.id);
        setListaDevedoresAberta(false);
        void carregarHistoricoCliente(clienteInicial.id);
      } else {
        setListaDevedoresAberta(listaDevedores.length > 0);
      }
    } catch (erro: unknown) {
      if (idRequisicao !== idRequisicaoDevedoresRef.current) {
        return;
      }
      setErroCarga(
        extrairMensagemErroApi(
          erro,
          'Não foi possível carregar os clientes com saldo devedor.'
        )
      );
    } finally {
      if (idRequisicao === idRequisicaoDevedoresRef.current) {
        setCarregandoDevedores(false);
      }
    }
  }, [clienteIdInicial, carregarHistoricoCliente]);

  useEffect(() => {
    if (aberto) {
      void carregarDevedores();
    }

    return () => {
      idRequisicaoDevedoresRef.current += 1;
      idRequisicaoHistoricoRef.current += 1;
    };
  }, [aberto, carregarDevedores]);

  function selecionarCliente(cliente: ClienteResponseDTO): void {
    setClienteSelecionadoId(cliente.id);
    setListaDevedoresAberta(false);
    setValorTexto('');
    setErroGeral(null);
    setErrosCampos({});
    void carregarHistoricoCliente(cliente.id);
  }

  const clienteSelecionado =
    devedores.find((cliente) => cliente.id === clienteSelecionadoId) ?? null;

  async function lidarComEnvio(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    if (salvando) {
      return;
    }

    setErroGeral(null);
    setErrosCampos({});

    const validacao = validarValorPagamento(clienteSelecionado, valorTexto);
    if (!validacao.valido) {
      if (validacao.erroGeral) {
        setErroGeral(validacao.erroGeral);
      }
      if (validacao.erroValor) {
        setErrosCampos({ valorTotal: validacao.erroValor });
      }
      return;
    }

    if (!clienteSelecionado) {
      return;
    }

    setSalvando(true);

    try {
      const recibo = await registrarPagamento({
        clienteId: clienteSelecionado.id,
        valorTotal: validacao.valorNormalizado,
        formaPagamento,
      });

      aoRegistrarSucesso(recibo);
      aoFechar();
    } catch (erro: unknown) {
      setErrosCampos(mapearErrosCamposApi(erro));
      setErroGeral(
        extrairMensagemErroApi(
          erro,
          'Não foi possível registrar o pagamento. Verifique os dados informados.'
        )
      );
    } finally {
      setSalvando(false);
    }
  }

  const rodapeModal = (
    <>
      <button
        type="button"
        className="sgcr-btn-secondary"
        onClick={aoFechar}
        disabled={salvando}
      >
        Cancelar
      </button>
      <button
        type="submit"
        form={idFormulario}
        className="sgcr-btn-primary"
        disabled={carregandoDevedores || salvando || !clienteSelecionado}
      >
        {salvando ? 'Registrando...' : 'Registrar Pagamento'}
      </button>
    </>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      bloqueado={salvando}
      tamanho="lg"
      titulo="Registrar Pagamento"
      subtitulo="Selecione um cliente devedor e registre o pagamento."
      rodape={rodapeModal}
    >
      <AlertaErro
        mensagem={erroCarga}
        aoTentarNovamente={() => void carregarDevedores()}
      />
      <AlertaErro mensagem={erroGeral} />

      {!carregandoDevedores && !erroCarga && devedores.length === 0 ? (
        <div className="sgcr-estado-vazio">
          <i className="fa-solid fa-circle-check" aria-hidden="true" />
          <p>Nenhum cliente possui saldo devedor em aberto no momento.</p>
        </div>
      ) : (
        <form
          id={idFormulario}
          className="sgcr-formulario"
          onSubmit={lidarComEnvio}
          noValidate
        >
          <div className="pagamento-seletor-devedor">
            <button
              type="button"
              className="pagamento-seletor-devedor-btn"
              aria-expanded={listaDevedoresAberta}
              onClick={() => setListaDevedoresAberta((aberta) => !aberta)}
              disabled={carregandoDevedores || salvando}
            >
              <span className="sgcr-flex-min0">
                {carregandoDevedores
                  ? 'Carregando clientes devedores...'
                  : clienteSelecionado
                    ? `Débitos de ${clienteSelecionado.nome}`
                    : 'Cliente Vinculado'}
              </span>

              <span className="sgcr-linha-acoes">
                {clienteSelecionado && (
                  <span className="sgcr-pill-erro sgcr-texto-tabular">
                    {formatarMoedaBRL(clienteSelecionado.saldoDevedor)}
                  </span>
                )}
                <i
                  className={`fa-solid ${
                    listaDevedoresAberta ? 'fa-chevron-up' : 'fa-chevron-down'
                  }`}
                  aria-hidden="true"
                />
              </span>
            </button>

            {listaDevedoresAberta && devedores.length > 0 && (
              <div
                className="sgcr-dropdown-lista"
                role="listbox"
                aria-label="Clientes devedores"
              >
                {devedores.map((devedor) => {
                  const selecionado = devedor.id === clienteSelecionadoId;
                  return (
                    <button
                      key={devedor.id}
                      type="button"
                      role="option"
                      aria-selected={selecionado}
                      className={`sgcr-dropdown-item${
                        selecionado ? ' sgcr-dropdown-item--ativo' : ''
                      }`}
                      onClick={() => selecionarCliente(devedor)}
                    >
                      <span className="sgcr-linha-titulo">{devedor.nome}</span>
                      <span className="sgcr-pill-erro sgcr-texto-tabular">
                        {formatarMoedaBRL(devedor.saldoDevedor)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {clienteSelecionado && (
            <>
              <ResumoDebitoCliente
                saldoDevedor={clienteSelecionado.saldoDevedor}
                pagamentosRecentes={pagamentosCliente}
                carregandoHistorico={carregandoHistorico}
                desabilitado={salvando}
                aoQuitarSaldoTotal={() => {
                  setValorTexto(clienteSelecionado.saldoDevedor.toFixed(2));
                  setErrosCampos((anterior) => limparErroCampo(anterior, 'valorTotal'));
                }}
              />

              <div className="pagamento-campos-grid">
                <div className="sgcr-campo">
                  <label htmlFor={`${idBase}-valor`} className="sgcr-label">
                    Valor do Pagamento
                  </label>
                  <input
                    id={`${idBase}-valor`}
                    type="number"
                    step="0.01"
                    min="0.01"
                    max={clienteSelecionado.saldoDevedor}
                    className={`sgcr-input sgcr-input-pill sgcr-texto-tabular${
                      errosCampos.valorTotal ? ' sgcr-input--invalido' : ''
                    }`}
                    placeholder="0,00"
                    value={valorTexto}
                    onChange={(e) => {
                      setValorTexto(e.target.value);
                      setErrosCampos((anterior) => limparErroCampo(anterior, 'valorTotal'));
                    }}
                    required
                    disabled={salvando}
                  />
                  <span className="sgcr-linha-subtitulo">
                    Máximo: {formatarMoedaBRL(clienteSelecionado.saldoDevedor)}
                  </span>
                  {errosCampos.valorTotal && (
                    <span className="sgcr-erro-campo">{errosCampos.valorTotal}</span>
                  )}
                </div>

                <div className="sgcr-campo">
                  <label htmlFor={`${idBase}-data`} className="sgcr-label">
                    Data do Pagamento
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
                  <label htmlFor={`${idBase}-metodo`} className="sgcr-label">
                    Método
                  </label>
                  <select
                    id={`${idBase}-metodo`}
                    className="sgcr-input sgcr-input-pill"
                    value={formaPagamento}
                    onChange={(e) =>
                      setFormaPagamento(e.target.value as FormaPagamentoQuitacao)
                    }
                    disabled={salvando}
                  >
                    {METODOS_QUITACAO.map((metodo) => (
                      <option key={metodo} value={metodo}>
                        {ROTULOS_FORMA_PAGAMENTO[metodo]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}
        </form>
      )}
    </Modal>
  );
}
