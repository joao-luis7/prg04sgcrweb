import {
  formatarMoedaBRL,
  formatarTelefoneBR,
} from '../../infrastructure/utils/formatadores.ts';
import type { InadimplenteRelatorioDTO } from '../types/relatorio-types.ts';

export interface TabelaInadimplenciaRelatorioProps {
  inadimplentes: InadimplenteRelatorioDTO[];
  carregando: boolean;
}

export function TabelaInadimplenciaRelatorio({
  inadimplentes,
  carregando,
}: TabelaInadimplenciaRelatorioProps) {
  return (
    <section className="relatorio-secao-card" aria-label="Inadimplência no período">
      <div className="relatorio-secao-cabecalho">
        <h2 className="sgcr-headline-md">Clientes Inadimplentes</h2>
        <p className="relatorio-secao-subtitulo">
          Clientes com compras em Fiado vencidas há mais de 30 dias no intervalo analisado.
        </p>
      </div>

      {carregando && inadimplentes.length === 0 ? (
        <p className="relatorio-estado-vazio">Carregando relatório de inadimplência...</p>
      ) : inadimplentes.length === 0 ? (
        <p className="relatorio-estado-vazio">
          Nenhum cliente inadimplente encontrado para o período selecionado.
        </p>
      ) : (
        <div className="relatorio-tabela-wrap">
          <table className="relatorio-tabela">
            <thead>
              <tr>
                <th scope="col">Cliente</th>
                <th scope="col">Telefone</th>
                <th scope="col" className="relatorio-col-num">Saldo Devedor</th>
                <th scope="col" className="relatorio-col-num">Valor Vencido</th>
                <th scope="col" className="relatorio-col-num">Atraso</th>
              </tr>
            </thead>
            <tbody>
              {inadimplentes.map((cliente) => {
                const sufixoDias = cliente.diasEmAtraso === 1 ? 'dia' : 'dias';
                return (
                  <tr key={cliente.clienteId}>
                    <td className="relatorio-col-destaque">{cliente.nomeCliente}</td>
                    <td className="sgcr-texto-tabular">
                      {formatarTelefoneBR(cliente.telefone)}
                    </td>
                    <td className="relatorio-col-num sgcr-texto-tabular">
                      {formatarMoedaBRL(cliente.saldoDevedor)}
                    </td>
                    <td className="relatorio-col-num relatorio-valor-alerta sgcr-texto-tabular">
                      {formatarMoedaBRL(cliente.valorVencido)}
                    </td>
                    <td className="relatorio-col-num">
                      <span className="relatorio-badge-atraso sgcr-texto-tabular">
                        {cliente.diasEmAtraso} {sufixoDias}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
