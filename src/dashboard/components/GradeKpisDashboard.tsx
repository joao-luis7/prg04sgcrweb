import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import type { DashboardResumoResponseDTO } from '../types/dashboard-types.ts';

export interface GradeKpisDashboardProps {
  resumo: DashboardResumoResponseDTO;
  faturamentoUltimos30Dias: number;
}

type VarianteCartaoKpi = 'primario' | 'teal' | 'aviso' | 'neutro';

interface CartaoKpi {
  titulo: string;
  icone: string;
  valor: string;
  subtitulo: string;
  badge: string;
  variante: VarianteCartaoKpi;
  destaqueValorPrimario?: boolean;
}

/**
 * Grade dos 4 indicadores principais (KPIs) do painel gerencial no padrão Prazo Pay.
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
      badge: 'Hoje',
      variante: 'primario',
      destaqueValorPrimario: true,
    },
    {
      titulo: 'Vendas do dia',
      icone: 'fa-solid fa-chart-line',
      valor: String(resumo.totalVendasDoDia),
      subtitulo: 'Registradas hoje',
      badge: 'Caixa',
      variante: 'teal',
    },
    {
      titulo: 'Faturamento (30 dias)',
      icone: 'fa-solid fa-wallet',
      valor: formatarMoedaBRL(faturamentoUltimos30Dias),
      subtitulo: 'Pagamentos recebidos',
      badge: '30 dias',
      variante: 'aviso',
    },
    {
      titulo: 'Clientes ativos',
      icone: 'fa-solid fa-users',
      valor: String(resumo.totalClientesAtivos),
      subtitulo: 'Cadastrados no crediário',
      badge: 'Base ativa',
      variante: 'neutro',
    },
  ];

  return (
    <section className="dash-kpi-grid" aria-label="Indicadores principais">
      {cartoes.map((cartao) => (
        <article
          key={cartao.titulo}
          className={`sgcr-card dash-kpi-card dash-kpi-card--${cartao.variante}`}
        >
          <header className="sgcr-linha-entre">
            <h2 className="dash-kpi-titulo">{cartao.titulo}</h2>
            <span
              className={`dash-kpi-icone-circulo dash-kpi-icone-circulo--${cartao.variante}`}
            >
              <i className={`${cartao.icone} dash-kpi-icone`} aria-hidden="true" />
            </span>
          </header>

          <div className="dash-kpi-corpo">
            <strong
              className={`sgcr-display-sm sgcr-texto-tabular dash-kpi-valor${
                cartao.destaqueValorPrimario ? ' dash-kpi-valor--primario' : ''
              }`}
            >
              {cartao.valor}
            </strong>

            <div className="dash-kpi-rodape">
              <p className="sgcr-linha-subtitulo dash-kpi-subtitulo">
                {cartao.subtitulo}
              </p>
              <span className={`dash-kpi-badge dash-kpi-badge--${cartao.variante}`}>
                {cartao.badge}
              </span>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
