import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  formatarDataBR,
  formatarMoedaBRL,
  formatarTelefoneBR,
} from '../../infrastructure/utils/formatadores.ts';
import { ROTULOS_FORMA_PAGAMENTO } from '../../venda/types/venda-types.ts';
import '../assets/css/pagamento.css';
import type {
  FormaPagamentoQuitacao,
  PagamentoResponseDTO,
} from '../types/pagamento-types.ts';

export interface VisualizarPagamentoModalProps {
  aberto: boolean;
  pagamento: PagamentoResponseDTO | null;
  telefoneCliente?: string | null;
  carregando: boolean;
  erro: string | null;
  podeGerenciarAdministrativo: boolean;
  aoRecarregar: () => void;
  aoFechar: () => void;
  aoSolicitarEdicao?: (pagamento: PagamentoResponseDTO) => void;
  aoSolicitarExclusao?: (pagamento: PagamentoResponseDTO) => void;
}

const CLASSES_METODO_PAGAMENTO: Record<FormaPagamentoQuitacao, string> = {
  PIX: 'pagamento-metodo-pill pagamento-metodo-pill--pix',
  CARTAO: 'pagamento-metodo-pill pagamento-metodo-pill--cartao',
  DINHEIRO: 'pagamento-metodo-pill pagamento-metodo-pill--dinheiro',
};

const FORMATADOR_HORA = new Intl.DateTimeFormat('pt-BR', {
  hour: '2-digit',
  minute: '2-digit',
});

/**
 * Retorna as classes CSS da pílula semântica para cada forma de pagamento permitida.
 */
export function obterClasseMetodoPagamento(forma: FormaPagamentoQuitacao): string {
  return CLASSES_METODO_PAGAMENTO[forma];
}

function extrairHoraBR(dataIso: string | null | undefined): string | null {
  if (!dataIso) {
    return null;
  }

  const texto = dataIso.trim();
  if (!texto) {
    return null;
  }

  const timestamp = Date.parse(texto);
  if (Number.isNaN(timestamp)) {
    return null;
  }

  return FORMATADOR_HORA.format(new Date(timestamp));
}

/**
 * Modal de visualização detalhada de comprovante de pagamento com amortização FIFO.
 */
