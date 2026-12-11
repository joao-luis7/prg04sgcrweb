import { useEffect, useId, useState } from 'react';
import type { FormEvent } from 'react';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  extrairMensagemErroApi,
  formatarDataHoraBR,
  formatarMoedaBRL,
  limparErroCampo,
  mapearErrosCamposApi,
} from '../../infrastructure/utils/formatadores.ts';
import { ROTULOS_FORMA_PAGAMENTO } from '../../venda/types/venda-types.ts';
import '../assets/css/pagamento.css';
import {
  atualizarPagamento,
  validarValorEdicaoPagamento,
} from '../services/pagamento-service.ts';
import type {
  FormaPagamentoQuitacao,
  PagamentoResponseDTO,
} from '../types/pagamento-types.ts';

export interface EditarPagamentoModalProps {
  aberto: boolean;
  pagamento: PagamentoResponseDTO | null;
  carregandoDados?: boolean;
  aoFechar: () => void;
  aoAtualizarSucesso: (pagamentoAtualizado: PagamentoResponseDTO) => void;
}

const METODOS_QUITACAO: FormaPagamentoQuitacao[] = ['PIX', 'CARTAO', 'DINHEIRO'];

/**
 * Modal administrativo para edição de valor e forma de pagamento (PUT /pagamentos/update/{id}).
 */
