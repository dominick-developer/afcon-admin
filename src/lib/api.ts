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
export const footballAdminApi = {
  teams: (params?: { search?: string; teamType?: string; verificationStatus?: string }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.teamType) qs.set('teamType', params.teamType);
    if (params?.verificationStatus) qs.set('verificationStatus', params.verificationStatus);
    return api.get<any[]>(`/admin/football/teams?${qs.toString()}`);
  },
  createTeam: (body: any) => api.post('/admin/football/teams', body),
  updateTeam: (id: string, body: any) => api.patch(`/admin/football/teams/${id}`, body),
  verifyTeam: (id: string, status: string, reason?: string) =>
    api.patch(`/admin/football/teams/${id}/verify`, { status, reason }),

  matches: (params?: { status?: string; dataStatus?: string; tournamentId?: string }) => {
    const qs = new URLSearchParams();
    if (params?.status) qs.set('status', params.status);
    if (params?.dataStatus) qs.set('dataStatus', params.dataStatus);
    if (params?.tournamentId) qs.set('tournamentId', params.tournamentId);
    return api.get<any[]>(`/admin/football/matches?${qs.toString()}`);
  },
  createMatch: (body: any) => api.post('/admin/football/matches', body),
  updateMatchMeta: (id: string, body: any) => api.patch(`/admin/football/matches/${id}/meta`, body),
  submitScore: (id: string, body: any) => api.post(`/admin/football/matches/${id}/score`, body),
  submitStatus: (id: string, body: any) => api.post(`/admin/football/matches/${id}/status`, body),
  submitEvent: (id: string, body: any) => api.post(`/admin/football/matches/${id}/events`, body),

  changeLogs: (status?: string) =>
    api.get<any[]>(`/admin/football/change-logs${status ? `?status=${status}` : ''}`),
  getChangeLog: (id: string) => api.get<any>(`/admin/football/change-logs/${id}`),
  approveChangeLog: (id: string) => api.post(`/admin/football/change-logs/${id}/approve`),
  rejectChangeLog: (id: string, reason: string) =>
    api.post(`/admin/football/change-logs/${id}/reject`, { reason }),

  dataSources: () => api.get<any[]>('/admin/football/data-sources'),
  createDataSource: (body: any) => api.post('/admin/football/data-sources', body),
  updateDataSource: (id: string, body: any) => api.patch(`/admin/football/data-sources/${id}`, body),
};

export const newsAdminApi = {
  articles: (status?: string) =>
    api.get<any[]>(`/admin/news${status ? `?status=${status}` : ''}`),
  getArticle: (id: string) => api.get<any>(`/admin/news/${id}`),
  createArticle: (body: any) => api.post('/admin/news', body),
  approveArticle: (id: string) => api.post(`/admin/news/${id}/approve`),
  rejectArticle: (id: string, reason: string) =>
    api.post(`/admin/news/${id}/reject`, { reason }),
  deleteArticle: (id: string) => api.delete(`/admin/news/${id}`),
};

export const partnersAdminApi = {
  list: () => api.get<any[]>('/admin/partners'),
  get: (id: string) => api.get<any>(`/admin/partners/${id}`),
  create: (body: any) => api.post('/admin/partners', body),
  update: (id: string, body: any) => api.patch(`/admin/partners/${id}`, body),
  attachUser: (partnerId: string, userId: string) =>
    api.post(`/admin/partners/${partnerId}/users/${userId}`),
  detachUser: (userId: string) => api.delete(`/admin/partners/users/${userId}`),
};
export const teamRepAdminApi = {
  applications: (status?: string) =>
    api.get<any[]>(`/admin/team-representatives${status ? `?status=${status}` : ''}`),
  approve: (id: string) => api.post(`/admin/team-representatives/${id}/approve`),
  reject: (id: string, reason: string) =>
    api.post(`/admin/team-representatives/${id}/reject`, { reason }),
  suspend: (id: string) => api.post(`/admin/team-representatives/${id}/suspend`),
};

export const teamAnnouncementsAdminApi = {
  list: (status?: string) =>
    api.get<any[]>(`/admin/team-announcements${status ? `?status=${status}` : ''}`),
  approve: (id: string) => api.post(`/admin/team-announcements/${id}/approve`),
  reject: (id: string, reason: string) =>
    api.post(`/admin/team-announcements/${id}/reject`, { reason }),
};
export const analyticsAdminApi = {
  overview: () => api.get<any>('/admin/analytics/overview'),
  topTeams: (limit = 10) => api.get<any[]>(`/admin/analytics/top-teams?limit=${limit}`),
  userGrowth: (days = 30) => api.get<{ date: string; count: number }[]>(
    `/admin/analytics/user-growth?days=${days}`,
  ),
};
export const partnerNewsApi = {
  submit: (body: {
    title: string; summary?: string; body: string;
    coverUrl?: string; category?: string; tags?: string[]; sourceUrl?: string;
  }) => api.post<any>('/partner/news', body),
  myArticles: () => api.get<any[]>('/partner/news'),
  myArticle: (id: string) => api.get<any>(`/partner/news/${id}`),
};

export const adminUsersSearch = {
  search: (query: string) =>
    api.get<any>(`/admin/users?search=${encodeURIComponent(query)}&page=1`),
};