export function VisualizarPagamentoModal({
  aberto,
  pagamento,
  telefoneCliente,
  carregando,
  erro,
  podeGerenciarAdministrativo,
  aoRecarregar,
  aoFechar,
  aoSolicitarEdicao,
  aoSolicitarExclusao,
}: VisualizarPagamentoModalProps) {
  if (!aberto) {
    return (
      <Modal
        aberto={false}
        aoFechar={aoFechar}
        tamanho="md"
        icone="fa-solid fa-receipt"
        varianteIcone="primario"
        titulo="Detalhes do pagamento"
      >
        {null}
      </Modal>
    );
  }

  const exibirAcoesAdmin =
    podeGerenciarAdministrativo &&
    pagamento !== null &&
    !carregando &&
    Boolean(aoSolicitarExclusao || aoSolicitarEdicao);

  const rodapeModal = (
    <div className="pagamento-detalhe-rodape">
      {exibirAcoesAdmin && pagamento && (
        <div className="pagamento-detalhe-rodape-acoes">
          {aoSolicitarExclusao && (
            <button
              type="button"
              className="sgcr-btn-danger-soft"
              onClick={() => aoSolicitarExclusao(pagamento)}
            >
              <i className="fa-regular fa-trash-can" aria-hidden="true" />
              <span>Excluir pagamento</span>
            </button>
          )}
          {aoSolicitarEdicao && (
            <button
              type="button"
              className="sgcr-btn-neutral"
              onClick={() => aoSolicitarEdicao(pagamento)}
            >
              <i className="fa-solid fa-pen" aria-hidden="true" />
              <span>Editar</span>
            </button>
          )}
        </div>
      )}

      <button
        type="button"
        className="sgcr-btn-secondary pagamento-detalhe-rodape-fechar"
        onClick={aoFechar}
      >
        Fechar
      </button>
    </div>
  );

  const nomeCliente =
    pagamento?.clienteNome && pagamento.clienteNome.trim().length > 0
      ? pagamento.clienteNome.trim()
      : 'Não identificado';

  const telefoneLimpo = telefoneCliente?.trim() ?? '';
  const telefoneFormatado =
    telefoneLimpo.length > 0 ? formatarTelefoneBR(telefoneLimpo) : null;

  const dataFormatada = pagamento ? formatarDataBR(pagamento.dataHora) : '—';
  const horaFormatada = pagamento ? extrairHoraBR(pagamento.dataHora) : null;
  const possuiSaldoEmAberto =
    pagamento !== null && pagamento.clienteSaldoDevedorAtual > 0;

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      tamanho="md"
      icone="fa-solid fa-receipt"
      varianteIcone="primario"
      titulo="Detalhes do pagamento"
      subtitulo={
        pagamento ? `Comprovante #${pagamento.id}` : 'Carregando comprovante...'
      }
      rodape={rodapeModal}
    >
      <AlertaErro mensagem={erro} aoTentarNovamente={aoRecarregar} />

      {carregando && pagamento === null && (
        <div className="pagamento-detalhe-carregando" aria-busy="true">
          <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
          <span>Carregando detalhes do pagamento...</span>
        </div>
      )}

      {pagamento !== null && (
        <div
          className="pagamento-detalhe-conteudo"
          aria-busy={carregando ? true : undefined}
        >
          <section
            className="pagamento-detalhe-valor-card"
            aria-label="Valor recebido"
          >
            <div className="pagamento-detalhe-valor-info">
              <span className="pagamento-detalhe-rotulo">VALOR RECEBIDO</span>
              <strong className="pagamento-detalhe-valor sgcr-texto-tabular">
                {formatarMoedaBRL(pagamento.valorTotal)}
              </strong>
            </div>

            <span className="sgcr-badge-sucesso pagamento-detalhe-confirmado">
              <i className="fa-solid fa-circle-check" aria-hidden="true" />
              <span>Confirmado</span>
            </span>
          </section>

          <div className="pagamento-detalhe-grid">
            <div className="pagamento-detalhe-bloco">
              <span className="pagamento-detalhe-rotulo">CLIENTE</span>
              <strong className="pagamento-detalhe-dado">{nomeCliente}</strong>
              {telefoneFormatado && (
                <span className="pagamento-detalhe-sub">{telefoneFormatado}</span>
              )}
            </div>

            <div className="pagamento-detalhe-bloco">
              <span className="pagamento-detalhe-rotulo">DATA E HORA</span>
              <strong className="pagamento-detalhe-dado sgcr-texto-tabular">
                {dataFormatada}
              </strong>
              {horaFormatada && (
                <span className="pagamento-detalhe-sub sgcr-texto-tabular">
                  Registrado às {horaFormatada}
                </span>
              )}
            </div>

            <div className="pagamento-detalhe-bloco">
              <span className="pagamento-detalhe-rotulo">MÉTODO DE PAGAMENTO</span>
              <div className="pagamento-detalhe-metodo">
                <span
                  className={obterClasseMetodoPagamento(pagamento.formaPagamento)}
                >
                  {ROTULOS_FORMA_PAGAMENTO[pagamento.formaPagamento].toUpperCase()}
                </span>
              </div>
            </div>

            <div className="pagamento-detalhe-bloco">
              <span className="pagamento-detalhe-rotulo">AMORTIZAÇÃO</span>
              <strong className="pagamento-detalhe-dado">Amortização FIFO</strong>
              <span className="pagamento-detalhe-sub">
                Dívida mais antiga primeiro
              </span>
            </div>
          </div>

          <section
            className="pagamento-detalhe-saldo"
            aria-label="Saldo devedor atual do cliente"
          >
            <div className="pagamento-detalhe-saldo-texto">
              <strong className="pagamento-detalhe-saldo-titulo">
                Saldo devedor atual do cliente
              </strong>
              <span className="pagamento-detalhe-sub">
                {possuiSaldoEmAberto
                  ? 'Saldo consolidado após abatimento FIFO'
                  : 'Cliente sem saldo devedor em aberto'}
              </span>
            </div>

            <strong
              className={`pagamento-detalhe-saldo-valor sgcr-texto-tabular ${
                possuiSaldoEmAberto
                  ? 'pagamento-detalhe-saldo-valor--pendente'
                  : 'pagamento-detalhe-saldo-valor--quitado'
              }`}
            >
              {formatarMoedaBRL(pagamento.clienteSaldoDevedorAtual)}
            </strong>
          </section>
        </div>
      )}
    </Modal>
  );
}
