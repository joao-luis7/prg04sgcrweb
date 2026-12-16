import {
  PaginacaoControle,
  type PaginacaoControleProps,
} from '../../infrastructure/components/PaginacaoControle.tsx';
import {
  formatarDataBR,
  formatarMoedaBRL,
  formatarTelefoneBR,
} from '../../infrastructure/utils/formatadores.ts';
import {
  obterRotuloCanalLembrete,
  obterRotuloStatusLembrete,
} from '../services/lembrete-service.ts';
import {
  OPCOES_FILTRO_STATUS_LEMBRETE,
  type FiltroStatusLembrete,
  type LembreteResponseDTO,
} from '../types/lembrete-types.ts';

export interface TabelaHistoricoLembretesProps {
  lembretes: LembreteResponseDTO[];
  carregando: boolean;
  processandoId: number | null;
  termoBusca: string;
  filtroStatus: FiltroStatusLembrete;
  aoMudarTermoBusca: (valor: string) => void;
  aoMudarFiltroStatus: (status: FiltroStatusLembrete) => void;
  aoVisualizarLembrete: (lembrete: LembreteResponseDTO) => void;
  aoDispararPendente: (lembrete: LembreteResponseDTO) => void;
  aoCancelarPendente: (lembrete: LembreteResponseDTO) => void;
  paginacao: PaginacaoControleProps;
}

export function TabelaHistoricoLembretes({
  lembretes,
  carregando,
  processandoId,
  termoBusca,
  filtroStatus,
  aoMudarTermoBusca,
  aoMudarFiltroStatus,
  aoVisualizarLembrete,
  aoDispararPendente,
  aoCancelarPendente,
  paginacao,
}: TabelaHistoricoLembretesProps) {
  return (
    <section className="lembrete-secao-card" aria-labelledby="titulo-historico">
      <div className="lembrete-secao-cabecalho">
        <h2 id="titulo-historico" className="sgcr-headline-md">
          Histórico de lembretes
        </h2>
      </div>

      <div className="lembrete-barra-filtros">
        <div className="lembrete-busca-wrapper">
          <i className="fa-solid fa-magnifying-glass lembrete-busca-icone" aria-hidden="true" />
          <input
            type="search"
            className="lembrete-busca-input"
            placeholder="Pesquisar por cliente ou mensagem..."
            value={termoBusca}
            onChange={(evento) => aoMudarTermoBusca(evento.target.value)}
            aria-label="Pesquisar lembretes por cliente ou mensagem"
          />
        </div>

        <div className="lembrete-chips-status" role="group" aria-label="Filtrar por status">
          {OPCOES_FILTRO_STATUS_LEMBRETE.map((opcao) => {
            const ativo = filtroStatus === opcao.valor;
            return (
              <button
                key={opcao.valor}
                type="button"
                className={`lembrete-chip${ativo ? ' lembrete-chip--ativo' : ''}`}
                onClick={() => aoMudarFiltroStatus(opcao.valor)}
                aria-pressed={ativo}
                disabled={carregando}
              >
                {opcao.rotulo}
              </button>
            );
          })}
        </div>
      </div>

      {carregando && lembretes.length === 0 ? (
        <p className="lembrete-estado-carregando">Carregando histórico de lembretes...</p>
      ) : lembretes.length === 0 ? (
        <p className="lembrete-estado-vazio">
          Nenhum lembrete encontrado para os filtros aplicados.
        </p>
      ) : (
        <div className="lembrete-tabela-container">
          <table className="lembrete-tabela">
            <thead>
              <tr>
                <th>CLIENTE</th>
                <th>MENSAGEM / VALOR</th>
                <th>CANAL</th>
                <th>DATA</th>
                <th>STATUS</th>
                <th className="lembrete-col-acoes">AÇÕES</th>
              </tr>
            </thead>
            <tbody>
              {lembretes.map((item) => {
                const ocupado = processandoId === item.id;
                const ehPendente = item.status === 'PENDENTE';
                return (
                  <tr key={item.id}>
                    <td>
                      <p className="lembrete-celula-principal">{item.nomeCliente}</p>
                      <p className="lembrete-celula-secundaria sgcr-texto-tabular">
                        {formatarTelefoneBR(item.telefoneCliente)}
                      </p>
                    </td>
                    <td>
                      <p className="lembrete-mensagem-resumo" title={item.mensagem}>
                        {item.mensagem}
                      </p>
                      <p className="lembrete-celula-secundaria sgcr-texto-tabular">
                        Cobrado: {formatarMoedaBRL(item.valorCobrado)}
                        {item.diasEmAtrasoSnapshot > 0
                          ? ` · ${item.diasEmAtrasoSnapshot}d atraso`
                          : ''}
                      </p>
                    </td>
                    <td>
                      <span className="lembrete-canal-pill">
                        {obterRotuloCanalLembrete(item.canal)}
                      </span>
                    </td>
                    <td className="sgcr-texto-tabular">
                      {formatarDataBR(item.dataEnvio ?? item.dataCriacao)}
                    </td>
                    <td>
                      <span
                        className={`lembrete-badge lembrete-badge--${item.status.toLowerCase()}`}
                      >
                        {obterRotuloStatusLembrete(item.status)}
                      </span>
                    </td>
                    <td className="lembrete-col-acoes">
                      <div className="lembrete-grupo-acoes">
                        {ehPendente && (
                          <button
                            type="button"
                            className="lembrete-btn-acao lembrete-btn-acao--enviar"
                            onClick={() => aoDispararPendente(item)}
                            disabled={ocupado}
                            aria-label={`Disparar lembrete ${item.id}`}
                            title="Disparar agora"
                          >
                            <i className="fa-solid fa-paper-plane" aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          className="lembrete-btn-acao lembrete-btn-acao--visualizar"
                          onClick={() => aoVisualizarLembrete(item)}
                          disabled={ocupado}
                          aria-label={`Visualizar lembrete ${item.id}`}
                          title="Visualizar detalhes"
                        >
                          <i className="fa-regular fa-eye" aria-hidden="true" />
                        </button>
                        {ehPendente && (
                          <button
                            type="button"
                            className="lembrete-btn-acao lembrete-btn-acao--cancelar"
                            onClick={() => aoCancelarPendente(item)}
                            disabled={ocupado}
                            aria-label={`Cancelar lembrete ${item.id}`}
                            title="Cancelar lembrete"
                          >
                            <i className="fa-solid fa-ban" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <PaginacaoControle {...paginacao} />
    </section>
  );
}
