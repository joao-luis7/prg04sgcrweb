import { apiDelete, apiGet, apiPost, apiPut } from '../../infrastructure/api/api-client.ts';
import type { PaginaResponseDTO } from '../../infrastructure/types/paginacao-types.ts';
import { extrairDigitosTelefone } from '../../infrastructure/utils/formatadores.ts';
import type {
  CamposFormularioCliente,
  ClienteRequestDTO,
  ClienteResponseDTO,
  EnderecoRequestDTO,
  FiltroSituacaoCliente,
  ResumoCarteiraClientes,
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
 * Calcula os indicadores consolidados da carteira de clientes ativos,
 * excluindo o registro padrão "Não Identificado" (DOM-04).
 */
export function calcularResumoCarteiraClientes(
  clientes: ClienteResponseDTO[]
): ResumoCarteiraClientes {
  const clientesIdentificados = clientes.filter((cliente) => !ehClienteNaoIdentificado(cliente));
  let dividaTotalAtiva = 0;
  let totalClientesDevedores = 0;

  for (const cliente of clientesIdentificados) {
    if (Number.isFinite(cliente.saldoDevedor) && cliente.saldoDevedor > 0) {
      dividaTotalAtiva += cliente.saldoDevedor;
      totalClientesDevedores += 1;
    }
  }

  const totalClientesAtivos = clientesIdentificados.length;
  const taxaDevedoresPercentual =
    totalClientesAtivos > 0
      ? Math.round((totalClientesDevedores / totalClientesAtivos) * 100)
      : 0;

  return {
    dividaTotalAtiva: Number(dividaTotalAtiva.toFixed(2)),
    totalClientesAtivos,
    totalClientesDevedores,
    taxaDevedoresPercentual,
  };
}

/**
 * Filtra clientes por termo (nome ou dígitos de telefone) e por situação financeira,
 * excluindo "Não Identificado" quando um filtro financeiro está ativo (DOM-04).
 */
export function filtrarClientesPorTermoESituacao(
  clientes: ClienteResponseDTO[],
  termo: string,
  situacao: FiltroSituacaoCliente
): ClienteResponseDTO[] {
  const termoLimpo = termo.trim().toLowerCase();
  const digitosTermo = extrairDigitosTelefone(termoLimpo);
  const termoEhTelefone =
    digitosTermo.length > 0 && /^[\d\s()+-]+$/.test(termoLimpo);

  return clientes.filter((cliente) => {
    if (situacao !== 'todos') {
      if (ehClienteNaoIdentificado(cliente)) {
        return false;
      }
      if (situacao === 'em_dia' && cliente.saldoDevedor > 0) {
        return false;
      }
      if (situacao === 'com_divida' && cliente.saldoDevedor <= 0) {
        return false;
      }
    }

    if (!termoLimpo) {
      return true;
    }

    const correspondeNome = cliente.nome.toLowerCase().includes(termoLimpo);
    const correspondeTelefone =
      termoEhTelefone &&
      extrairDigitosTelefone(cliente.telefone ?? '').includes(digitosTermo);

    return correspondeNome || correspondeTelefone;
  });
}

function normalizarClienteRequest(dados: ClienteRequestDTO): ClienteRequestDTO {
  const enderecoNormalizado: EnderecoRequestDTO | null = dados.endereco
    ? {
        bairro: dados.endereco.bairro.trim(),
        rua: dados.endereco.rua.trim(),
        numero: dados.endereco.numero.trim(),
        pontoReferencia: dados.endereco.pontoReferencia?.trim() || null,
      }
    : null;

  return {
    nome: dados.nome.trim(),
    telefone: dados.telefone.trim(),
    ativo: dados.ativo,
    endereco: enderecoNormalizado,
  };
}

/**
 * Lista todos os clientes ativos cadastrados.
 */
export async function listarClientesAtivos(): Promise<ClienteResponseDTO[]> {
  return apiGet<ClienteResponseDTO[]>('/clientes/findbynome');
}

/**
 * Lista clientes ativos de forma paginada para a tabela principal.
 */
export async function listarClientesPaginado(
  pagina = 0,
  tamanho = 10
): Promise<PaginaResponseDTO<ClienteResponseDTO>> {
  return apiGet<PaginaResponseDTO<ClienteResponseDTO>>('/clientes/findall', {
    params: { page: pagina, size: tamanho },
  });
}

/**
 * Busca clientes ativos cujo nome corresponda ao termo informado.
 */
export async function buscarClientesPorNome(nome: string): Promise<ClienteResponseDTO[]> {
  return apiGet<ClienteResponseDTO[]>('/clientes/findbynome', {
    params: { nome: nome.trim() },
  });
}

/**
 * Cadastra um novo cliente garantindo payload limpo sem campos controlados pelo servidor (SEC-03).
 */
export async function cadastrarCliente(dados: ClienteRequestDTO): Promise<ClienteResponseDTO> {
  return apiPost<ClienteResponseDTO>('/clientes/save', normalizarClienteRequest(dados));
}

/**
 * Atualiza os dados cadastrais de um cliente existente sem enviar id ou saldoDevedor (SEC-03).
 */
export async function atualizarCliente(
  id: number,
  dados: ClienteRequestDTO
): Promise<ClienteResponseDTO> {
  return apiPut<ClienteResponseDTO>(
    `/clientes/update/${id}`,
    normalizarClienteRequest(dados)
  );
}

/**
 * Realiza a inativação lógica de um cliente preservando seu histórico (DOM-05).
 */
export async function inativarCliente(id: number): Promise<void> {
  await apiDelete<null>(`/clientes/delete/${id}`);
}

export type ResultadoValidacaoCliente =
  | { valido: true; payload: ClienteRequestDTO }
  | { valido: false; errosCampos: Record<string, string>; possuiErroEndereco: boolean };

/**
 * Valida os campos do formulário de cliente e monta o ClienteRequestDTO limpo (SEC-03).
 */
export function validarEMontarClienteRequest(
  campos: CamposFormularioCliente,
  ativo = true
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
      ativo,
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
