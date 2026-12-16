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
                  <td>
                    {cliente.inadimplente ? (
                      <span className="lembrete-badge lembrete-badge--urgente">
                        Inadimplente ({cliente.diasEmAtraso}d)
                      </span>
                    ) : (
                      <span className="lembrete-badge lembrete-badge--no-prazo">
                        Em aberto
                      </span>
                    )}
                  </td>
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
      )}

      <PaginacaoControle {...paginacao} />
    </section>
  );
}
