import { useEffect, useMemo, useState } from 'react';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  formatarDataBR,
  formatarMoedaBRL,
  formatarTelefoneBR,
} from '../../infrastructure/utils/formatadores.ts';
import type { PagamentoResponseDTO } from '../../pagamento/types/pagamento-types.ts';
import {
  ROTULOS_FORMA_PAGAMENTO,
  type VendaResponseDTO,
} from '../../venda/types/venda-types.ts';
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
  vendas: VendaResponseDTO[];
  carregando: boolean;
  erro: string | null;
  aoRecarregar: () => void;
  aoFechar: () => void;
  aoRegistrarPagamento?: (cliente: ClienteResponseDTO) => void;
}

type FiltroAbaHistorico = 'tudo' | 'compras' | 'pagamentos';

interface MovimentacaoHistoricoModal {
  chave: string;
  tipo: 'compra' | 'pagamento';
  dataHora: string;
  descricao: string;
  valorTotal: number;
  rotuloStatus: string;
  classeStatus: string;
}

function compararDataHoraDesc(dataA: string, dataB: string): number {
  const tempoA = Date.parse(dataA);
  const tempoB = Date.parse(dataB);
  const validoA = !Number.isNaN(tempoA);
  const validoB = !Number.isNaN(tempoB);
  if (!validoA && !validoB) return 0;
  if (!validoA) return 1;
  if (!validoB) return -1;
  return tempoB - tempoA;
}

/**
 * Modal de histórico financeiro completo do cliente (Todo Histórico).
 */
export function HistoricoClienteModal({
  aberto,
  cliente,
  pagamentos,
  vendas,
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

  const pagamentosOrdenados = useMemo(
    () => [...pagamentos].sort((a, b) => compararDataHoraDesc(a.dataHora, b.dataHora)),
    [pagamentos]
  );

  const vendasOrdenadas = useMemo(
    () => [...vendas].sort((a, b) => compararDataHoraDesc(a.dataHora, b.dataHora)),
    [vendas]
  );

  const movimentacoesOrdenadas = useMemo<MovimentacaoHistoricoModal[]>(() => {
    const itensCompras: MovimentacaoHistoricoModal[] = vendasOrdenadas.map((venda) => {
      const rotuloForma =
        ROTULOS_FORMA_PAGAMENTO[venda.formaPagamento] ?? venda.formaPagamento;
      const cancelada = venda.statusVenda === 'CANCELADA';
      const aberta = venda.statusVenda === 'ABERTA';

      return {
        chave: `compra-${venda.id}`,
        tipo: 'compra',
        dataHora: venda.dataHora,
        descricao: `Compra #${venda.id} via ${rotuloForma}`,
        valorTotal: venda.valorTotal,
        rotuloStatus: cancelada ? 'Cancelada' : aberta ? 'Aberta' : 'Finalizada',
        classeStatus: cancelada ? 'sgcr-pill-erro' : 'sgcr-pill-neutro',
      };
    });

    const itensPagamentos: MovimentacaoHistoricoModal[] = pagamentosOrdenados.map(
      (pagamento) => {
        const rotuloForma =
          ROTULOS_FORMA_PAGAMENTO[pagamento.formaPagamento] ?? pagamento.formaPagamento;

        return {
          chave: `pagamento-${pagamento.id}`,
          tipo: 'pagamento',
          dataHora: pagamento.dataHora,
          descricao: `Pagamento via ${rotuloForma}`,
          valorTotal: pagamento.valorTotal,
          rotuloStatus: 'Recebido',
          classeStatus: 'sgcr-pill-primario',
        };
      }
    );

    return [...itensCompras, ...itensPagamentos].sort((a, b) =>
      compararDataHoraDesc(a.dataHora, b.dataHora)
    );
  }, [pagamentosOrdenados, vendasOrdenadas]);

  const vendasValidas = useMemo(
    () => vendas.filter((venda) => venda.statusVenda !== 'CANCELADA'),
    [vendas]
  );

  const totalComprado = useMemo(
    () =>
      Number(
        vendasValidas
          .reduce(
            (acc, item) => acc + (Number.isFinite(item.valorTotal) ? item.valorTotal : 0),
            0
          )
          .toFixed(2)
      ),
    [vendasValidas]
  );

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

  const exibirTotaisReais = !carregando && erro === null;
  const valorTotalCompradoTexto = exibirTotaisReais
    ? formatarMoedaBRL(totalComprado)
    : '—';
  const legendaTotalComprado = carregando
    ? 'Carregando compras...'
    : erro !== null
      ? 'Indisponível no momento'
      : `${vendasValidas.length} ${
          vendasValidas.length === 1 ? 'compra registrada' : 'compras registradas'
        }`;
  const valorTotalPagoTexto = exibirTotaisReais ? formatarMoedaBRL(totalPago) : '—';
  const legendaTotalPago = carregando
    ? 'Carregando pagamentos...'
    : erro !== null
      ? 'Indisponível no momento'
      : `${pagamentosOrdenados.length} ${
          pagamentosOrdenados.length === 1
            ? 'pagamento registrado'
            : 'pagamentos registrados'
        }`;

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

    const itensFiltrados =
      filtroAba === 'compras'
        ? movimentacoesOrdenadas.filter((item) => item.tipo === 'compra')
        : filtroAba === 'pagamentos'
          ? movimentacoesOrdenadas.filter((item) => item.tipo === 'pagamento')
          : movimentacoesOrdenadas;

    if (itensFiltrados.length === 0) {
      const mensagemVazio =
        filtroAba === 'compras'
          ? 'Nenhuma compra registrada para este cliente.'
          : filtroAba === 'pagamentos'
            ? 'Nenhum pagamento registrado para este cliente.'
            : 'Nenhuma movimentação registrada para este cliente.';

      return (
        <div className="cliente-historico-bloco">
          <div className="sgcr-estado-vazio">
            <i className="fa-solid fa-receipt" aria-hidden="true" />
            <p>{mensagemVazio}</p>
          </div>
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
              {itensFiltrados.map((item) => (
                <tr key={item.chave}>
                  <td className="sgcr-texto-tabular">{formatarDataBR(item.dataHora)}</td>
                  <td className="cliente-historico-descricao">{item.descricao}</td>
                  <td className="cliente-historico-valor sgcr-texto-tabular">
                    {formatarMoedaBRL(item.valorTotal)}
                  </td>
                  <td>
                    <span className={item.classeStatus}>{item.rotuloStatus}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
          <strong className="cliente-historico-card-valor sgcr-texto-tabular">
            {valorTotalCompradoTexto}
          </strong>
          <span className="cliente-historico-card-legenda">
            {legendaTotalComprado}
          </span>
        </div>

        <div className="cliente-historico-card">
          <span className="sgcr-label-sm cliente-historico-card-rotulo">Total Pago</span>
          <strong
            className={`cliente-historico-card-valor sgcr-texto-tabular${
              exibirTotaisReais ? ' cliente-historico-card-valor--sucesso' : ''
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
          Tudo ({movimentacoesOrdenadas.length})
        </button>

        <button
          type="button"
          className={`cliente-chip${filtroAba === 'compras' ? ' cliente-chip--ativo' : ''}`}
          aria-pressed={filtroAba === 'compras'}
          onClick={() => setFiltroAba('compras')}
        >
          Compras ({vendasOrdenadas.length})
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
