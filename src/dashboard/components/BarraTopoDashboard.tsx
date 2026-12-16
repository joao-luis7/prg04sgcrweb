import { useMemo, useState } from 'react';
import type { ClienteResponseDTO } from '../../cliente/types/cliente-types.ts';
import {
  formatarMoedaBRL,
  formatarTelefoneBR,
} from '../../infrastructure/utils/formatadores.ts';

export interface BarraTopoDashboardProps {
  clientesAtivos: ClienteResponseDTO[] | null;
  quantidadeEstoqueCritico: number;
  aoSelecionarClienteParaVenda: (clienteId: number) => void;
  aoSelecionarClienteDevedor: (clienteId: number) => void;
  aoClicarNotificacoes: () => void;
}

/**
 * Barra superior do painel com busca em tempo real de clientes e botão de alerta de estoque.
 */
export function BarraTopoDashboard({
  clientesAtivos,
  quantidadeEstoqueCritico,
  aoSelecionarClienteParaVenda,
  aoSelecionarClienteDevedor,
  aoClicarNotificacoes,
}: BarraTopoDashboardProps) {
  const [termoBuscaCliente, definirTermoBuscaCliente] = useState('');

  const clientesEncontrados = useMemo(() => {
    const termo = termoBuscaCliente.trim().toLowerCase();
    if (!termo || !clientesAtivos) {
      return [];
    }

    const apenasDigitos = termo.replace(/\D/g, '');
    return clientesAtivos
      .filter(
        (cliente) =>
          cliente.nome.toLowerCase().includes(termo) ||
          cliente.telefone.includes(apenasDigitos || termo)
      )
      .slice(0, 6);
  }, [termoBuscaCliente, clientesAtivos]);

  const possuiEstoqueCritico = quantidadeEstoqueCritico > 0;

  return (
    <div className="dash-barra-topo">
      <div className="dash-busca-wrapper">
        <form
          role="search"
          className="dash-busca-form"
          onSubmit={(e) => e.preventDefault()}
        >
          <i className="fa-solid fa-magnifying-glass dash-busca-icone" aria-hidden="true" />
          <input
            type="search"
            className="dash-busca-input"
            placeholder="Buscar cliente"
            aria-label="Buscar cliente"
            value={termoBuscaCliente}
            onChange={(e) => definirTermoBuscaCliente(e.target.value)}
          />
          {termoBuscaCliente && (
            <button
              type="button"
              className="dash-busca-limpar"
              aria-label="Limpar busca"
              onClick={() => definirTermoBuscaCliente('')}
            >
              <i className="fa-solid fa-xmark" aria-hidden="true" />
            </button>
          )}
        </form>

        {termoBuscaCliente.trim().length > 0 && clientesAtivos && (
          <div
            className="sgcr-dropdown-lista dash-busca-sugestoes"
            role="region"
            aria-label="Resultados de clientes"
          >
            {clientesEncontrados.length === 0 ? (
              <p className="dash-busca-sugestao-vazio">
                Nenhum cliente ativo encontrado para "{termoBuscaCliente.trim()}".
              </p>
            ) : (
              clientesEncontrados.map((cliente) => (
                <button
                  key={cliente.id}
                  type="button"
                  className="sgcr-dropdown-item"
                  onClick={() => {
                    definirTermoBuscaCliente('');
                    if (cliente.saldoDevedor > 0) {
                      aoSelecionarClienteDevedor(cliente.id);
                    } else {
                      aoSelecionarClienteParaVenda(cliente.id);
                    }
                  }}
                >
                  <div className="sgcr-flex-coluna-min0">
                    <strong className="sgcr-linha-titulo">{cliente.nome}</strong>
                    <span className="sgcr-linha-subtitulo sgcr-mono-sm">
                      {formatarTelefoneBR(cliente.telefone)}
                    </span>
                  </div>

                  {cliente.saldoDevedor > 0 ? (
                    <span className="sgcr-pill-erro">
                      {formatarMoedaBRL(cliente.saldoDevedor)}
                    </span>
                  ) : (
                    <span className="sgcr-badge-sucesso">Em dia</span>
                  )}
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <button
        type="button"
        className="dash-btn-notificacao"
        aria-label={
          possuiEstoqueCritico
            ? `${quantidadeEstoqueCritico} produto(s) com estoque crítico`
            : 'Notificações de estoque'
        }
        onClick={aoClicarNotificacoes}
      >
        <i className="fa-regular fa-bell" aria-hidden="true" />
        {possuiEstoqueCritico && (
          <span className="dash-notificacao-badge" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
