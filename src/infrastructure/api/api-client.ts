import type { PaginaResponseDTO } from '../types/paginacao-types.ts';

/**
 * Erro de validação por campo retornado pelo GlobalExceptionHandler do backsgcrweb.
 */
export interface FieldValidationError {
  field: string;
  message: string;
}

/**
 * Contrato de erro padronizado (ErrorResponse) retornado pelo backsgcrweb.
 */
export interface ErrorResponse {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  path?: string;
  fieldErrors?: FieldValidationError[];
}

/**
 * Parâmetros de query string aceitos pelos wrappers HTTP.
 */
export type QueryParams = Record<string, string | number | boolean | null | undefined>;

/**
 * Opções aceitas por apiRequest.
 */
export interface ApiRequestOptions extends Omit<RequestInit, 'body' | 'headers'> {
  params?: QueryParams;
  body?: unknown;
  headers?: Record<string, string>;
}

/**
 * Opções para construção de uma instância de ApiError.
 */
export interface ApiErrorOptions {
  message?: string;
  status?: number;
  error?: string;
  path?: string;
  fieldErrors?: FieldValidationError[];
  cause?: unknown;
}

export type ProvedorTokenSessao = () => string | null;
export type ManipuladorSessaoExpirada = () => void;

let provedorTokenSessao: ProvedorTokenSessao | null = null;
let manipuladorSessaoExpirada: ManipuladorSessaoExpirada | null = null;

export function registrarProvedorToken(provedor: ProvedorTokenSessao | null): void {
  provedorTokenSessao = provedor;
}

export function registrarManipuladorSessaoExpirada(
  manipulador: ManipuladorSessaoExpirada | null
): void {
  manipuladorSessaoExpirada = manipulador;
}

function ehRotaAutenticacaoPublica(path: string): boolean {
  const caminhoSemQuery = path.split('?')[0].replace(/\/+$/, '');
  const caminhoNormalizado = caminhoSemQuery.startsWith('/')
    ? caminhoSemQuery
    : `/${caminhoSemQuery}`;
  return caminhoNormalizado.endsWith('/funcionarios/autenticar');
}

/**
 * URL base da API REST, configurada via VITE_API_URL no .env.
 */
export const API_BASE_URL: string = (
  import.meta.env?.VITE_API_URL || 'http://localhost:8080'
).replace(/\/+$/, '');

/**
 * Erro padronizado para falhas HTTP e de rede da API.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly error: string;
  readonly path: string;
  readonly fieldErrors: FieldValidationError[];
  readonly cause?: unknown;

  constructor({
    message = 'Erro na comunicação com o servidor.',
    status = 0,
    error = 'Error',
    path = '',
    fieldErrors = [],
    cause,
  }: ApiErrorOptions = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.error = error;
    this.path = path;
    this.fieldErrors = Array.isArray(fieldErrors) ? fieldErrors : [];
    if (cause !== undefined) {
      this.cause = cause;
    }
  }
}

function buildUrl(path: string, params?: QueryParams): string {
  const isAbsolute = /^https?:\/\//i.test(path);
  const normalizedPath = isAbsolute
    ? path
    : path.startsWith('/')
      ? path
      : `/${path}`;

  let url = isAbsolute ? normalizedPath : `${API_BASE_URL}${normalizedPath}`;

  if (params) {
    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    }
    const query = searchParams.toString();
    if (query) {
      url += `${url.includes('?') ? '&' : '?'}${query}`;
    }
  }

  return url;
}

function hasHeader(headers: Record<string, string>, targetName: string): boolean {
  const lower = targetName.toLowerCase();
  return Object.keys(headers).some((key) => key.toLowerCase() === lower);
}

function parseResponseBody(rawText: string, contentType: string): unknown {
  if (!rawText) {
    return null;
  }

  const trimmed = rawText.trimStart();
  const looksLikeJson =
    contentType.includes('application/json') ||
    trimmed.startsWith('{') ||
    trimmed.startsWith('[');

  if (!looksLikeJson) {
    return rawText;
  }

  try {
    return JSON.parse(rawText) as unknown;
  } catch {
    return rawText;
  }
}

function isErrorResponseObject(data: unknown): data is ErrorResponse {
  return data !== null && typeof data === 'object' && !Array.isArray(data);
}

function isRawBodyInit(value: unknown): value is BodyInit {
  return (
    typeof value === 'string' ||
    (typeof FormData !== 'undefined' && value instanceof FormData) ||
    (typeof Blob !== 'undefined' && value instanceof Blob) ||
    value instanceof URLSearchParams
  );
}

/**
 * Executa uma requisição HTTP centralizada contra a API do backsgcrweb.
 */
