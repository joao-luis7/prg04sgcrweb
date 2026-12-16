import { Link } from 'react-router-dom';
import {
  formatarMoedaBRL,
  formatarTelefoneBR,
} from '../../infrastructure/utils/formatadores.ts';
import type { InadimplenteRelatorioDTO } from '../types/relatorio-types.ts';

export interface TabelaInadimplenciaRelatorioProps {
  inadimplentes: InadimplenteRelatorioDTO[];
  novoFiadoGerado: number;
  fiadoRecebido: number;
  carregando: boolean;
}

export function TabelaInadimplenciaRelatorio({
  inadimplentes,
  novoFiadoGerado,
  fiadoRecebido,
  carregando,
}: TabelaInadimplenciaRelatorioProps) {
  const variacaoCarteira = novoFiadoGerado - fiadoRecebido;
  const carteiraCresceu = variacaoCarteira > 0;
  const sinalVariacao = variacaoCarteira > 0 ? '+' : variacaoCarteira < 0 ? '-' : '';
  const valorVariacaoAbs = Math.abs(variacaoCarteira);

  return (
    <section className="relatorio-bloco" aria-label="Indicadores de Fiado e Inadimplência">
      <h2 className="relatorio-bloco-titulo">Fiado</h2>

      <div className="relatorio-secao-card">
        <div className="relatorio-termometro-bloco">
          <div className="relatorio-subsecao-topo">
            <h3 className="relatorio-subsecao-titulo">Termômetro do Crediário</h3>
            <i className="fa-solid fa-scale-balanced relatorio-kpi-icone" aria-hidden="true" />
          </div>

          <div className="relatorio-termometro-grid">
            <article className="relatorio-mini-card">
              <span className="relatorio-mini-label">Novo Fiado Gerado</span>
              <p className="relatorio-mini-valor sgcr-texto-tabular">
                {formatarMoedaBRL(novoFiadoGerado)}
              </p>
              <span className="relatorio-mini-desc">Lançado na caderneta no período</span>
            </article>

            <article className="relatorio-mini-card">
              <span className="relatorio-mini-label">Fiado Recebido</span>
              <p className="relatorio-mini-valor relatorio-mini-valor--positivo sgcr-texto-tabular">
                {formatarMoedaBRL(fiadoRecebido)}
              </p>
              <span className="relatorio-mini-desc">Dinheiro que entrou de amortizações</span>
            </article>

            <article
              className={`relatorio-mini-card ${
                carteiraCresceu
                  ? 'relatorio-mini-card--alerta'
                  : 'relatorio-mini-card--positivo'
              }`}
            >
              <span
                className={`relatorio-mini-label ${
                  carteiraCresceu
                    ? 'relatorio-mini-label--alerta'
                    : 'relatorio-mini-label--positivo'
                }`}
              >
                <i
                  className={`fa-solid ${
                    carteiraCresceu ? 'fa-arrow-trend-up' : 'fa-arrow-trend-down'
                  }`}
                  aria-hidden="true"
                />{' '}
                Saldo da Carteira
              </span>
              <p
                className={`relatorio-mini-valor sgcr-texto-tabular ${
                  carteiraCresceu
                    ? 'relatorio-mini-valor--alerta'
                    : 'relatorio-mini-valor--positivo'
                }`}
              >
                {sinalVariacao} {formatarMoedaBRL(valorVariacaoAbs)}
              </p>
              <span className="relatorio-mini-desc">
                {carteiraCresceu
                  ? 'A carteira de dívidas cresceu no período'
                  : variacaoCarteira < 0
                    ? 'A carteira de dívidas reduziu no período'
                    : 'Saldo da carteira estável no período'}
              </span>
            </article>
          </div>
        </div>

        <hr className="relatorio-divisor" />

        <div className="relatorio-inadimplencia-bloco">
          <div className="relatorio-subsecao-topo">
            <h3 className="relatorio-subsecao-titulo">Clientes Inadimplentes (&gt; 30 dias)</h3>
            <span
              className={`relatorio-pill-contador${
                inadimplentes.length > 0 ? ' relatorio-pill-contador--alerta' : ''
              }`}
            >
              {inadimplentes.length}{' '}
              {inadimplentes.length === 1 ? 'cliente em atraso' : 'clientes em atraso'}
            </span>
          </div>

          {carregando && inadimplentes.length === 0 ? (
            <p className="relatorio-estado-vazio">Carregando relatório de inadimplência...</p>
          ) : inadimplentes.length === 0 ? (
            <p className="relatorio-estado-vazio">
              Nenhum cliente inadimplente encontrado para o período selecionado.
            </p>
          ) : (
            <>
              {/* Visão em blocos para Mobile e Tablet (< 992px) — sem scroll horizontal */}
              <div className="relatorio-lista-mobile">
                {inadimplentes.map((cliente) => {
                  const sufixoDias = cliente.diasEmAtraso === 1 ? 'dia' : 'dias';
                  const atrasoCritico = cliente.diasEmAtraso >= 45;

                  return (
                    <article key={cliente.clienteId} className="relatorio-card-mobile">
                      <div className="relatorio-card-mobile-topo">
                        <div className="relatorio-card-mobile-identidade">
                          <span className="relatorio-col-destaque">
                            {cliente.nomeCliente}
                          </span>
                          <span className="relatorio-card-mobile-sub sgcr-texto-tabular">
                            {formatarTelefoneBR(cliente.telefone)}
                          </span>
                        </div>

                        <span
                          className={`relatorio-badge-atraso sgcr-texto-tabular${
                            atrasoCritico ? ' relatorio-badge-atraso--critico' : ''
                          }`}
                        >
                          {cliente.diasEmAtraso} {sufixoDias}
                        </span>
                      </div>

                      <div className="relatorio-card-mobile-base">
                        <div className="relatorio-card-mobile-valores">
                          <span className="relatorio-card-mobile-rotulo">
                            Valor em atraso
                          </span>
                          <strong className="relatorio-card-mobile-valor relatorio-valor-alerta sgcr-texto-tabular">
                            {formatarMoedaBRL(cliente.valorVencido)}
                          </strong>
                          <span className="relatorio-card-mobile-sub sgcr-texto-tabular">
                            Devedor: {formatarMoedaBRL(cliente.saldoDevedor)}
                          </span>
                        </div>

                        <Link
                          to="/pagamentos"
                          className="relatorio-btn-pag-mobile relatorio-nao-imprimir"
                        >
                          Registrar pag.
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Tabela tradicional para Desktop (>= 992px) e impressão */}
              <div className="relatorio-tabela-wrap">
                <table className="relatorio-tabela">
                  <thead>
                    <tr>
                      <th scope="col">Nome do Cliente</th>
                      <th scope="col">Telefone</th>
                      <th scope="col" className="relatorio-col-num">Saldo Devedor</th>
                      <th scope="col" className="relatorio-col-num">Valor Vencido</th>
                      <th scope="col" className="relatorio-col-num">Dias em Atraso</th>
                      <th scope="col" className="relatorio-col-num relatorio-nao-imprimir">
                        Ação
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {inadimplentes.map((cliente) => {
                      const sufixoDias = cliente.diasEmAtraso === 1 ? 'dia' : 'dias';
                      const atrasoCritico = cliente.diasEmAtraso >= 45;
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
                            <span
                              className={`relatorio-badge-atraso sgcr-texto-tabular${
                                atrasoCritico ? ' relatorio-badge-atraso--critico' : ''
                              }`}
                            >
                              {cliente.diasEmAtraso} {sufixoDias}
                            </span>
                          </td>
                          <td className="relatorio-col-num relatorio-nao-imprimir">
                            <Link to="/pagamentos" className="relatorio-link-acao">
                              Registrar pagamento
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
