import {
  PaginacaoControle,
  type PaginacaoControleProps,
} from '../../infrastructure/components/PaginacaoControle.tsx';
import {
  formatarDataHoraBR,
  formatarMoedaBRL,
  formatarTelefoneBR,
} from '../../infrastructure/utils/formatadores.ts';
import type { ClienteElegivelLembreteDTO } from '../types/lembrete-types.ts';

export interface TabelaElegiveisLembreteProps {
  elegiveis: ClienteElegivelLembreteDTO[];
  carregando: boolean;
  paginacao: PaginacaoControleProps;
  aoDispararParaCliente: (cliente: ClienteElegivelLembreteDTO) => void;
}

export function TabelaElegiveisLembrete({
  elegiveis,
  carregando,
  paginacao,
  aoDispararParaCliente,
}: TabelaElegiveisLembreteProps) {
  function renderizarBadgeSituacao(cliente: ClienteElegivelLembreteDTO) {
    if (cliente.inadimplente) {
      return (
        <span className="lembrete-badge lembrete-badge--urgente">
          Inadimplente ({cliente.diasEmAtraso}d)
        </span>
      );
    }

    return <span className="lembrete-badge lembrete-badge--no-prazo">Em aberto</span>;
  }

  return (
    <section className="lembrete-secao-card" aria-labelledby="titulo-elegiveis">
      <div className="lembrete-secao-cabecalho">
        <div>
          <h2 id="titulo-elegiveis" className="sgcr-headline-md">
            Clientes elegíveis para cobrança
          </h2>
          <p className="lembrete-secao-subtitulo">
            Clientes ativos com saldo devedor em aberto. Inadimplentes (&gt; 30 dias) ficam em destaque.
          </p>
        </div>
      </div>

      {carregando && elegiveis.length === 0 ? (
        <p className="lembrete-estado-carregando">Carregando clientes elegíveis...</p>
      ) : elegiveis.length === 0 ? (
        <p className="lembrete-estado-vazio">
          Nenhum cliente elegível para cobrança no momento.
        </p>
      ) : (
        <>
          {/* Visão em blocos para Mobile e Tablet (< 992px) — sem scroll horizontal */}
          <div className="lembrete-lista-mobile">
            <header className="lembrete-lista-mobile-cabecalho">
              <span className="sgcr-label-sm">CLIENTES ELEGÍVEIS</span>
              <span className="sgcr-label-sm lembrete-lista-mobile-cabecalho-dir">
                SITUAÇÃO &amp; AÇÃO
              </span>
            </header>

            <div className="lembrete-lista-mobile-itens">
              {elegiveis.map((cliente) => (
                <article
                  key={cliente.clienteId}
                  className={`lembrete-card-mobile${
                    cliente.inadimplente ? ' lembrete-linha-urgente' : ''
                  }`}
                >
                  <div className="lembrete-card-mobile-topo">
                    <div className="lembrete-card-mobile-identidade">
                      <h3 className="lembrete-celula-principal">{cliente.nomeCliente}</h3>
                      <span className="lembrete-celula-secundaria sgcr-texto-tabular">
                        {formatarTelefoneBR(cliente.telefone)}
                      </span>
                    </div>
                    {renderizarBadgeSituacao(cliente)}
                  </div>

                  <div className="lembrete-card-mobile-rodape">
                    <div className="lembrete-card-mobile-valores">
                      <strong className="lembrete-valor-destaque sgcr-texto-tabular">
                        {formatarMoedaBRL(cliente.saldoDevedor)}
                      </strong>
                      <span className="lembrete-celula-secundaria sgcr-texto-tabular">
                        {cliente.ultimoLembreteEm
                          ? `Último: ${formatarDataHoraBR(cliente.ultimoLembreteEm)}`
                          : 'Nunca cobrado'}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="lembrete-btn-acao lembrete-btn-acao--enviar"
                      onClick={() => aoDispararParaCliente(cliente)}
                      aria-label={`Disparar lembrete para ${cliente.nomeCliente}`}
                      title="Disparar lembrete"
                    >
                      <i className="fa-solid fa-paper-plane" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Tabela tradicional para Desktop (>= 992px) */}
          <div className="lembrete-tabela-container">
            <table className="lembrete-tabela">
              <thead>
                <tr>
                  <th>CLIENTE</th>
                  <th>SALDO DEVEDOR</th>
                  <th>SITUAÇÃO</th>
                  <th>ÚLTIMO LEMBRETE</th>
                  <th className="lembrete-col-acoes">AÇÕES</th>
                </tr>
              </thead>
              <tbody>
                {elegiveis.map((cliente) => (
                  <tr
                    key={cliente.clienteId}
                    className={cliente.inadimplente ? 'lembrete-linha-urgente' : undefined}
                  >
                    <td>
                      <p className="lembrete-celula-principal">{cliente.nomeCliente}</p>
                      <p className="lembrete-celula-secundaria sgcr-texto-tabular">
                        {formatarTelefoneBR(cliente.telefone)}
                      </p>
                    </td>
                    <td className="sgcr-texto-tabular lembrete-valor-destaque">
                      {formatarMoedaBRL(cliente.saldoDevedor)}
                    </td>
                    <td>{renderizarBadgeSituacao(cliente)}</td>
                    <td className="sgcr-texto-tabular">
                      {cliente.ultimoLembreteEm
                        ? formatarDataHoraBR(cliente.ultimoLembreteEm)
                        : 'Nunca cobrado'}
                    </td>
                    <td className="lembrete-col-acoes">
                      <button
                        type="button"
                        className="lembrete-btn-acao lembrete-btn-acao--enviar"
                        onClick={() => aoDispararParaCliente(cliente)}
                        aria-label={`Disparar lembrete para ${cliente.nomeCliente}`}
                        title="Disparar lembrete"
                      >
                        <i className="fa-solid fa-paper-plane" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <PaginacaoControle {...paginacao} />
    </section>
  );
}
