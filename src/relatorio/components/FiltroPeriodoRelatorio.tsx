import type { FormEvent } from 'react';
import type {
  AtalhoPeriodoRelatorio,
  FiltroPeriodoRelatorioDados,
} from '../types/relatorio-types.ts';

interface OpcaoAtalho {
  id: AtalhoPeriodoRelatorio;
  rotulo: string;
}

const OPCOES_ATALHO: OpcaoAtalho[] = [
  { id: 'HOJE', rotulo: 'Hoje' },
  { id: 'SETE_DIAS', rotulo: '7 dias' },
  { id: 'TRINTA_DIAS', rotulo: '30 dias' },
  { id: 'MES_ATUAL', rotulo: 'Mês atual' },
];

export interface FiltroPeriodoRelatorioProps {
  periodo: FiltroPeriodoRelatorioDados;
  atalhoAtivo: AtalhoPeriodoRelatorio | null;
  erroValidacao: string | null;
  carregando: boolean;
  possuiDados: boolean;
  aoMudarDataInicio: (valor: string) => void;
  aoMudarDataFim: (valor: string) => void;
  aoSelecionarAtalho: (atalho: AtalhoPeriodoRelatorio) => void;
  aoAplicarFiltro: () => void;
  aoExportarCsv: () => void;
  aoImprimir: () => void;
}

export function FiltroPeriodoRelatorio({
  periodo,
  atalhoAtivo,
  erroValidacao,
  carregando,
  possuiDados,
  aoMudarDataInicio,
  aoMudarDataFim,
  aoSelecionarAtalho,
  aoAplicarFiltro,
  aoExportarCsv,
  aoImprimir,
}: FiltroPeriodoRelatorioProps) {
  function lidarComEnvio(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    aoAplicarFiltro();
  }

  return (
    <section
      className="relatorio-secao-card relatorio-filtros-card relatorio-nao-imprimir"
      aria-label="Filtros de período do relatório"
    >
      <div className="relatorio-atalhos" role="group" aria-label="Atalhos rápidos de período">
        {OPCOES_ATALHO.map((opcao) => {
          const ativo = atalhoAtivo === opcao.id;
          return (
            <button
              key={opcao.id}
              type="button"
              className={`relatorio-atalho-btn${ativo ? ' relatorio-atalho-btn--ativo' : ''}`}
              onClick={() => aoSelecionarAtalho(opcao.id)}
              disabled={carregando}
              aria-pressed={ativo}
            >
              {opcao.rotulo}
            </button>
          );
        })}
      </div>

      <form className="relatorio-filtro-form" onSubmit={lidarComEnvio} noValidate>
        <div className="relatorio-campo-data">
          <label htmlFor="relatorio-data-inicio" className="relatorio-campo-label">
            Data inicial
          </label>
          <input
            id="relatorio-data-inicio"
            type="date"
            className="sgcr-input"
            value={periodo.dataInicio}
            onChange={(evento) => aoMudarDataInicio(evento.target.value)}
            required
          />
        </div>

        <div className="relatorio-campo-data">
          <label htmlFor="relatorio-data-fim" className="relatorio-campo-label">
            Data final
          </label>
          <input
            id="relatorio-data-fim"
            type="date"
            className="sgcr-input"
            value={periodo.dataFim}
            onChange={(evento) => aoMudarDataFim(evento.target.value)}
            required
          />
        </div>

        <div className="relatorio-filtro-acoes">
          <button
            type="submit"
            className="sgcr-btn-primary"
            disabled={carregando}
          >
            <i
              className={`fa-solid ${carregando ? 'fa-spinner fa-spin' : 'fa-filter'}`}
              aria-hidden="true"
            />
            <span>{carregando ? 'Carregando...' : 'Aplicar filtro'}</span>
          </button>

          <button
            type="button"
            className="sgcr-btn-neutral"
            onClick={aoExportarCsv}
            disabled={carregando || !possuiDados}
          >
            <i className="fa-solid fa-file-csv" aria-hidden="true" />
            <span>Exportar CSV</span>
          </button>

          <button
            type="button"
            className="sgcr-btn-neutral"
            onClick={aoImprimir}
            disabled={carregando || !possuiDados}
          >
            <i className="fa-solid fa-print" aria-hidden="true" />
            <span>Imprimir</span>
          </button>
        </div>
      </form>

      {erroValidacao && (
        <p className="relatorio-erro-validacao" role="alert">
          <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
          <span>{erroValidacao}</span>
        </p>
      )}
    </section>
  );
}
