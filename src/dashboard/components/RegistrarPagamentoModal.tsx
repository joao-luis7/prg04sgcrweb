import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  filtrarClientesDevedores,
  listarClientesAtivos,
} from '../../cliente/services/cliente-service.ts';
import type { ClienteResponseDTO } from '../../cliente/types/cliente-types.ts';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  extrairMensagemErroApi,
  formatarDataBR,
  formatarDataHoraBR,
  formatarMoedaBRL,
  mapearErrosCamposApi,
} from '../../infrastructure/utils/formatadores.ts';
import {
  listarPagamentosPorCliente,
  registrarPagamento,
} from '../../pagamento/services/pagamento-service.ts';
import type {
  FormaPagamentoQuitacao,
  PagamentoResponseDTO,
} from '../../pagamento/types/pagamento-types.ts';
import { ROTULOS_FORMA_PAGAMENTO } from '../../venda/types/venda-types.ts';

export interface RegistrarPagamentoModalProps {
  aberto: boolean;
  aoFechar: () => void;
  aoRegistrarSucesso: (pagamento: PagamentoResponseDTO) => void;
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
}: RegistrarPagamentoModalProps) {
  const idBase = useId();
  const idFormulario = `${idBase}-form-pagamento`;
  const idRequisicaoHistoricoRef = useRef(0);

  const [devedores, setDevedores] = useState<ClienteResponseDTO[]>([]);
  const [carregandoDevedores, setCarregandoDevedores] = useState(false);
  const [erroCarga, setErroCarga] = useState<string | null>(null);
  const [tentativaCarga, setTentativaCarga] = useState(0);

  const [clienteSelecionadoId, setClienteSelecionadoId] = useState<number | null>(null);
  const [listaDevedoresAberta, setListaDevedoresAberta] = useState(false);

  const [pagamentosCliente, setPagamentosCliente] = useState<PagamentoResponseDTO[]>([]);
  const [carregandoHistorico, setCarregandoHistorico] = useState(false);

  const [valorTexto, setValorTexto] = useState('');
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamentoQuitacao>('PIX');
  const [salvando, setSalvando] = useState(false);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!aberto) {
      idRequisicaoHistoricoRef.current += 1;
      setDevedores([]);
      setCarregandoDevedores(false);
      setErroCarga(null);
      setClienteSelecionadoId(null);
      setListaDevedoresAberta(false);
      setPagamentosCliente([]);
      setCarregandoHistorico(false);
      setValorTexto('');
      setFormaPagamento('PIX');
      setSalvando(false);
      setErroGeral(null);
      setErrosCampos({});
      return;
    }

    let cancelado = false;

    async function carregarDevedores(): Promise<void> {
      setCarregandoDevedores(true);
      setErroCarga(null);

      try {
        const clientes = await listarClientesAtivos();
        if (cancelado) {
          return;
        }

        const listaDevedores = filtrarClientesDevedores(clientes);
        setDevedores(listaDevedores);
        setListaDevedoresAberta(listaDevedores.length > 0);
      } catch (erro: unknown) {
        if (cancelado) {
          return;
        }
        setErroCarga(
          extrairMensagemErroApi(
            erro,
            'Não foi possível carregar os clientes com saldo devedor.'
          )
        );
      } finally {
        if (!cancelado) {
          setCarregandoDevedores(false);
        }
      }
    }

    void carregarDevedores();

    return () => {
      cancelado = true;
    };
  }, [aberto, tentativaCarga]);

  async function carregarHistoricoCliente(idCliente: number): Promise<void> {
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
  }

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

    if (!clienteSelecionado) {
      setErroGeral('Selecione um cliente devedor antes de registrar o pagamento.');
      return;
    }

    const valorNumerico = Number.parseFloat(valorTexto);
    const tetoSaldo = Number(clienteSelecionado.saldoDevedor.toFixed(2));

    if (!Number.isFinite(valorNumerico) || valorNumerico <= 0) {
      setErrosCampos({
        valorTotal: 'Informe um valor de pagamento maior que zero.',
      });
      return;
    }

    if (valorNumerico > tetoSaldo) {
      setErrosCampos({
        valorTotal: `O pagamento não pode exceder o saldo devedor de ${formatarMoedaBRL(
          tetoSaldo
        )}.`,
      });
      return;
    }

    setSalvando(true);

    try {
      const recibo = await registrarPagamento({
        clienteId: clienteSelecionado.id,
        valorTotal: Number(valorNumerico.toFixed(2)),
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
    <div className="dash-modal-rodape-acoes">
      <button
        type="button"
        className="dash-btn-escuro-pill"
        onClick={aoFechar}
        disabled={salvando}
      >
        Cancelar
      </button>
      <button
        type="submit"
        form={idFormulario}
        className="dash-btn-primario-pill"
        disabled={carregandoDevedores || salvando || !clienteSelecionado}
      >
        {salvando ? 'Registrando...' : 'Registrar Pagamento'}
      </button>
    </div>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      tamanho="lg"
      titulo="Registrar Pagamento"
      subtitulo="Selecione um cliente devedor e registre o pagamento."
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

      {!carregandoDevedores && !erroCarga && devedores.length === 0 ? (
        <div className="dash-estado-vazio">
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
          <div className="dash-seletor-devedor">
            <button
              type="button"
              className="dash-seletor-devedor-btn"
              aria-expanded={listaDevedoresAberta}
              onClick={() => setListaDevedoresAberta((aberta) => !aberta)}
              disabled={carregandoDevedores || salvando}
            >
              <span className="dash-seletor-devedor-texto">
                {carregandoDevedores
                  ? 'Carregando clientes devedores...'
                  : clienteSelecionado
                    ? `Débitos de ${clienteSelecionado.nome}`
                    : 'Cliente Vinculado'}
              </span>

              <span className="dash-seletor-devedor-direita">
                {clienteSelecionado && (
                  <span className="dash-pill-erro dash-texto-tabular">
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
              <div className="dash-lista-devedores" role="listbox" aria-label="Clientes devedores">
                {devedores.map((devedor) => {
                  const selecionado = devedor.id === clienteSelecionadoId;
                  return (
                    <button
                      key={devedor.id}
                      type="button"
                      role="option"
                      aria-selected={selecionado}
                      className={`dash-lista-devedores-item${
                        selecionado ? ' dash-lista-devedores-item--ativo' : ''
                      }`}
                      onClick={() => selecionarCliente(devedor)}
                    >
                      <span className="dash-lista-devedores-nome">{devedor.nome}</span>
                      <span className="dash-pill-erro dash-texto-tabular">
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
              <div className="dash-painel-debitos">
                <div className="dash-debito-card">
                  <div className="dash-debito-card-topo">
                    <div>
                      <strong className="dash-debito-titulo">
                        Saldo Devedor em Aberto (Amortização FIFO)
                      </strong>
                      <p className="dash-debito-subtitulo">
                        O valor pago abate automaticamente das vendas em fiado mais antigas
                        para as mais novas.
                      </p>
                    </div>
                    <span className="dash-pill-erro">Pendente</span>
                  </div>

                  <div className="dash-debito-card-rodape">
                    <strong className="dash-debito-valor dash-texto-tabular">
                      {formatarMoedaBRL(clienteSelecionado.saldoDevedor)}
                    </strong>
                    <button
                      type="button"
                      className="dash-btn-quitar-total"
                      onClick={() => {
                        setValorTexto(clienteSelecionado.saldoDevedor.toFixed(2));
                        setErrosCampos((anterior) => {
                          const proximo = { ...anterior };
                          delete proximo.valorTotal;
                          return proximo;
                        });
                      }}
                      disabled={salvando}
                    >
                      Quitar saldo total
                    </button>
                  </div>
                </div>

                {carregandoHistorico ? (
                  <p className="dash-historico-status">Carregando histórico...</p>
                ) : (
                  pagamentosCliente.map((pagamento) => (
                    <div key={pagamento.id} className="dash-historico-pagamento-card">
                      <div>
                        <strong className="dash-historico-pagamento-titulo">
                          Pagamento #{pagamento.id} •{' '}
                          {ROTULOS_FORMA_PAGAMENTO[pagamento.formaPagamento]}
                        </strong>
                        <span className="dash-historico-pagamento-data">
                          {formatarDataHoraBR(pagamento.dataHora)}
                        </span>
                      </div>

                      <div className="dash-historico-pagamento-direita">
                        <strong className="dash-texto-tabular">
                          {formatarMoedaBRL(pagamento.valorTotal)}
                        </strong>
                        <span className="dash-badge-sucesso">Pago</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="dash-pagamento-grid">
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
                    className={`sgcr-input dash-input-pill dash-texto-tabular${
                      errosCampos.valorTotal ? ' sgcr-input--invalido' : ''
                    }`}
                    placeholder="0,00"
                    value={valorTexto}
                    onChange={(e) => {
                      setValorTexto(e.target.value);
                      setErrosCampos((anterior) => {
                        const proximo = { ...anterior };
                        delete proximo.valorTotal;
                        return proximo;
                      });
                    }}
                    required
                    disabled={salvando}
                  />
                  <span className="dash-label-dica">
                    Máximo: {formatarMoedaBRL(clienteSelecionado.saldoDevedor)}
                  </span>
                  {errosCampos.valorTotal && (
                    <span className="dash-erro-campo">{errosCampos.valorTotal}</span>
                  )}
                </div>

                <div className="sgcr-campo">
                  <label htmlFor={`${idBase}-data`} className="sgcr-label">
                    Data do Pagamento
                  </label>
                  <input
                    id={`${idBase}-data`}
                    type="text"
                    className="sgcr-input dash-input-pill dash-input-readonly"
                    value={formatarDataBR(new Date())}
                    readOnly
                  />
                </div>

                <div className="sgcr-campo">
                  <label htmlFor={`${idBase}-metodo`} className="sgcr-label">
                    Método
                  </label>
                  <select
                    id={`${idBase}-metodo`}
                    className="sgcr-input dash-input-pill"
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
