/**
 * Shared authenticated API client for relative /api/* requests (Vercel-compatible).
 * Never logs Authorization headers or retries infinitely on 401/403.
 */

export function createAuthenticatedApiClient(getAccessToken) {
  return async function apiFetch(url, options = {}) {
    const safeUrl = url.startsWith('/') ? url : `/${url}`;
    const headers = new Headers(options.headers || {});
    if (!headers.has('Content-Type') && options.body && !(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }

    const token = typeof getAccessToken === 'function' ? await getAccessToken() : null;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const body =
      options.body &&
      typeof options.body === 'object' &&
      !(options.body instanceof FormData) &&
      !(options.body instanceof Blob) &&
      !(options.body instanceof URLSearchParams)
        ? JSON.stringify(options.body)
        : options.body;

    const response = await fetch(safeUrl, {
      ...options,
      body,
      headers,
      credentials: 'same-origin',
    });

    let data = null;
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      try {
        data = await response.json();
      } catch {
        data = null;
      }
    }

    if (!response.ok) {
      const err = new Error(data?.error || `Request failed with status ${response.status}`);
      err.status = response.status;
      err.data = data;
      throw err;
    }

    return data;
  };
}
