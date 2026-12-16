import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import type { RelatorioResumoResponseDTO } from '../types/relatorio-types.ts';

export interface GradeKpisRelatorioProps {
  resumo: RelatorioResumoResponseDTO | null;
  vendasAVista: number;
  totalVencido: number;
  quantidadeInadimplentes: number;
  carregando: boolean;
}

export function GradeKpisRelatorio({
  resumo,
  vendasAVista,
  totalVencido,
  quantidadeInadimplentes,
  carregando,
}: GradeKpisRelatorioProps) {
  const exibirPlaceholder = carregando && !resumo;
  const recebidoFiado = resumo?.totalRecebidoFiado ?? 0;
  const entradasReais = vendasAVista + recebidoFiado;
  const quantidadeVendas = resumo?.quantidadeVendas ?? 0;

  return (
    <section className="relatorio-bloco" aria-label="Resumo do período">
      <h2 className="relatorio-bloco-titulo">Resumo do período</h2>

      <div className="relatorio-kpi-grid">
        <article className="relatorio-kpi-card">
          <div className="relatorio-kpi-topo">
            <span className="relatorio-kpi-titulo">Faturamento Bruto</span>
            <i className="fa-solid fa-receipt relatorio-kpi-icone" aria-hidden="true" />
          </div>
          <p className="relatorio-kpi-valor sgcr-texto-tabular">
            {exibirPlaceholder ? '—' : formatarMoedaBRL(resumo?.totalVendido ?? 0)}
          </p>
          <p className="relatorio-kpi-subtitulo">
            {exibirPlaceholder
              ? 'Carregando...'
              : `${quantidadeVendas} ${quantidadeVendas === 1 ? 'venda' : 'vendas'} · Ticket médio ${formatarMoedaBRL(resumo?.ticketMedio ?? 0)}`}
          </p>
        </article>

        <article className="relatorio-kpi-card relatorio-kpi-card--positivo">
          <div className="relatorio-kpi-topo">
            <span className="relatorio-kpi-titulo relatorio-kpi-titulo--positivo">
              Entradas Reais em Caixa
            </span>
            <i
              className="fa-solid fa-money-bill-wave relatorio-kpi-icone relatorio-kpi-icone--positivo"
              aria-hidden="true"
            />
          </div>
          <p className="relatorio-kpi-valor relatorio-kpi-valor--positivo sgcr-texto-tabular">
            {exibirPlaceholder ? '—' : formatarMoedaBRL(entradasReais)}
          </p>
          <p className="relatorio-kpi-subtitulo">
            {exibirPlaceholder
              ? 'Carregando...'
              : `À vista ${formatarMoedaBRL(vendasAVista)} · Fiado ${formatarMoedaBRL(recebidoFiado)}`}
          </p>
        </article>

        <article className="relatorio-kpi-card">
          <div className="relatorio-kpi-topo">
            <span className="relatorio-kpi-titulo">Lucro Estimado</span>
            <i className="fa-solid fa-coins relatorio-kpi-icone" aria-hidden="true" />
          </div>
          <p className="relatorio-kpi-valor sgcr-texto-tabular">
            {exibirPlaceholder ? '—' : formatarMoedaBRL(resumo?.lucroEstimado ?? 0)}
          </p>
          <p className="relatorio-kpi-subtitulo">Margem bruta sobre custo dos itens</p>
        </article>

        <article className="relatorio-kpi-card relatorio-kpi-card--alerta">
          <div className="relatorio-kpi-topo">
            <span className="relatorio-kpi-titulo relatorio-kpi-titulo--alerta">
              Total Vencido
            </span>
            <i
              className="fa-solid fa-triangle-exclamation relatorio-kpi-icone relatorio-kpi-icone--alerta"
              aria-hidden="true"
            />
          </div>
          <p className="relatorio-kpi-valor relatorio-kpi-valor--alerta sgcr-texto-tabular">
            {exibirPlaceholder ? '—' : formatarMoedaBRL(totalVencido)}
          </p>
          <p className="relatorio-kpi-subtitulo">
            {exibirPlaceholder
              ? 'Carregando...'
              : `Inadimplência (> 30 dias) · ${quantidadeInadimplentes} ${quantidadeInadimplentes === 1 ? 'cliente' : 'clientes'}`}
          </p>
        </article>
      </div>
    </section>
  );
}
