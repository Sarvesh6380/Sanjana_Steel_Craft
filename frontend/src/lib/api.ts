const isProduction =
  process.env.NODE_ENV === 'production' ||
  (typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1');

const DEFAULT_API = isProduction
  ? 'https://sanjana-steel-craft-backend.onrender.com/api'
  : 'http://localhost:4000/api';

const API = process.env.NEXT_PUBLIC_API_URL || DEFAULT_API;

export async function api<T = any>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let res: Response;
  try {
    res = await fetch(`${API}${path}`, { ...options, headers, cache: 'no-store' });
  } catch (err) {
    throw new Error('Unable to connect to the server. Please check your network connection or verify the API is running.');
  }

  if (res.status === 429) {
    throw new Error('Too many requests. Please wait a few moments before trying again.');
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && token && typeof window !== 'undefined') {
      sessionStorage.removeItem('steelcraft-admin-token');
      window.dispatchEvent(new Event('steelcraft-session-expired'));
      throw new Error('Your session has expired. Please sign in again.');
    }
    if (res.status === 403) {
      throw new Error(data.error || 'Insufficient permissions. You do not have access to perform this action.');
    }
    throw new Error(data.error || data.message || `Request failed with status ${res.status}`);
  }

  return data as T;
}

export { API };
