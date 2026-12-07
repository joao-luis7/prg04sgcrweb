/**
 * URL base da API REST, configurada via VITE_API_URL no .env.
 */
export const API_BASE_URL = (
  import.meta.env?.VITE_API_URL || 'http://localhost:8080'
).replace(/\/+$/, '');

/**
 * Erro padronizado para falhas HTTP e de rede da API.
 */
export class ApiError extends Error {
  constructor({
    message = 'Erro na comunicação com o servidor.',
    status = 0,
    error = 'Error',
    path = '',
    fieldErrors = [],
    cause,
  } = {}) {
    super(message, cause ? { cause } : undefined);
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

function buildUrl(path, params) {
  const isAbsolute = /^https?:\/\//i.test(path);
  const normalizedPath = isAbsolute
    ? path
    : path.startsWith('/')
      ? path
      : `/${path}`;

  let url = isAbsolute ? normalizedPath : `${API_BASE_URL}${normalizedPath}`;

  if (params && typeof params === 'object') {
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

function hasHeader(headers, targetName) {
  const lower = targetName.toLowerCase();
  return Object.keys(headers).some((key) => key.toLowerCase() === lower);
}

function parseResponseBody(rawText, contentType) {
  if (!rawText) {
    return null;
  }
  const looksLikeJson =
    contentType.includes('application/json') ||
    rawText.trimStart().startsWith('{') ||
    rawText.trimStart().startsWith('[');

  if (!looksLikeJson) {
    return rawText;
  }

  try {
    return JSON.parse(rawText);
  } catch {
    return rawText;
  }
}

/**
 * Executa uma requisição HTTP centralizada contra a API do backsgcrweb.
 */
export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    params,
    body,
    headers = {},
    ...restOptions
  } = options;

  const url = buildUrl(path, params);
  const requestHeaders = { ...headers };

  if (!hasHeader(requestHeaders, 'Accept')) {
    requestHeaders.Accept = 'application/json';
  }

  const isFormData =
    typeof FormData !== 'undefined' && body instanceof FormData;
  const isBlob = typeof Blob !== 'undefined' && body instanceof Blob;
  const isSearchParams = body instanceof URLSearchParams;

  let serializedBody = body;
  if (body !== undefined && body !== null) {
    if (!isFormData && !isBlob && !isSearchParams && typeof body !== 'string') {
      serializedBody = JSON.stringify(body);
    }
    if (!isFormData && !hasHeader(requestHeaders, 'Content-Type')) {
      requestHeaders['Content-Type'] = 'application/json';
    }
  }

  const fetchOptions = {
    method,
    headers: requestHeaders,
    ...restOptions,
  };

  if (serializedBody !== undefined) {
    fetchOptions.body = serializedBody;
  }

  let response;
  try {
    response = await fetch(url, fetchOptions);
  } catch (networkError) {
    if (networkError?.name === 'AbortError') {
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
    return null;
  }

  const rawText = await response.text();
  const contentType = response.headers?.get('content-type') || '';
  const data = parseResponseBody(rawText, contentType);

  if (!response.ok) {
    const isJsonObject = data !== null && typeof data === 'object';
    const message =
      (isJsonObject && data.message) ||
      `Erro na comunicação com o servidor (HTTP ${response.status}).`;

    throw new ApiError({
      status: (isJsonObject && data.status) ?? response.status,
      error: (isJsonObject && data.error) ?? response.statusText,
      message,
      path: (isJsonObject && data.path) ?? path,
      fieldErrors:
        isJsonObject && Array.isArray(data.fieldErrors) ? data.fieldErrors : [],
    });
  }

  return data;
}

export const apiGet = (path, options = {}) =>
  apiRequest(path, { ...options, method: 'GET' });

export const apiPost = (path, body, options = {}) =>
  apiRequest(path, { ...options, method: 'POST', body });

export const apiPut = (path, body, options = {}) =>
  apiRequest(path, { ...options, method: 'PUT', body });

export const apiPatch = (path, body, options = {}) =>
  apiRequest(path, { ...options, method: 'PATCH', body });

export const apiDelete = (path, options = {}) =>
  apiRequest(path, { ...options, method: 'DELETE' });
