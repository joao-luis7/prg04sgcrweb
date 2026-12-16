import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/venda.css';

export interface GradeKpisVendasProps {
  faturamentoHoje: number | null;
  totalVendasHoje: number | null;
  dividaTotalFiado: number | null;
  totalClientesDevedores: number | null;
  carregando: boolean;
}

/**
 * Grade dos 3 indicadores gerenciais do painel de vendas com dados reais (Prazo Pay).
 */
export function GradeKpisVendas({
  faturamentoHoje,
  totalVendasHoje,
  dividaTotalFiado,
  totalClientesDevedores,
  carregando,
}: GradeKpisVendasProps) {
  const textoFaturamento = carregando
    ? 'Carregando...'
    : faturamentoHoje === null
      ? '—'
      : formatarMoedaBRL(faturamentoHoje);

  const textoVendasHoje =
    carregando || totalVendasHoje === null ? '—' : String(totalVendasHoje);

  const textoSaldo = carregando
    ? 'Carregando...'
    : dividaTotalFiado === null
      ? '—'
      : formatarMoedaBRL(dividaTotalFiado);

  const possuiSaldoEmFiado = (dividaTotalFiado ?? 0) > 0;

  const textoDevedores =
    totalClientesDevedores === null
      ? '—'
      : `${totalClientesDevedores} cliente(s) com saldo em aberto`;

  return (
    <section
      className="venda-kpis-grid"
      aria-label="Indicadores de vendas"
      aria-busy={carregando || undefined}
    >
      <article className="sgcr-card venda-kpi-card">
        <span className="venda-kpi-titulo">Faturamento Hoje</span>
        <strong
          className={`venda-kpi-valor sgcr-texto-tabular${
            carregando ? ' venda-kpi-valor--carregando' : ''
          }`}
        >
          {textoFaturamento}
        </strong>
        <p className="venda-kpi-subtitulo">
          {totalVendasHoje === null
            ? '—'
            : `${totalVendasHoje} venda(s) registrada(s) hoje`}
        </p>
      </article>

      <article className="sgcr-card venda-kpi-card">
        <span className="venda-kpi-titulo">Vendas Hoje</span>
        <strong
          className={`venda-kpi-valor sgcr-texto-tabular${
            carregando ? ' venda-kpi-valor--carregando' : ''
          }`}
        >
          {textoVendasHoje}
        </strong>
        <p className="venda-kpi-subtitulo">Movimento do dia atual</p>
      </article>

      <article className="sgcr-card venda-kpi-card">
        <span className="venda-kpi-titulo">Saldo em Fiado</span>
        <strong
          className={`venda-kpi-valor sgcr-texto-tabular${
            possuiSaldoEmFiado ? ' venda-kpi-valor--fiado' : ''
          }${carregando ? ' venda-kpi-valor--carregando' : ''}`}
        >
          {textoSaldo}
        </strong>
        <p className="venda-kpi-subtitulo">{textoDevedores}</p>
      </article>
    </section>
  );
}
