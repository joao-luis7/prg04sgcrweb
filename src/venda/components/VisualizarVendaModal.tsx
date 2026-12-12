import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  formatarDataBR,
  formatarMoedaBRL,
  formatarTelefoneBR,
} from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/venda.css';
import { calcularDataVencimentoFiado } from '../services/venda-service.ts';
import type {
  FormaPagamento,
  StatusVenda,
  VendaResponseDTO,
} from '../types/venda-types.ts';
import {
  ROTULOS_FORMA_PAGAMENTO,
  ROTULOS_STATUS_VENDA,
} from '../types/venda-types.ts';

export interface VisualizarVendaModalProps {
  aberto: boolean;
  venda: VendaResponseDTO | null;
  telefoneCliente?: string | null;
  saldoDevedorCliente?: number | null;
  carregando: boolean;
  erro: string | null;
  podeCancelarVenda: boolean;
  aoRecarregar: () => void;
  aoFechar: () => void;
  aoSolicitarExclusao?: (venda: VendaResponseDTO) => void;
  aoSolicitarPagamento?: (venda: VendaResponseDTO) => void;
}

const CLASSES_METODO_VENDA: Record<FormaPagamento, string> = {
  PIX: 'venda-metodo-pill venda-metodo-pill--pix',
  CARTAO: 'venda-metodo-pill venda-metodo-pill--cartao',
  DINHEIRO: 'venda-metodo-pill venda-metodo-pill--dinheiro',
  FIADO: 'venda-metodo-pill venda-metodo-pill--fiado',
};

const CLASSES_STATUS_VENDA: Record<StatusVenda, string> = {
  FINALIZADA: 'venda-status-pill venda-status-pill--finalizada',
  ABERTA: 'venda-status-pill venda-status-pill--aberta',
  CANCELADA: 'venda-status-pill venda-status-pill--cancelada',
};

const FORMATADOR_HORA = new Intl.DateTimeFormat('pt-BR', {
  hour: '2-digit',
  minute: '2-digit',
});

/**
 * Retorna as classes CSS da pílula semântica para cada forma de pagamento da venda.
 */
export function obterClasseMetodoVenda(forma: FormaPagamento): string {
  return CLASSES_METODO_VENDA[forma];
}

/**
 * Retorna as classes CSS da pílula semântica para cada status de venda.
 */