export function EditarPagamentoModal({
  aberto,
  pagamento,
  carregandoDados = false,
  aoFechar,
  aoAtualizarSucesso,
}: EditarPagamentoModalProps) {
  const idBase = useId();
  const idFormulario = `${idBase}-form-editar-pagamento`;

  const [valorTexto, setValorTexto] = useState('');
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamentoQuitacao>('PIX');
  const [salvando, setSalvando] = useState(false);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!aberto || !pagamento) {
      return;
    }

    setValorTexto(pagamento.valorTotal.toFixed(2));
    setFormaPagamento(pagamento.formaPagamento);
    setErroGeral(null);
    setErrosCampos({});
  }, [aberto, pagamento]);

  if (!aberto || (!pagamento && !carregandoDados)) {
    return null;
  }

  const nomeCliente =
    pagamento?.clienteNome && pagamento.clienteNome.trim().length > 0
      ? pagamento.clienteNome.trim()
      : 'Não identificado';

  const tetoEdicao = pagamento
    ? Number(
        (
          Math.max(pagamento.clienteSaldoDevedorAtual, 0) +
          Math.max(pagamento.valorTotal, 0)
        ).toFixed(2)
      )
    : 0;

  async function lidarComEnvio(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    if (salvando || carregandoDados || !pagamento) {
      return;
    }

    setErroGeral(null);
    setErrosCampos({});

    const validacao = validarValorEdicaoPagamento(
      pagamento.valorTotal,
      pagamento.clienteSaldoDevedorAtual,
      valorTexto
    );

    if (!validacao.valido) {
      if (validacao.erroGeral) {
        setErroGeral(validacao.erroGeral);
      }
      if (validacao.erroValor) {
        setErrosCampos({ valorTotal: validacao.erroValor });
      }
      return;
    }

    setSalvando(true);

    try {
      const atualizado = await atualizarPagamento(pagamento.id, {
        valorTotal: validacao.valorNormalizado,
        formaPagamento,
      });

      aoAtualizarSucesso(atualizado);
      aoFechar();
    } catch (erro: unknown) {
      setErrosCampos(mapearErrosCamposApi(erro));
      setErroGeral(
        extrairMensagemErroApi(
          erro,
          'Não foi possível atualizar o pagamento. Verifique os dados informados.'
        )
      );
    } finally {
      setSalvando(false);
    }
  }

  const camposDesabilitados = salvando || carregandoDados || !pagamento;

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
        className="sgcr-btn-primary"
        disabled={camposDesabilitados}
      >
        {salvando ? 'Salvando...' : 'Salvar alterações'}
      </button>
    </>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      tamanho="md"
      icone="fa-solid fa-pen-to-square"
      varianteIcone="info"
      bloqueado={salvando}
      titulo="Editar pagamento"
      subtitulo={
        pagamento
          ? `Comprovante #${pagamento.id} · ${nomeCliente}`
          : 'Carregando dados atualizados do recibo...'
      }
      rodape={rodapeModal}
    >
      <AlertaErro mensagem={erroGeral} />

      {carregandoDados && !pagamento && (
        <div className="pagamento-detalhe-carregando" aria-busy="true">
          <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
          <span>Carregando os dados atualizados do recibo...</span>
        </div>
      )}

      {pagamento && (
        <>
          {carregandoDados && (
            <div className="pagamento-edicao-carregando" aria-busy="true">
              <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
              <span>Carregando os dados atualizados do recibo...</span>
            </div>
          )}

          <section
            className="pagamento-edicao-resumo"
            aria-label="Resumo somente leitura do comprovante"
          >
            <div className="pagamento-edicao-resumo-topo">
              <span className="pagamento-edicao-rotulo">
                COMPROVANTE #{pagamento.id}
              </span>
              <span className="sgcr-linha-subtitulo sgcr-texto-tabular">
                Data preservada: {formatarDataHoraBR(pagamento.dataHora)}
              </span>
            </div>

            <div className="pagamento-edicao-resumo-grid">
              <div className="pagamento-edicao-resumo-item">
                <span className="pagamento-edicao-rotulo">CLIENTE</span>
                <strong className="pagamento-edicao-valor-fixo">
                  {nomeCliente}
                </strong>
              </div>

              <div className="pagamento-edicao-resumo-item">
                <span className="pagamento-edicao-rotulo">DATA E HORA ORIGINAL</span>
                <strong className="pagamento-edicao-valor-fixo sgcr-texto-tabular">
                  {formatarDataHoraBR(pagamento.dataHora)}
                </strong>
              </div>
            </div>
          </section>

          <form
            id={idFormulario}
            className="sgcr-formulario"
            onSubmit={lidarComEnvio}
            noValidate
          >
            <div className="pagamento-edicao-campos">
              <div className="sgcr-campo">
                <label htmlFor={`${idBase}-valor`} className="sgcr-label">
                  Valor do Pagamento
                </label>
                <input
                  id={`${idBase}-valor`}
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={tetoEdicao}
                  className={`sgcr-input sgcr-input-pill sgcr-texto-tabular${
                    errosCampos.valorTotal ? ' sgcr-input--invalido' : ''
                  }`}
                  placeholder="0,00"
                  value={valorTexto}
                  onChange={(e) => {
                    setValorTexto(e.target.value);
                    setErrosCampos((anterior) =>
                      limparErroCampo(anterior, 'valorTotal')
                    );
                  }}
                  aria-invalid={Boolean(errosCampos.valorTotal)}
                  required
                  disabled={camposDesabilitados}
                />
                <span className="sgcr-linha-subtitulo sgcr-texto-tabular">
                  Máximo permitido: {formatarMoedaBRL(tetoEdicao)}
                </span>
                {errosCampos.valorTotal && (
                  <span className="sgcr-erro-campo">{errosCampos.valorTotal}</span>
                )}
              </div>

              <div className="sgcr-campo">
                <label htmlFor={`${idBase}-metodo`} className="sgcr-label">
                  Método
                </label>
                <select
                  id={`${idBase}-metodo`}
                  className={`sgcr-input sgcr-input-pill${
                    errosCampos.formaPagamento ? ' sgcr-input--invalido' : ''
                  }`}
                  value={formaPagamento}
                  onChange={(e) => {
                    setFormaPagamento(e.target.value as FormaPagamentoQuitacao);
                    setErrosCampos((anterior) =>
                      limparErroCampo(anterior, 'formaPagamento')
                    );
                  }}
                  aria-invalid={Boolean(errosCampos.formaPagamento)}
                  disabled={camposDesabilitados}
                >
                  {METODOS_QUITACAO.map((metodo) => (
                    <option key={metodo} value={metodo}>
                      {ROTULOS_FORMA_PAGAMENTO[metodo]}
                    </option>
                  ))}
                </select>
                {errosCampos.formaPagamento && (
                  <span className="sgcr-erro-campo">
                    {errosCampos.formaPagamento}
                  </span>
                )}
              </div>
            </div>

            <div className="sgcr-alerta-info">
              <i className="fa-solid fa-circle-info" aria-hidden="true" />
              <span>
                Ao salvar, o sistema reverte o abatimento anterior e recalcula o
                saldo devedor de {nomeCliente} na mesma transação. O cliente e a
                data original do recibo permanecem preservados.
              </span>
            </div>
          </form>
        </>
      )}
    </Modal>
  );
}
