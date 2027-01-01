export class ApiError extends Error {
  public readonly status: number;
  public readonly details?: Record<string, string[]>;

  constructor(message: string, status: number, details?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export function getErrorMessage(error: unknown, fallback = 'An unexpected error occurred.'): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export interface TokenProviderOptions {
  forceRefresh?: boolean;
}

type TokenProvider = (options?: TokenProviderOptions) => Promise<string | undefined>;

let tokenProvider: TokenProvider | null = null;

export function registerTokenProvider(provider: TokenProvider): void {
  tokenProvider = provider;
}

export const DEFAULT_REQUEST_TIMEOUT_MS = 15_000;

const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

function buildRequestSignal(callerSignal?: AbortSignal | null): AbortSignal {
  const timeoutSignal = AbortSignal.timeout(DEFAULT_REQUEST_TIMEOUT_MS);
  if (!callerSignal) return timeoutSignal;
  return AbortSignal.any([callerSignal, timeoutSignal]);
}

async function performFetch(
  path: string,
  init: RequestInit,
  forceRefresh: boolean,
): Promise<Response> {
  const headers = new Headers(init.headers);
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (tokenProvider) {
    const token = await tokenProvider(forceRefresh ? { forceRefresh: true } : undefined);
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  return fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    signal: buildRequestSignal(init.signal),
  });
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response = await performFetch(path, init, false);

  if (response.status === 401 && tokenProvider) {
    response = await performFetch(path, init, true);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('json');
  const body = isJson ? await response.json().catch(() => null) : await response.text().catch(() => '');

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    let details: Record<string, string[]> | undefined;

    if (body && typeof body === 'object') {
      if (body.errors && typeof body.errors === 'object') {
        details = body.errors;
        const firstErr = Object.values(body.errors).flat()[0];
        if (typeof firstErr === 'string') message = firstErr;
      }
      if (typeof body.detail === 'string' && body.detail) {
        message = body.detail;
      } else if (typeof body.message === 'string' && body.message) {
        message = body.message;
      } else if (typeof body.title === 'string' && body.title && !details) {
        message = body.title;
      }
    } else if (typeof body === 'string' && body.trim()) {
      message = body;
    }

    throw new ApiError(message, response.status, details);
  }

  return body as T;
}