export function obterClasseStatusVenda(status: StatusVenda): string {
  return CLASSES_STATUS_VENDA[status];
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
 * Modal de visualização detalhada de uma venda com itens carregados de GET /vendas/findbyid/{id}.
 */
export function VisualizarVendaModal({
  aberto,
  venda,
  telefoneCliente,
  saldoDevedorCliente,
  carregando,
  erro,
  podeCancelarVenda,
  aoRecarregar,
  aoFechar,
  aoSolicitarExclusao,
  aoSolicitarPagamento,
}: VisualizarVendaModalProps) {
  if (!aberto) {
    return (
      <Modal
        aberto={false}
        aoFechar={aoFechar}
        tamanho="lg"
        icone="fa-solid fa-bag-shopping"
        varianteIcone="primario"
        titulo="Detalhes da venda"
      >
        {null}
      </Modal>
    );
  }

  const nomeCliente =
    venda?.clienteNome && venda.clienteNome.trim().length > 0
      ? venda.clienteNome.trim()
      : 'Não Identificado';

  const telefoneLimpo = telefoneCliente?.trim() ?? '';
  const telefoneFormatado =
    telefoneLimpo.length > 0 ? formatarTelefoneBR(telefoneLimpo) : null;

  const vencimentoFiado =
    venda !== null && venda.formaPagamento === 'FIADO'
      ? calcularDataVencimentoFiado(venda.dataHora)
      : null;

  const saldoFormatado =
    saldoDevedorCliente !== null && saldoDevedorCliente !== undefined
      ? formatarMoedaBRL(saldoDevedorCliente)
      : null;

  const exibirExcluirVenda =
    podeCancelarVenda &&
    venda !== null &&
    venda.statusVenda !== 'CANCELADA' &&
    !carregando &&
    Boolean(aoSolicitarExclusao);

  const exibirRegistrarPagamento =
    venda !== null &&
    !carregando &&
    venda.formaPagamento === 'FIADO' &&
    venda.statusVenda !== 'CANCELADA' &&
    venda.clienteId !== null &&
    (saldoDevedorCliente ?? 0) > 0 &&
    Boolean(aoSolicitarPagamento);

  const rodapeModal = (
    <div className="venda-detalhe-rodape">
      {(exibirExcluirVenda || exibirRegistrarPagamento) && venda && (
        <div className="venda-detalhe-rodape-acoes">
          {exibirExcluirVenda && aoSolicitarExclusao && (
            <button
              type="button"
              className="sgcr-btn-danger-soft"
              onClick={() => aoSolicitarExclusao(venda)}
            >
              <i className="fa-regular fa-trash-can" aria-hidden="true" />
              <span>Excluir venda</span>
            </button>
          )}
          {exibirRegistrarPagamento && aoSolicitarPagamento && (
            <button
              type="button"
              className="sgcr-btn-primary"
              onClick={() => aoSolicitarPagamento(venda)}
            >
              <i className="fa-solid fa-money-bill-wave" aria-hidden="true" />
              <span>Registrar pagamento</span>
            </button>
          )}
        </div>
      )}

      <button
        type="button"
        className="sgcr-btn-secondary venda-detalhe-rodape-fechar"
        onClick={aoFechar}
      >
        Fechar
      </button>
    </div>
  );

  let classeResumo = 'venda-detalhe-resumo venda-detalhe-resumo--quitado';
  let tituloResumo = 'Quitada à vista';
  let subtituloResumo = 'Pagamento concluído no ato da venda';
  let valorResumo: string | null = null;

  if (venda?.statusVenda === 'CANCELADA') {
    classeResumo = 'venda-detalhe-resumo venda-detalhe-resumo--cancelada';
    tituloResumo = 'Venda cancelada';
    subtituloResumo = 'Itens devolvidos ao estoque e saldo estornado';
  } else if (venda?.formaPagamento === 'FIADO') {
    classeResumo = 'venda-detalhe-resumo venda-detalhe-resumo--pendente';
    tituloResumo = 'Saldo devedor atual do cliente';
    subtituloResumo = 'Amortização FIFO · prazo de 30 dias';
    valorResumo = saldoFormatado ?? 'Consulte o painel de clientes';
  }

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      tamanho="lg"
      icone="fa-solid fa-bag-shopping"
      varianteIcone="primario"
      titulo="Detalhes da venda"
      subtitulo={venda ? `Venda #${venda.id}` : 'Carregando venda...'}
      rodape={rodapeModal}
    >
      <AlertaErro mensagem={erro} aoTentarNovamente={aoRecarregar} />

      {carregando && venda === null && (
        <div className="venda-detalhe-carregando" aria-busy="true">
          <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
          <span>Carregando detalhes da venda...</span>
        </div>
      )}

      {venda !== null && (
        <div
          className="venda-detalhe-conteudo"
          aria-busy={carregando ? true : undefined}
        >
          <section
            className="venda-detalhe-cliente-card"
            aria-label="Cliente e status da venda"
          >
            <div className="venda-detalhe-cliente-info">
              <span className="venda-detalhe-rotulo">CLIENTE</span>
              <strong className="venda-detalhe-cliente-nome">{nomeCliente}</strong>
              {telefoneFormatado && (
                <span className="venda-detalhe-cliente-sub">
                  {telefoneFormatado}
                </span>
              )}
            </div>

            <div className="venda-detalhe-cliente-meta">
              <span className={obterClasseStatusVenda(venda.statusVenda)}>
                {ROTULOS_STATUS_VENDA[venda.statusVenda].toUpperCase()}
              </span>
              {vencimentoFiado && (
                <span className="venda-detalhe-cliente-vencimento">
                  Vence em {formatarDataBR(vencimentoFiado)}
                </span>
              )}
            </div>
          </section>

          <div className="venda-detalhe-atributos">
            <div className="venda-detalhe-bloco">
              <span className="venda-detalhe-rotulo">DATA</span>
              <strong className="venda-detalhe-dado sgcr-texto-tabular">
                {formatarDataBR(venda.dataHora)}
              </strong>
              {extrairHoraBR(venda.dataHora) && (
                <span className="venda-detalhe-sub sgcr-texto-tabular">
                  às {extrairHoraBR(venda.dataHora)}
                </span>
              )}
            </div>

            <div className="venda-detalhe-bloco">
              <span className="venda-detalhe-rotulo">MÉTODO</span>
              <div className="venda-detalhe-metodo">
                <span className={obterClasseMetodoVenda(venda.formaPagamento)}>
                  {ROTULOS_FORMA_PAGAMENTO[venda.formaPagamento].toUpperCase()}
                </span>
              </div>
            </div>

            <div className="venda-detalhe-bloco">
              <span className="venda-detalhe-rotulo">STATUS</span>
              <div className="venda-detalhe-metodo">
                <span className={obterClasseStatusVenda(venda.statusVenda)}>
                  {ROTULOS_STATUS_VENDA[venda.statusVenda].toUpperCase()}
                </span>
              </div>
            </div>

            <div className="venda-detalhe-bloco">
              <span className="venda-detalhe-rotulo">VALOR TOTAL</span>
              <strong className="venda-detalhe-dado venda-detalhe-valor-total sgcr-texto-tabular">
                {formatarMoedaBRL(venda.valorTotal)}
              </strong>
            </div>
          </div>

          <section
            className="venda-detalhe-itens-card"
            aria-label="Itens da venda"
          >
            <span className="venda-detalhe-rotulo">ITENS DA VENDA</span>

            {carregando && venda.itens.length === 0 && (
              <div className="venda-detalhe-itens-vazio" aria-busy="true">
                <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
                <span>Carregando itens da venda...</span>
              </div>
            )}

            {!carregando && venda.itens.length === 0 && (
              <div className="venda-detalhe-itens-vazio">
                <span>Nenhum item registrado nesta venda.</span>
              </div>
            )}

            {venda.itens.length > 0 && (
              <ul className="venda-detalhe-itens-lista">
                {venda.itens.map((item) => (
                  <li key={item.id} className="venda-detalhe-item">
                    <div className="venda-detalhe-item-info">
                      <strong className="venda-detalhe-item-nome">
                        {item.produtoNome ?? 'Produto removido'}
                      </strong>
                      <span className="venda-detalhe-item-sub sgcr-texto-tabular">
                        {item.quantidade} un × {formatarMoedaBRL(item.precoUnitario)}
                      </span>
                    </div>
                    <strong className="venda-detalhe-item-subtotal sgcr-texto-tabular">
                      {formatarMoedaBRL(item.subtotal)}
                    </strong>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section
            className={classeResumo}
            aria-label="Resumo financeiro da venda"
          >
            <div className="venda-detalhe-resumo-texto">
              <strong className="venda-detalhe-resumo-titulo">
                {tituloResumo}
              </strong>
              <span className="venda-detalhe-resumo-sub">
                {subtituloResumo}
              </span>
            </div>

            {valorResumo && (
              <strong className="venda-detalhe-resumo-valor sgcr-texto-tabular">
                {valorResumo}
              </strong>
            )}
          </section>
        </div>
      )}
    </Modal>
  );
}
