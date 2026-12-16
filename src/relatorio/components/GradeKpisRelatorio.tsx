import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import type { RelatorioResumoResponseDTO } from '../types/relatorio-types.ts';

export interface GradeKpisRelatorioProps {
  resumo: RelatorioResumoResponseDTO | null;
  carregando: boolean;
}

export function GradeKpisRelatorio({
  resumo,
  carregando,
}: GradeKpisRelatorioProps) {
  const exibirPlaceholder = carregando && !resumo;

  return (
    <section className="relatorio-kpi-grid" aria-label="Indicadores consolidados do período">
      <article className="relatorio-kpi-card relatorio-kpi-card--destaque">
        <div className="relatorio-kpi-topo">
          <span className="relatorio-kpi-titulo">Total Vendido</span>
          <i className="fa-solid fa-sack-dollar relatorio-kpi-icone relatorio-kpi-icone--destaque" aria-hidden="true" />
        </div>
        <p className="relatorio-kpi-valor sgcr-texto-tabular">
          {exibirPlaceholder ? '—' : formatarMoedaBRL(resumo?.totalVendido ?? 0)}
        </p>
        <p className="relatorio-kpi-subtitulo">Vendas válidas no período</p>
      </article>

      <article className="relatorio-kpi-card">
        <div className="relatorio-kpi-topo">
          <span className="relatorio-kpi-titulo">Qtd. de Vendas</span>
          <i className="fa-solid fa-receipt relatorio-kpi-icone" aria-hidden="true" />
        </div>
        <p className="relatorio-kpi-valor sgcr-texto-tabular">
          {exibirPlaceholder ? '—' : (resumo?.quantidadeVendas ?? 0)}
        </p>
        <p className="relatorio-kpi-subtitulo">Exclui vendas canceladas</p>
      </article>

      <article className="relatorio-kpi-card">
        <div className="relatorio-kpi-topo">
          <span className="relatorio-kpi-titulo">Ticket Médio</span>
          <i className="fa-solid fa-chart-line relatorio-kpi-icone" aria-hidden="true" />
        </div>
        <p className="relatorio-kpi-valor sgcr-texto-tabular">
          {exibirPlaceholder ? '—' : formatarMoedaBRL(resumo?.ticketMedio ?? 0)}
        </p>
        <p className="relatorio-kpi-subtitulo">Valor médio por venda</p>
      </article>

      <article className="relatorio-kpi-card">
        <div className="relatorio-kpi-topo">
          <span className="relatorio-kpi-titulo">Recebido (Fiado)</span>
          <i className="fa-solid fa-hand-holding-dollar relatorio-kpi-icone" aria-hidden="true" />
        </div>
        <p className="relatorio-kpi-valor sgcr-texto-tabular">
          {exibirPlaceholder ? '—' : formatarMoedaBRL(resumo?.totalRecebidoFiado ?? 0)}
        </p>
        <p className="relatorio-kpi-subtitulo">Pagamentos registrados no período</p>
      </article>

      <article className="relatorio-kpi-card">
        <div className="relatorio-kpi-topo">
          <span className="relatorio-kpi-titulo">Lucro Estimado</span>
          <i className="fa-solid fa-coins relatorio-kpi-icone relatorio-kpi-icone--destaque" aria-hidden="true" />
        </div>
        <p className="relatorio-kpi-valor sgcr-texto-tabular">
          {exibirPlaceholder ? '—' : formatarMoedaBRL(resumo?.lucroEstimado ?? 0)}
        </p>
        <p className="relatorio-kpi-subtitulo">Margem bruta sobre custo dos itens</p>
      </article>
    </section>
  );
}
