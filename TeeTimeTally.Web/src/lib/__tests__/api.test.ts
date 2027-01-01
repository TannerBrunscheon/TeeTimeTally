import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, DEFAULT_REQUEST_TIMEOUT_MS, apiFetch, registerTokenProvider } from '../api';

describe('apiFetch', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('attaches an AbortSignal timeout and Bearer token', async () => {
    let capturedInit: RequestInit | undefined;
    const provider = vi.fn(async () => 'token-1');
    registerTokenProvider(provider);

    globalThis.fetch = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      capturedInit = init;
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }) as typeof fetch;

    const result = await apiFetch<{ ok: boolean }>('/api/health');

    expect(result).toEqual({ ok: true });
    expect(DEFAULT_REQUEST_TIMEOUT_MS).toBe(15_000);
    expect(capturedInit?.signal).toBeInstanceOf(AbortSignal);
    expect(new Headers(capturedInit?.headers).get('Authorization')).toBe('Bearer token-1');
    expect(provider).toHaveBeenCalledTimes(1);
    expect(provider).toHaveBeenCalledWith(undefined);
  });

  it('composes caller abort signal with default timeout', async () => {
    const controller = new AbortController();
    controller.abort(new Error('cancelled-by-caller'));
    registerTokenProvider(async () => 'token-1');

    let observedAborted = false;
    globalThis.fetch = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      observedAborted = init?.signal?.aborted ?? false;
      throw init?.signal?.reason ?? new Error('aborted');
    }) as typeof fetch;

    await expect(apiFetch('/api/groups', { signal: controller.signal })).rejects.toThrow('cancelled-by-caller');
    expect(observedAborted).toBe(true);
  });

  it('retries once on 401 with forceRefresh=true and succeeds', async () => {
    const provider = vi.fn(async (opts?: { forceRefresh?: boolean }) =>
      opts?.forceRefresh ? 'fresh-token' : 'stale-token',
    );
    registerTokenProvider(provider);

    const authHeaders: Array<string | null> = [];
    globalThis.fetch = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      authHeaders.push(new Headers(init?.headers).get('Authorization'));
      if (authHeaders.length === 1) {
        return new Response(JSON.stringify({ title: 'Unauthorized' }), {
          status: 401,
          headers: { 'content-type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ id: 'group-1' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }) as typeof fetch;

    const data = await apiFetch<{ id: string }>('/api/groups/group-1');

    expect(data).toEqual({ id: 'group-1' });
    expect(authHeaders).toEqual(['Bearer stale-token', 'Bearer fresh-token']);
    expect(provider).toHaveBeenNthCalledWith(1, undefined);
    expect(provider).toHaveBeenNthCalledWith(2, { forceRefresh: true });
  });

  it('does not loop infinitely when 401 repeats after refresh', async () => {
    const provider = vi.fn(async () => 'token');
    registerTokenProvider(provider);

    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ detail: 'Still unauthorized' }), {
        status: 401,
        headers: { 'content-type': 'application/json' },
      }),
    );
    globalThis.fetch = fetchMock as typeof fetch;

    await expect(apiFetch('/api/groups')).rejects.toMatchObject({
      name: 'ApiError',
      status: 401,
      message: 'Still unauthorized',
    } satisfies Partial<ApiError>);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(provider).toHaveBeenCalledTimes(2);
  });
});
