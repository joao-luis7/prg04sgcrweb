import { useEffect, useMemo, useState } from 'react';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  formatarDataBR,
  formatarMoedaBRL,
  formatarTelefoneBR,
} from '../../infrastructure/utils/formatadores.ts';
import type { PagamentoResponseDTO } from '../../pagamento/types/pagamento-types.ts';
import { ROTULOS_FORMA_PAGAMENTO } from '../../venda/types/venda-types.ts';
import '../assets/css/cliente.css';
import { ehClienteNaoIdentificado } from '../services/cliente-service.ts';
import type { ClienteResponseDTO } from '../types/cliente-types.ts';

/**
 * Propriedades aceitas pelo modal de histórico financeiro completo do cliente.
 */
export interface HistoricoClienteModalProps {
  aberto: boolean;
  cliente: ClienteResponseDTO | null;
  pagamentos: PagamentoResponseDTO[];
  carregando: boolean;
  erro: string | null;
  aoRecarregar: () => void;
  aoFechar: () => void;
  aoRegistrarPagamento?: (cliente: ClienteResponseDTO) => void;
}

type FiltroAbaHistorico = 'tudo' | 'compras' | 'pagamentos';

/**
 * Modal de histórico financeiro completo do cliente (Todo Histórico).
 */
export function HistoricoClienteModal({
  aberto,
  cliente,
  pagamentos,
  carregando,
  erro,
  aoRecarregar,
  aoFechar,
  aoRegistrarPagamento,
}: HistoricoClienteModalProps) {
  const [filtroAba, setFiltroAba] = useState<FiltroAbaHistorico>('tudo');

  useEffect(() => {
    setFiltroAba('tudo');
  }, [aberto, cliente?.id]);

  const pagamentosOrdenados = useMemo(() => {
    return [...pagamentos].sort((a, b) => {
      const tempoA = Date.parse(a.dataHora);
      const tempoB = Date.parse(b.dataHora);
      const validoA = !Number.isNaN(tempoA);
      const validoB = !Number.isNaN(tempoB);
      if (!validoA && !validoB) return 0;
      if (!validoA) return 1;
      if (!validoB) return -1;
      return tempoB - tempoA;
    });
  }, [pagamentos]);

  const totalPago = useMemo(
    () =>
      Number(
        pagamentos
          .reduce(
            (acc, item) => acc + (Number.isFinite(item.valorTotal) ? item.valorTotal : 0),
            0
          )
          .toFixed(2)
      ),
    [pagamentos]
  );

  if (!aberto || !cliente) {
    return null;
  }

  const clienteNaoIdentificado = ehClienteNaoIdentificado(cliente);
  const possuiDivida = cliente.saldoDevedor > 0;
  const podeRegistrarPagamento = Boolean(
    aoRegistrarPagamento && possuiDivida && !clienteNaoIdentificado
  );

  const telefoneFormatado = formatarTelefoneBR(cliente.telefone);
  const enderecoResumido = cliente.endereco
    ? `${cliente.endereco.rua}, ${cliente.endereco.numero} — ${cliente.endereco.bairro}`
    : null;
  const subtituloModal = enderecoResumido
    ? `${telefoneFormatado} • ${enderecoResumido}`
    : telefoneFormatado;

  const classeSituacao = clienteNaoIdentificado
    ? 'sgcr-pill-neutro'
    : possuiDivida
      ? 'sgcr-pill-erro'
      : 'sgcr-pill-primario';

  const rotuloSituacao = clienteNaoIdentificado
    ? 'Balcão'
    : possuiDivida
      ? 'Com dívida'
      : 'Em dia';

  const exibirTotalPagoReal = !carregando && erro === null;
  const valorTotalPagoTexto = exibirTotalPagoReal ? formatarMoedaBRL(totalPago) : '—';
  const legendaTotalPago = carregando
    ? 'Carregando pagamentos...'
    : erro !== null
      ? 'Indisponível no momento'
      : `${pagamentosOrdenados.length} ${
          pagamentosOrdenados.length === 1
            ? 'pagamento registrado'
            : 'pagamentos registrados'
        }`;

  const notaIntegracaoCompras = (
    <p className="cliente-historico-aviso-compras">
      <i className="fa-solid fa-circle-info" aria-hidden="true" />
      <span>
        O histórico de compras detalhado será integrado quando{' '}
        <code className="sgcr-mono-sm">GET /vendas/cliente/&#123;idCliente&#125;</code>{' '}
        estiver disponível no servidor.
      </span>
    </p>
  );

  function renderizarConteudoMovimentacoes() {
    if (carregando) {
      return (
        <div className="cliente-historico-carregando" role="status">
          <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
          <span>Carregando histórico do cliente...</span>
        </div>
      );
    }

    if (erro) {
      return <AlertaErro mensagem={erro} aoTentarNovamente={aoRecarregar} />;
    }

    if (filtroAba === 'compras') {
      return (
        <div className="sgcr-alerta-info" role="status">
          <i className="fa-solid fa-circle-info" aria-hidden="true" />
          <span>
            O detalhamento de compras por cliente será exibido assim que o endpoint{' '}
            <code className="sgcr-mono-sm">GET /vendas/cliente/&#123;idCliente&#125;</code>{' '}
            estiver disponível no servidor.
          </span>
        </div>
      );
    }

    if (pagamentosOrdenados.length === 0) {
      return (
        <div className="cliente-historico-bloco">
          <div className="sgcr-estado-vazio">
            <i className="fa-solid fa-receipt" aria-hidden="true" />
            <p>Nenhum pagamento registrado para este cliente.</p>
          </div>
          {filtroAba === 'tudo' && notaIntegracaoCompras}
        </div>
      );
    }

    return (
      <div className="cliente-historico-bloco">
        <div className="cliente-historico-tabela-wrap">
          <table className="cliente-historico-tabela">
            <thead>
              <tr>
                <th scope="col">DATA</th>
                <th scope="col">DESCRIÇÃO</th>
                <th scope="col">VALOR</th>
                <th scope="col">SITUAÇÃO</th>
              </tr>
            </thead>
            <tbody>
              {pagamentosOrdenados.map((item) => {
                const rotuloForma =
                  ROTULOS_FORMA_PAGAMENTO[item.formaPagamento] ?? item.formaPagamento;
                return (
                  <tr key={item.id}>
                    <td className="sgcr-texto-tabular">{formatarDataBR(item.dataHora)}</td>
                    <td className="cliente-historico-descricao">
                      Pagamento via {rotuloForma}
                    </td>
                    <td className="cliente-historico-valor sgcr-texto-tabular">
                      {formatarMoedaBRL(item.valorTotal)}
                    </td>
                    <td>
                      <span className="sgcr-pill-primario">Recebido</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtroAba === 'tudo' && notaIntegracaoCompras}
      </div>
    );
  }

  const rodapeModal = (
    <>
      <button type="button" className="sgcr-btn-neutral" onClick={aoFechar}>
        Fechar
      </button>

      {podeRegistrarPagamento && aoRegistrarPagamento && (
        <button
          type="button"
          className="sgcr-btn-primary"
          onClick={() => aoRegistrarPagamento(cliente)}
        >
          <i className="fa-solid fa-hand-holding-dollar" aria-hidden="true" />
          <span>Registrar Pagamento</span>
        </button>
      )}
    </>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      tamanho="lg"
      titulo={`Histórico — ${cliente.nome}`}
      subtitulo={subtituloModal}
      rodape={rodapeModal}
    >
      <div className="cliente-historico-situacao">
        <span className="sgcr-linha-subtitulo">Situação do cliente</span>
        <span className={classeSituacao}>{rotuloSituacao}</span>
      </div>

      <div className="cliente-historico-resumo">
        <div className="cliente-historico-card">
          <span className="sgcr-label-sm cliente-historico-card-rotulo">
            Total Comprado
          </span>
          <strong className="cliente-historico-card-valor sgcr-texto-tabular">—</strong>
          <span className="cliente-historico-card-legenda">
            Aguardando histórico de vendas
          </span>
        </div>

        <div className="cliente-historico-card">
          <span className="sgcr-label-sm cliente-historico-card-rotulo">Total Pago</span>
          <strong
            className={`cliente-historico-card-valor sgcr-texto-tabular${
              exibirTotalPagoReal ? ' cliente-historico-card-valor--sucesso' : ''
            }`}
          >
            {valorTotalPagoTexto}
          </strong>
          <span className="cliente-historico-card-legenda">{legendaTotalPago}</span>
        </div>

        <div className="cliente-historico-card">
          <span className="sgcr-label-sm cliente-historico-card-rotulo">Saldo Atual</span>
          <strong
            className={`cliente-historico-card-valor sgcr-texto-tabular ${
              possuiDivida
                ? 'cliente-historico-card-valor--erro'
                : 'cliente-historico-card-valor--sucesso'
            }`}
          >
            {formatarMoedaBRL(cliente.saldoDevedor)}
          </strong>
          <span className="cliente-historico-card-legenda">
            {possuiDivida ? 'Saldo em aberto' : 'Nenhum valor pendente'}
          </span>
        </div>
      </div>

      <div
        className="cliente-chips-grupo"
        role="group"
        aria-label="Filtrar movimentações"
      >
        <button
          type="button"
          className={`cliente-chip${filtroAba === 'tudo' ? ' cliente-chip--ativo' : ''}`}
          aria-pressed={filtroAba === 'tudo'}
          onClick={() => setFiltroAba('tudo')}
        >
          Tudo ({pagamentosOrdenados.length})
        </button>

        <button
          type="button"
          className={`cliente-chip${filtroAba === 'compras' ? ' cliente-chip--ativo' : ''}`}
          aria-pressed={filtroAba === 'compras'}
          onClick={() => setFiltroAba('compras')}
        >
          Compras (0)
        </button>

        <button
          type="button"
          className={`cliente-chip${
            filtroAba === 'pagamentos' ? ' cliente-chip--ativo' : ''
          }`}
          aria-pressed={filtroAba === 'pagamentos'}
          onClick={() => setFiltroAba('pagamentos')}
        >
          Pagamentos ({pagamentosOrdenados.length})
        </button>
      </div>

      {renderizarConteudoMovimentacoes()}
    </Modal>
  );
}
