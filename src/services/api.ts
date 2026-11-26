import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, API_TIMEOUT_MS, MENSAGENS_REDE } from '@/constants/api';

export interface ApiErrorOptions {
  status?: number;
  isTimeout?: boolean;
  isNetworkError?: boolean;
  isCanceled?: boolean;
}

/**
 * Erro padronizado para falhas de comunicação com a API REST.
 */
export class ApiHttpError extends Error {
  readonly status?: number;
  readonly isTimeout: boolean;
  readonly isNetworkError: boolean;
  readonly isCanceled: boolean;

  constructor(message: string, options: ApiErrorOptions = {}) {
    super(message);
    this.name = 'ApiHttpError';
    this.status = options.status;
    this.isTimeout = Boolean(options.isTimeout);
    this.isNetworkError = Boolean(options.isNetworkError);
    this.isCanceled = Boolean(options.isCanceled);
  }
}

/**
 * Cria um AbortController com timeout automático para evitar requisições travadas.
 */
export function criarAbortControllerComTimeout(timeoutMs: number = API_TIMEOUT_MS): {
  controller: AbortController;
  limparTimeout: () => void;
} {
  const controller = new AbortController();
  const timerId = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  return {
    controller,
    limparTimeout: () => clearTimeout(timerId),
  };
}

export function isRequestCanceled(error: unknown): boolean {
  if (error instanceof ApiHttpError) {
    return error.isCanceled;
  }
  return axios.isCancel(error);
}

function normalizarErroAxios(error: AxiosError): ApiHttpError {
  if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
    return new ApiHttpError('Requisição cancelada ou tempo limite excedido.', {
      isCanceled: true,
      isTimeout: true,
    });
  }

  if (error.code === 'ECONNABORTED') {
    return new ApiHttpError(MENSAGENS_REDE.ERRO_TIMEOUT, {
      isTimeout: true,
      isNetworkError: true,
    });
  }

  if (!error.response) {
    return new ApiHttpError(MENSAGENS_REDE.ERRO_CONEXAO, {
      isNetworkError: true,
    });
  }

  const status = error.response.status;
  const data = error.response.data as { message?: string } | undefined;
  const serverMessage = data?.message;
  const message =
    serverMessage ||
    (status >= 500
      ? 'Servidor indisponível no momento. Tente novamente em instantes.'
      : MENSAGENS_REDE.ERRO_CONEXAO);

  return new ApiHttpError(message, { status });
}

function configurarInterceptores(instance: AxiosInstance): AxiosInstance {
  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      config.headers.set('Accept', 'application/json');
      if (!config.headers.has('Content-Type')) {
        config.headers.set('Content-Type', 'application/json');
      }
      return config;
    },
    (error: AxiosError) => Promise.reject(normalizarErroAxios(error))
  );

  instance.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      return Promise.reject(normalizarErroAxios(error));
    }
  );

  return instance;
}

export const api = configurarInterceptores(
  axios.create({
    baseURL: API_BASE_URL,
    timeout: API_TIMEOUT_MS,
  })
);
