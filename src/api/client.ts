import type { Result } from '../types/backend';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '');
const TOKEN_KEY = 'yxshop_app_token';

export class ApiError extends Error {
  status?: number;
  code?: number;

  constructor(message: string, options: { status?: number; code?: number } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status;
    this.code = options.code;
  }
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

function buildUrl(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const text = await response.text();
  const payload = text ? JSON.parse(text) as Result<T> : ({ code: response.status, msg: response.statusText, data: null } as Result<T>);

  if (response.status === 401) {
    clearToken();
    window.dispatchEvent(new CustomEvent('yxshop:unauthorized'));
    throw new ApiError(payload.msg || '请先登录', { status: response.status, code: payload.code });
  }

  if (!response.ok) {
    throw new ApiError(payload.msg || response.statusText, { status: response.status, code: payload.code });
  }

  if (payload.code !== 200) {
    throw new ApiError(payload.msg || '请求失败', { status: response.status, code: payload.code });
  }

  return payload.data;
}

export async function request<T>(path: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers);
  const token = getToken();

  if (!headers.has('Content-Type') && options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(buildUrl(path), {
    ...options,
    headers,
  });

  return parseResponse<T>(response);
}

/**
 * Upload a file via multipart/form-data.
 * Returns the uploaded file URL (from MediaAssetVo.fileUrl).
 */
export async function uploadFile(file: File, bizType?: string): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  if (bizType) form.append('bizType', bizType);

  const token = getToken();
  const headers = new Headers();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(buildUrl('/files/upload'), {
    method: 'POST',
    headers,
    body: form,
  });

  const payload = await response.json() as { code: number; msg: string; data: { fileUrl: string } };
  if (!response.ok || payload.code !== 200) {
    throw new ApiError(payload.msg || '上传失败', { status: response.status, code: payload.code });
  }
  return payload.data.fileUrl;
}

export const apiClient = {
  get<T>(path: string, options?: RequestInit) {
    return request<T>(path, { ...options, method: 'GET' });
  },
  post<T>(path: string, body?: unknown, options?: RequestInit) {
    return request<T>(path, {
      ...options,
      method: 'POST',
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  },
  put<T>(path: string, body?: unknown, options?: RequestInit) {
    return request<T>(path, {
      ...options,
      method: 'PUT',
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  },
  delete<T>(path: string, body?: unknown, options?: RequestInit) {
    return request<T>(path, {
      ...options,
      method: 'DELETE',
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  },
};