export async function apiRequest<TResponse = unknown>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<TResponse> {
  const {
    method = 'GET',
    params,
    body,
    headers = {},
    ...restOptions
  } = options;

  const url = buildUrl(path, params);
  const requestHeaders: Record<string, string> = { ...headers };

  if (!hasHeader(requestHeaders, 'Accept')) {
    requestHeaders.Accept = 'application/json';
  }

  if (!ehRotaAutenticacaoPublica(path) && !hasHeader(requestHeaders, 'Authorization')) {
    const tokenAtual = provedorTokenSessao?.();
    if (tokenAtual) {
      requestHeaders.Authorization = `Bearer ${tokenAtual}`;
    }
  }

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  let serializedBody: BodyInit | undefined;
  if (body !== undefined && body !== null) {
    if (isRawBodyInit(body)) {
      serializedBody = body;
    } else {
      serializedBody = JSON.stringify(body);
    }
    if (!isFormData && !hasHeader(requestHeaders, 'Content-Type')) {
      requestHeaders['Content-Type'] = 'application/json';
    }
  }

  const fetchOptions: RequestInit = {
    method,
    headers: requestHeaders,
    ...restOptions,
  };

  if (serializedBody !== undefined) {
    fetchOptions.body = serializedBody;
  }

  let response: Response;
  try {
    response = await fetch(url, fetchOptions);
  } catch (networkError: unknown) {
    if (networkError instanceof Error && networkError.name === 'AbortError') {
      throw networkError;
    }
    throw new ApiError({
      status: 0,
      error: 'Network Error',
      message:
        'Não foi possível conectar ao servidor. Verifique se a API está em execução.',
      path,
      fieldErrors: [],
      cause: networkError,
    });
  }

  if (response.status === 204 || response.status === 205) {
    return null as TResponse;
  }

  const rawText = await response.text();
  const contentType = response.headers?.get('content-type') || '';
  const data = parseResponseBody(rawText, contentType);

  if (!response.ok) {
    const errorPayload = isErrorResponseObject(data) ? data : null;
    const statusFinal = errorPayload?.status ?? response.status;

    if (statusFinal === 401 && !ehRotaAutenticacaoPublica(path)) {
      manipuladorSessaoExpirada?.();
    }

    const message =
      errorPayload?.message ||
      `Erro na comunicação com o servidor (HTTP ${response.status}).`;

    throw new ApiError({
      status: statusFinal,
      error: errorPayload?.error ?? response.statusText,
      message,
      path: errorPayload?.path ?? path,
      fieldErrors: Array.isArray(errorPayload?.fieldErrors)
        ? errorPayload.fieldErrors
        : [],
    });
  }

  return data as TResponse;
}

export type ApiRequestShortcutOptions = Omit<ApiRequestOptions, 'method' | 'body'>;

export const apiGet = <TResponse = unknown>(
  path: string,
  options: ApiRequestShortcutOptions = {}
): Promise<TResponse> => apiRequest<TResponse>(path, { ...options, method: 'GET' });

export const apiPost = <TResponse = unknown>(
  path: string,
  body?: unknown,
  options: ApiRequestShortcutOptions = {}
): Promise<TResponse> =>
  apiRequest<TResponse>(path, { ...options, method: 'POST', body });

export const apiPut = <TResponse = unknown>(
  path: string,
  body?: unknown,
  options: ApiRequestShortcutOptions = {}
): Promise<TResponse> =>
  apiRequest<TResponse>(path, { ...options, method: 'PUT', body });

export const apiPatch = <TResponse = unknown>(
  path: string,
  body?: unknown,
  options: ApiRequestShortcutOptions = {}
): Promise<TResponse> =>
  apiRequest<TResponse>(path, { ...options, method: 'PATCH', body });

export const apiDelete = <TResponse = unknown>(
  path: string,
  options: ApiRequestShortcutOptions = {}
): Promise<TResponse> =>
  apiRequest<TResponse>(path, { ...options, method: 'DELETE' });

/**
 * Consulta um endpoint paginado ordenado pelos registros mais recentes e devolve o array content.
 */
export async function listarRecentesPaginado<TItem>(
  path: string,
  limite = 5
): Promise<TItem[]> {
  const pagina = await apiGet<PaginaResponseDTO<TItem>>(path, {
    params: { page: 0, size: limite, sort: 'dataHora,desc' },
  });

  return Array.isArray(pagina?.content) ? pagina.content : [];
}
