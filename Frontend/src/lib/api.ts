import { sessionStore } from '@/store/session.store';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== 'undefined' && window.location.hostname !== 'localhost'
    ? '/api/v1'
    : 'http://localhost:4000/api/v1');

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiRequest<T = any>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    formData?: FormData;
    headers?: Record<string, string>;
  } = {}
): Promise<T> {
  const token = sessionStore.getAccessToken();
  const headers: Record<string, string> = { ...(options.headers ?? {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!options.formData && options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    credentials: 'include',
    body: options.formData ? options.formData : options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const payload = await res.json().catch(() => ({ success: false, error: { message: 'Invalid JSON response' } }));

  if (!res.ok || payload?.success === false) {
    const err = payload?.error ?? {};
    throw new ApiError(res.status, err.code || 'API_ERROR', err.message || `Request failed (${res.status})`, err.details);
  }

  return payload.data as T;
}
