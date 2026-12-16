export interface GradeKpisLembretesProps {
  totalEnviados: number;
  totalPendentes: number;
  totalInadimplentes: number;
  totalElegiveis: number;
  carregando: boolean;
}

export function GradeKpisLembretes({
  totalEnviados,
  totalPendentes,
  totalInadimplentes,
  totalElegiveis,
  carregando,
}: GradeKpisLembretesProps) {
  return (
    <section className="lembrete-kpi-grid" aria-label="Indicadores de lembretes">
      <article className="lembrete-kpi-card">
        <div className="lembrete-kpi-topo">
          <span className="lembrete-kpi-titulo">Lembretes Enviados</span>
          <i className="fa-regular fa-comment-dots lembrete-kpi-icone" aria-hidden="true" />
        </div>
        <p className="lembrete-kpi-valor sgcr-texto-tabular">
          {carregando ? '—' : totalEnviados}
        </p>
        <p className="lembrete-kpi-subtitulo">Cobranças disparadas na página atual</p>
      </article>

      <article className="lembrete-kpi-card">
        <div className="lembrete-kpi-topo">
          <span className="lembrete-kpi-titulo">Pendentes de Envio</span>
          <i className="fa-regular fa-calendar lembrete-kpi-icone" aria-hidden="true" />
        </div>
        <p className="lembrete-kpi-valor sgcr-texto-tabular">
          {carregando ? '—' : totalPendentes}
        </p>
        <p className="lembrete-kpi-subtitulo">Aguardando disparo ao cliente</p>
      </article>

      <article className="lembrete-kpi-card lembrete-kpi-card--urgente">
        <div className="lembrete-kpi-topo">
          <span className="lembrete-kpi-titulo">Cobranças Urgentes</span>
          <i className="fa-regular fa-bell lembrete-kpi-icone lembrete-kpi-icone--urgente" aria-hidden="true" />
        </div>
        <p className="lembrete-kpi-valor lembrete-kpi-valor--urgente sgcr-texto-tabular">
          {carregando ? '—' : totalInadimplentes}
        </p>
        <p className="lembrete-kpi-subtitulo">
          Inadimplentes (&gt; 30 dias) de {carregando ? '—' : totalElegiveis} elegível(is)
        </p>
      </article>
    </section>
  );
}
