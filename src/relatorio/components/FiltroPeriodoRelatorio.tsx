import { useState, type FormEvent } from 'react';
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
  { id: 'SETE_DIAS', rotulo: 'Últimos 7 dias' },
  { id: 'TRINTA_DIAS', rotulo: 'Últimos 30 dias' },
  { id: 'MES_ATUAL', rotulo: 'Este mês' },
];

export const ROTULOS_ATALHO_PERIODO: Record<AtalhoPeriodoRelatorio, string> = {
  HOJE: 'Hoje',
  SETE_DIAS: 'Últimos 7 dias',
  TRINTA_DIAS: 'Últimos 30 dias',
  MES_ATUAL: 'Este mês',
};

export interface FiltroPeriodoRelatorioProps {
  periodo: FiltroPeriodoRelatorioDados;
  periodoExibicao: string;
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
  periodoExibicao,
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
  const [personalizadoAberto, definirPersonalizadoAberto] = useState<boolean>(false);

  const exibirCamposPersonalizados =
    personalizadoAberto || atalhoAtivo === null || erroValidacao !== null;

  const rotuloPeriodoAtivo = atalhoAtivo
    ? ROTULOS_ATALHO_PERIODO[atalhoAtivo]
    : 'Período personalizado';

  function lidarComEnvio(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    aoAplicarFiltro();
  }

  function lidarComCliqueAtalho(atalho: AtalhoPeriodoRelatorio): void {
    definirPersonalizadoAberto(false);
    aoSelecionarAtalho(atalho);
  }

  return (
    <header className="relatorio-topo">
      <div className="relatorio-topo-linha">
        <div className="relatorio-topo-titulo">
          <h1 className="sgcr-headline-lg">Relatórios Gerenciais</h1>
          <p className="relatorio-subtitulo">
            Período ativo: <strong>{rotuloPeriodoAtivo}</strong> ({periodoExibicao})
          </p>
        </div>

        <div className="relatorio-topo-controles relatorio-nao-imprimir">
          <div
            className="relatorio-atalhos-pill"
            role="group"
            aria-label="Atalhos rápidos de período"
          >
            {OPCOES_ATALHO.map((opcao) => {
              const ativo = atalhoAtivo === opcao.id && !personalizadoAberto;
              return (
                <button
                  key={opcao.id}
                  type="button"
                  className={`relatorio-atalho-btn${ativo ? ' relatorio-atalho-btn--ativo' : ''}`}
                  onClick={() => lidarComCliqueAtalho(opcao.id)}
                  disabled={carregando}
                  aria-pressed={ativo}
                >
                  {opcao.rotulo}
                </button>
              );
            })}

            <button
              type="button"
              className={`relatorio-atalho-btn${exibirCamposPersonalizados ? ' relatorio-atalho-btn--ativo' : ''}`}
              onClick={() => definirPersonalizadoAberto((anterior) => !anterior)}
              disabled={carregando}
              aria-expanded={exibirCamposPersonalizados}
            >
              <i className="fa-regular fa-calendar" aria-hidden="true" />
              <span>Personalizado</span>
            </button>
          </div>

          <div className="relatorio-acoes-exportacao">
            <button
              type="button"
              className="sgcr-btn-neutral relatorio-btn-acao"
              onClick={aoExportarCsv}
              disabled={carregando || !possuiDados}
            >
              <i className="fa-solid fa-file-csv" aria-hidden="true" />
              <span>Exportar CSV</span>
            </button>

            <button
              type="button"
              className="sgcr-btn-neutral relatorio-btn-acao"
              onClick={aoImprimir}
              disabled={carregando || !possuiDados}
            >
              <i className="fa-solid fa-print" aria-hidden="true" />
              <span>Imprimir</span>
            </button>
          </div>
        </div>
      </div>

      {exibirCamposPersonalizados && (
        <section
          className="relatorio-secao-card relatorio-personalizado-card relatorio-nao-imprimir"
          aria-label="Seleção de período personalizado"
        >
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
                <span>{carregando ? 'Carregando...' : 'Aplicar período'}</span>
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
      )}
    </header>
  );
}
