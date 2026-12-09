import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import type { DashboardResumoResponseDTO } from '../types/dashboard-types.ts';

export interface GradeKpisDashboardProps {
  resumo: DashboardResumoResponseDTO;
  faturamentoUltimos30Dias: number;
}

interface CartaoKpi {
  titulo: string;
  icone: string;
  valor: string;
  subtitulo: string;
  subtituloSucesso?: boolean;
}

/**
 * Grade dos 4 indicadores principais (KPIs) do painel gerencial.
 */
export function GradeKpisDashboard({
  resumo,
  faturamentoUltimos30Dias,
}: GradeKpisDashboardProps) {
  const cartoes: CartaoKpi[] = [
    {
      titulo: 'Faturamento do dia',
      icone: 'fa-solid fa-dollar-sign',
      valor: formatarMoedaBRL(resumo.faturamentoDoDia),
      subtitulo: 'Vendas válidas de hoje',
    },
    {
      titulo: 'Vendas do dia',
      icone: 'fa-solid fa-chart-line',
      valor: String(resumo.totalVendasDoDia),
      subtitulo: 'Registradas hoje',
    },
    {
      titulo: 'Faturamento (30 dias)',
      icone: 'fa-solid fa-wallet',
      valor: formatarMoedaBRL(faturamentoUltimos30Dias),
      subtitulo: 'Pagamentos recebidos',
      subtituloSucesso: true,
    },
    {
      titulo: 'Clientes ativos',
      icone: 'fa-solid fa-users',
      valor: String(resumo.totalClientesAtivos),
      subtitulo: 'Cadastrados no crediário',
    },
  ];

  return (
    <section className="dash-kpi-grid" aria-label="Indicadores principais">
      {cartoes.map((cartao) => (
        <article key={cartao.titulo} className="sgcr-card dash-kpi-card">
          <div className="sgcr-linha-entre">
            <span className="dash-kpi-titulo">{cartao.titulo}</span>
            <i className={`${cartao.icone} dash-kpi-icone`} aria-hidden="true" />
          </div>
          <strong className="sgcr-display-sm sgcr-texto-tabular">{cartao.valor}</strong>
          <p
            className={`sgcr-linha-subtitulo${
              cartao.subtituloSucesso ? ' dash-texto-sucesso' : ''
            }`}
          >
            {cartao.subtitulo}
          </p>
        </article>
      ))}
    </section>
  );
}
