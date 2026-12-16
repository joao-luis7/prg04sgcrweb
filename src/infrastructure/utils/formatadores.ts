import { ApiError } from '../api/api-client.ts';

const formatadorMoeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const formatadorData = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const formatadorDataHora = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/**
 * Formata um valor numérico em Real brasileiro (R$ 0,00).
 */
export function formatarMoedaBRL(valor: number): string {
  const valorSeguro = Number.isFinite(valor) ? valor : 0;
  return formatadorMoeda.format(valorSeguro);
}

/**
 * Formata uma data (Date ou string ISO) para o padrão DD/MM/YYYY.
 */
export function formatarDataBR(data: Date | string | null | undefined): string {
  if (!data) {
    return '—';
  }

  if (data instanceof Date) {
    return Number.isNaN(data.getTime()) ? '—' : formatadorData.format(data);
  }

  const texto = data.trim();
  if (!texto) {
    return '—';
  }

  const dataConvertida = new Date(texto);
  if (Number.isNaN(dataConvertida.getTime())) {
    return '—';
  }

  return formatadorData.format(dataConvertida);
}

/**
 * Formata uma string ISO de data e hora para o padrão DD/MM/YYYY HH:mm.
 */
export function formatarDataHoraBR(dataIso: string | null | undefined): string {
  if (!dataIso) {
    return '—';
  }

  const texto = dataIso.trim();
  if (!texto || Number.isNaN(Date.parse(texto))) {
    return '—';
  }

  return formatadorDataHora.format(new Date(texto)).replace(',', '');
}

/**
 * Extrai apenas os dígitos numéricos de um telefone, limitando a 11 caracteres.
 */
export function extrairDigitosTelefone(valor: string): string {
  return valor.replace(/\D/g, '').slice(0, 11);
}

/**
 * Aplica máscara progressiva de telefone brasileiro ((00) 90000-0000) durante a digitação.
 */
export function formatarMascaraTelefone(valor: string): string {
  const digitos = extrairDigitosTelefone(valor);
  if (digitos.length <= 2) {
    return digitos;
  }
  if (digitos.length <= 7) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  }
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}

/**
 * Formata um telefone brasileiro de 10 ou 11 dígitos para exibição legível.
 */
export function formatarTelefoneBR(telefone: string | null | undefined): string {
  const digitos = extrairDigitosTelefone(telefone ?? '');

  if (digitos.length === 11) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
  }

  if (digitos.length === 10) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  }

  return telefone?.trim() || '—';
}

/**
 * Mapeia erros de validação por campo retornados pelo ApiError, preservando a primeira mensagem por campo.
 */
export function mapearErrosCamposApi(erro: unknown): Record<string, string> {
  if (!(erro instanceof ApiError) || erro.fieldErrors.length === 0) {
    return {};
  }

  const errosMapeados: Record<string, string> = {};
  for (const item of erro.fieldErrors) {
    if (item.field && !(item.field in errosMapeados)) {
      errosMapeados[item.field] = item.message;
    }
  }
  return errosMapeados;
}

/**
 * Extrai uma mensagem amigável de erro a partir de ApiError, Error padrão ou fallback.
 */
export function extrairMensagemErroApi(erro: unknown, mensagemPadrao: string): string {
  if (erro instanceof ApiError && erro.message.trim().length > 0) {
    return erro.message;
  }

  if (erro instanceof Error && erro.message.trim().length > 0) {
    return erro.message;
  }

  return mensagemPadrao;
}

/**
 * Remove a mensagem de erro de um campo específico sem recriar o objeto quando ausente.
 */
export function limparErroCampo(
  erros: Record<string, string>,
  campo: string
): Record<string, string> {
  if (!(campo in erros)) {
    return erros;
  }

  const proximo = { ...erros };
  delete proximo[campo];
  return proximo;
}
