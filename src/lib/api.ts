import { auth } from './auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3100/api/v1';

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = auth.getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });

  let body: any = null;
  try { body = await res.json(); } catch { /* noop */ }

  if (!res.ok) {
    if (res.status === 401 && typeof window !== 'undefined') {
      auth.clear();
      window.location.href = '/login';
    }
    throw new ApiError(
      body?.message ?? `Request failed with ${res.status}`,
      res.status,
      body?.error?.code,
    );
  }

  return (body?.data ?? body) as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path, { method: 'GET' }),
  post: <T>(path: string, body?: any) => request<T>(path, {
    method: 'POST', body: body ? JSON.stringify(body) : undefined,
  }),
  patch: <T>(path: string, body?: any) => request<T>(path, {
    method: 'PATCH', body: body ? JSON.stringify(body) : undefined,
  }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

// Admin API helpers (Section 31)
export const adminApi = {
  dashboard: () => api.get<any>('/admin/dashboard'),
  users: (params?: { page?: number; search?: string; status?: string }) => {
    const qs = new URLSearchParams();
    if (params?.page) qs.set('page', String(params.page));
    if (params?.search) qs.set('search', params.search);
    if (params?.status) qs.set('status', params.status);
    return api.get<any>(`/admin/users?${qs.toString()}`);
  },
  updateUserStatus: (userId: string, status: string, reason?: string) =>
    api.patch(`/admin/users/${userId}/status`, { status, reason }),
  businesses: (params?: { status?: string; page?: number }) => {
    const qs = new URLSearchParams();
    if (params?.status) qs.set('status', params.status);
    if (params?.page) qs.set('page', String(params.page));
    return api.get<any>(`/admin/businesses?${qs.toString()}`);
  },
  verifyBusiness: (businessId: string, status: 'VERIFIED' | 'REJECTED', notes?: string) =>
    api.patch(`/admin/businesses/${businessId}/verification`, { status, notes }),
  reports: (status?: string) =>
    api.get<any>(`/admin/reports${status ? `?status=${status}` : ''}`),
  auditLogs: (params?: { page?: number; action?: string }) => {
    const qs = new URLSearchParams();
    if (params?.page) qs.set('page', String(params.page));
    if (params?.action) qs.set('action', params.action);
    return api.get<any>(`/admin/audit-logs?${qs.toString()}`);
  },
  settings: () => api.get<any>('/admin/settings'),
  updateSetting: (key: string, value: any) => api.patch(`/admin/settings/${key}`, { value }),
};

export const adminOverviewApi = {
  getOverview: (module: string) => api.get<{
    module: string;
    stats: { label: string; value: number | string; color?: string }[];
    columns: string[];
    items: { id: string; values: string[] }[];
    error?: string;
  }>(`/admin/overview/${module}`),
};
