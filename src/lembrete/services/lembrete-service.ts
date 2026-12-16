import {
  apiGet,
  apiPatch,
  apiPost,
} from '../../infrastructure/api/api-client.ts';
import type { PaginaResponseDTO } from '../../infrastructure/types/paginacao-types.ts';
import { formatarMoedaBRL } from '../../infrastructure/utils/formatadores.ts';
import type {
  CanalLembrete,
  ClienteElegivelLembreteDTO,
  FiltroStatusLembrete,
  LembreteRequestDTO,
  LembreteResponseDTO,
  StatusLembrete,
} from '../types/lembrete-types.ts';

const ROTULOS_CANAL: Record<CanalLembrete, string> = {
  WHATSAPP: 'WhatsApp',
  TELEFONE: 'Telefone',
  PRESENCIAL: 'Presencial',
  OUTRO: 'Outro',
};

const ROTULOS_STATUS: Record<StatusLembrete, string> = {
  PENDENTE: 'Pendente',
  ENVIADO: 'Enviado',
  CANCELADO: 'Cancelado',
};

export function obterRotuloCanalLembrete(canal: CanalLembrete): string {
  return ROTULOS_CANAL[canal] ?? canal;
}

export function obterRotuloStatusLembrete(status: StatusLembrete): string {
  return ROTULOS_STATUS[status] ?? status;
}

export function ehLinkWhatsAppSeguro(url: string | null | undefined): url is string {
  if (!url) {
    return false;
  }
  return url.trim().startsWith('https://wa.me/');
}

export function gerarMensagemPadraoLembrete(
  cliente: Pick<ClienteElegivelLembreteDTO, 'nomeCliente' | 'saldoDevedor' | 'diasEmAtraso'>
): string {
  const primeiroNome = cliente.nomeCliente.trim().split(/\s+/)[0] || 'cliente';
  const valorFormatado = formatarMoedaBRL(cliente.saldoDevedor);

  if (cliente.diasEmAtraso > 0) {
    const sufixoDias = cliente.diasEmAtraso === 1 ? 'dia' : 'dias';
    return `Olá, ${primeiroNome}! Passando para lembrar do seu saldo em aberto de ${valorFormatado} (${cliente.diasEmAtraso} ${sufixoDias} em atraso). Caso já tenha realizado o pagamento, por favor desconsidere.`;
  }

  return `Olá, ${primeiroNome}! Lembrando do seu saldo em aberto de ${valorFormatado} conosco. Qualquer dúvida estamos à disposição!`;
}

export async function listarElegiveisLembrete(
  pagina = 0,
  tamanho = 10
): Promise<PaginaResponseDTO<ClienteElegivelLembreteDTO>> {
  return apiGet<PaginaResponseDTO<ClienteElegivelLembreteDTO>>('/lembretes/elegiveis', {
    params: { page: pagina, size: tamanho },
  });
}

export async function listarLembretesPaginado(
  pagina = 0,
  tamanho = 10,
  status: FiltroStatusLembrete = 'TODOS'
): Promise<PaginaResponseDTO<LembreteResponseDTO>> {
  return apiGet<PaginaResponseDTO<LembreteResponseDTO>>('/lembretes/findall', {
    params: {
      page: pagina,
      size: tamanho,
      status: status !== 'TODOS' ? status : undefined,
    },
  });
}

export async function buscarLembretePorId(id: number): Promise<LembreteResponseDTO> {
  return apiGet<LembreteResponseDTO>(`/lembretes/findbyid/${id}`);
}

export async function dispararLembrete(
  dados: LembreteRequestDTO
): Promise<LembreteResponseDTO> {
  const payload: LembreteRequestDTO = {
    clienteId: dados.clienteId,
    canal: dados.canal,
    mensagem: dados.mensagem.trim(),
  };
  return apiPost<LembreteResponseDTO>('/lembretes/disparar', payload);
}

export async function salvarLembretePendente(
  dados: LembreteRequestDTO
): Promise<LembreteResponseDTO> {
  const payload: LembreteRequestDTO = {
    clienteId: dados.clienteId,
    canal: dados.canal,
    mensagem: dados.mensagem.trim(),
  };
  return apiPost<LembreteResponseDTO>('/lembretes/save', payload);
}

export async function dispararLembretePendente(
  id: number
): Promise<LembreteResponseDTO> {
  return apiPatch<LembreteResponseDTO>(`/lembretes/disparar/${id}`);
}

export async function cancelarLembrete(id: number): Promise<LembreteResponseDTO> {
  return apiPatch<LembreteResponseDTO>(`/lembretes/cancelar/${id}`);
}
