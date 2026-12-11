import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/cliente.css';
import type { ResumoCarteiraClientes } from '../types/cliente-types.ts';

/**
 * Propriedades aceitas pela grade de indicadores (KPIs) da carteira de clientes.
 */
export interface GradeKpisClientesProps {
  resumo: ResumoCarteiraClientes;
  carregando?: boolean;
}

/**
 * Grade dos 3 indicadores principais do painel de clientes (Prazo Pay).
 */
export function GradeKpisClientes({
  resumo,
  carregando = false,
}: GradeKpisClientesProps) {
  const textoClientesAtivos = carregando
    ? 'Carregando carteira...'
    : `de ${resumo.totalClientesAtivos} ${
        resumo.totalClientesAtivos === 1 ? 'cliente ativo' : 'clientes ativos'
      }`;

  return (
    <section
      className="cliente-kpi-grid"
      aria-label="Indicadores de clientes"
      aria-busy={carregando || undefined}
    >
      <article className="sgcr-card cliente-kpi-card">
        <span className="cliente-kpi-titulo">Dívida Total Ativa</span>
        <strong className="sgcr-display-sm sgcr-texto-tabular cliente-valor-erro">
          {carregando ? '—' : formatarMoedaBRL(resumo.dividaTotalAtiva)}
        </strong>
      </article>

      <article className="sgcr-card cliente-kpi-card">
        <span className="cliente-kpi-titulo">Clientes Devedores</span>
        <strong className="sgcr-display-sm sgcr-texto-tabular">
          {carregando ? '—' : String(resumo.totalClientesDevedores)}
        </strong>
        <p className="cliente-kpi-subtitulo">{textoClientesAtivos}</p>
      </article>

      <article className="sgcr-card cliente-kpi-card">
        <span className="cliente-kpi-titulo">Taxa de Devedores</span>
        <strong className="sgcr-display-sm sgcr-texto-tabular">
          {carregando ? '—' : `${resumo.taxaDevedoresPercentual}%`}
        </strong>
        <p className="cliente-kpi-subtitulo">Dos clientes são devedores</p>
      </article>
    </section>
  );
}
