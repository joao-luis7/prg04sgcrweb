import { apiGet, apiPost } from '../../infrastructure/api/api-client.ts';
import type { ClienteRequestDTO, ClienteResponseDTO, EnderecoRequestDTO } from '../types/cliente-types.ts';

export const NOME_CLIENTE_NAO_IDENTIFICADO = 'Não Identificado';

/**
 * Verifica se o cliente representa o registro padrão "Não Identificado" (DOM-04).
 */
export function ehClienteNaoIdentificado(cliente: Pick<ClienteResponseDTO, 'nome'>): boolean {
  return cliente.nome.trim().toLowerCase() === NOME_CLIENTE_NAO_IDENTIFICADO.toLowerCase();
}

/**
 * Filtra clientes com saldo devedor positivo (excluindo "Não Identificado")
 * ordenados do maior para o menor débito.
 */
export function filtrarClientesDevedores(clientes: ClienteResponseDTO[]): ClienteResponseDTO[] {
  return clientes
    .filter((cliente) => cliente.saldoDevedor > 0 && !ehClienteNaoIdentificado(cliente))
    .sort((a, b) => b.saldoDevedor - a.saldoDevedor);
}

/**
 * Lista todos os clientes ativos cadastrados.
 */
export async function listarClientesAtivos(): Promise<ClienteResponseDTO[]> {
  return apiGet<ClienteResponseDTO[]>('/clientes/ativos');
}

/**
 * Cadastra um novo cliente garantindo payload limpo sem campos controlados pelo servidor (SEC-03).
 */
export async function cadastrarCliente(dados: ClienteRequestDTO): Promise<ClienteResponseDTO> {
  const enderecoNormalizado: EnderecoRequestDTO | null = dados.endereco
    ? {
        bairro: dados.endereco.bairro.trim(),
        rua: dados.endereco.rua.trim(),
        numero: dados.endereco.numero.trim(),
        pontoReferencia: dados.endereco.pontoReferencia?.trim() || null,
      }
    : null;

  const payloadNormalizado: ClienteRequestDTO = {
    nome: dados.nome.trim(),
    telefone: dados.telefone.trim(),
    ativo: dados.ativo,
    endereco: enderecoNormalizado,
  };

  return apiPost<ClienteResponseDTO>('/clientes/save', payloadNormalizado);
}
