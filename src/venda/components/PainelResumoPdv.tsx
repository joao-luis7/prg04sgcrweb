import { useId } from 'react';
import type { ClienteResponseDTO } from '../../cliente/types/cliente-types.ts';
import {
  formatarDataBR,
  formatarMoedaBRL,
} from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/venda.css';
import { calcularDataVencimentoFiado } from '../services/venda-service.ts';
import {
  FORMAS_PAGAMENTO,
  ROTULOS_FORMA_PAGAMENTO,
  type FormaPagamento,
} from '../types/venda-types.ts';
import {
  calcularTotalEstimadoCarrinho,
  calcularTotalUnidadesCarrinho,
  type ItemCarrinhoVenda,
} from '../utils/carrinho-venda.ts';

export interface PainelResumoPdvProps {
  clientes: ClienteResponseDTO[];
  clienteSelecionadoId: string;
  formaPagamento: FormaPagamento;
  itensCarrinho: ItemCarrinhoVenda[];
  carregandoOpcoes: boolean;
  desabilitado: boolean;
  erroCliente?: string;
  aoMudarCliente: (clienteId: string) => void;
  aoMudarFormaPagamento: (forma: FormaPagamento) => void;
  aoSolicitarFinalizar: () => void;
  aoSolicitarCancelar: () => void;
}

/**
 * Coluna direita do PDV: seleção de cliente/forma de pagamento (DOM-04)
 * e card de resumo com vencimento de 30 dias no Fiado (DOM-02).
 */
export function PainelResumoPdv({
  clientes,
  clienteSelecionadoId,
  formaPagamento,
  itensCarrinho,
  carregandoOpcoes,
  desabilitado,
  erroCliente,
  aoMudarCliente,
  aoMudarFormaPagamento,
  aoSolicitarFinalizar,
  aoSolicitarCancelar,
}: PainelResumoPdvProps) {
  const idCliente = useId();
  const idFormaPagamento = useId();

  const totalUnidades = calcularTotalUnidadesCarrinho(itensCarrinho);
  const totalEstimado = calcularTotalEstimadoCarrinho(itensCarrinho);
  const vencimentoTexto =
    formaPagamento === 'FIADO'
      ? formatarDataBR(calcularDataVencimentoFiado(new Date()))
      : 'À vista';

  const podeCancelarVenda =
    itensCarrinho.length > 0 || clienteSelecionadoId.length > 0;

  return (
    <div className="pdv-resumo-coluna">
      <section
        className="sgcr-card pdv-resumo-card"
        aria-label="Detalhes da venda"
      >
        <h2 className="sgcr-headline-md">Detalhes da Venda</h2>

        <div className="sgcr-campo">
          <label htmlFor={idCliente} className="sgcr-label">
            Selecionar cliente
          </label>
          <select
            id={idCliente}
            className="sgcr-input sgcr-input-pill"
            value={clienteSelecionadoId}
            onChange={(evento) => aoMudarCliente(evento.target.value)}
            disabled={desabilitado || carregandoOpcoes}
          >
            <option value="">
              {formaPagamento === 'FIADO'
                ? 'Selecione um cliente...'
                : 'Não Identificado (apenas à vista)'}
            </option>
            {clientes.map((cliente) => (
              <option key={cliente.id} value={String(cliente.id)}>
                {cliente.nome}
              </option>
            ))}
          </select>
          {erroCliente && (
            <span className="sgcr-erro-campo">{erroCliente}</span>
          )}
        </div>

        <div className="sgcr-campo">
          <label htmlFor={idFormaPagamento} className="sgcr-label">
            Selecionar forma de pagamento
          </label>
          <select
            id={idFormaPagamento}
            className="sgcr-input sgcr-input-pill"
            value={formaPagamento}
            onChange={(evento) => {
              const valor = evento.target.value;
              if (
                FORMAS_PAGAMENTO.some((forma) => forma === valor)
              ) {
                aoMudarFormaPagamento(valor as FormaPagamento);
              }
            }}
            disabled={desabilitado}
          >
            {FORMAS_PAGAMENTO.map((forma) => (
              <option key={forma} value={forma}>
                {ROTULOS_FORMA_PAGAMENTO[forma]}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="sgcr-card pdv-resumo-card" aria-label="Resumo da venda">
        <h2 className="sgcr-headline-md">Resumo</h2>

        <dl className="pdv-confirmar-info-card">
          <div className="pdv-confirmar-info-linha">
            <dt>Itens no carrinho</dt>
            <dd className="sgcr-texto-tabular">{totalUnidades}</dd>
          </div>

          <div className="pdv-confirmar-info-linha">
            <dt>Vencimento</dt>
            <dd className="sgcr-texto-tabular">{vencimentoTexto}</dd>
          </div>

          <div className="pdv-confirmar-info-linha">
            <dt>Subtotal</dt>
            <dd className="sgcr-texto-tabular">
              {formatarMoedaBRL(totalEstimado)}
            </dd>
          </div>
        </dl>

        <span className="venda-detalhe-sub">
          Valor final recalculado pelo servidor
        </span>

        <div className="pdv-resumo-acoes">
          <button
            type="button"
            className="sgcr-btn-primary pdv-resumo-btn"
            onClick={aoSolicitarFinalizar}
            disabled={
              desabilitado || carregandoOpcoes || itensCarrinho.length === 0
            }
          >
            Finalizar venda
          </button>

          <button
            type="button"
            className="sgcr-btn-danger pdv-resumo-btn"
            onClick={aoSolicitarCancelar}
            disabled={desabilitado || !podeCancelarVenda}
          >
            Cancelar venda
          </button>
        </div>
      </section>
    </div>
  );
}
