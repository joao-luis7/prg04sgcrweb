import { apiGet, apiPost } from '../../infrastructure/api/api-client.ts';
import { extrairDigitosTelefone } from '../../infrastructure/utils/formatadores.ts';
import type {
  CamposFormularioCliente,
  ClienteRequestDTO,
  ClienteResponseDTO,
  EnderecoRequestDTO,
} from '../types/cliente-types.ts';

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

export type ResultadoValidacaoCliente =
  | { valido: true; payload: ClienteRequestDTO }
  | { valido: false; errosCampos: Record<string, string>; possuiErroEndereco: boolean };

/**
 * Valida os campos do formulário de cliente e monta o ClienteRequestDTO limpo (SEC-03).
 */
export function validarEMontarClienteRequest(
  campos: CamposFormularioCliente
): ResultadoValidacaoCliente {
  const errosValidacao: Record<string, string> = {};
  const nomeLimpo = campos.nome.trim();
  if (nomeLimpo.length < 2 || nomeLimpo.length > 120) {
    errosValidacao.nome = 'O nome do cliente deve ter entre 2 e 120 caracteres.';
  }

  const digitosTelefone = extrairDigitosTelefone(campos.telefone);
  if (digitosTelefone.length !== 11) {
    errosValidacao.telefone =
      'O telefone deve conter 11 dígitos numéricos (DDD + número).';
  }

  const ruaLimpa = campos.rua.trim();
  const numeroLimpo = campos.numero.trim();
  const bairroLimpo = campos.bairro.trim();
  const referenciaLimpa = campos.pontoReferencia.trim();
  const possuiAlgumDadoEndereco = Boolean(
    ruaLimpa || numeroLimpo || bairroLimpo || referenciaLimpa
  );

  if (possuiAlgumDadoEndereco) {
    if (ruaLimpa.length < 2 || ruaLimpa.length > 150) {
      errosValidacao['endereco.rua'] = 'A rua deve ter entre 2 e 150 caracteres.';
    }
    if (numeroLimpo.length < 1 || numeroLimpo.length > 20) {
      errosValidacao['endereco.numero'] =
        'O número é obrigatório (máximo 20 caracteres).';
    }
    if (bairroLimpo.length < 2 || bairroLimpo.length > 100) {
      errosValidacao['endereco.bairro'] = 'O bairro deve ter entre 2 e 100 caracteres.';
    }
  }

  const chavesErro = Object.keys(errosValidacao);
  if (chavesErro.length > 0) {
    return {
      valido: false,
      errosCampos: errosValidacao,
      possuiErroEndereco: chavesErro.some((chave) => chave.startsWith('endereco.')),
    };
  }

  return {
    valido: true,
    payload: {
      nome: nomeLimpo,
      telefone: digitosTelefone,
      ativo: true,
      endereco: possuiAlgumDadoEndereco
        ? {
            rua: ruaLimpa,
            numero: numeroLimpo,
            bairro: bairroLimpo,
            pontoReferencia: referenciaLimpa || null,
          }
        : null,
    },
  };
}
