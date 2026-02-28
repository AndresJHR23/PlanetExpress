const API_BASE = '/api';

function getToken(): string | null {
  return localStorage.getItem('access_token');
}

export async function api<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (res.status === 401 && token) {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || Array.isArray(err.detail) ? err.detail[0] : 'Error');
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    api<{ access_token: string; refresh_token: string; user: User; expires_in: number }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (data: { email: string; full_name: string; password: string }) =>
    api<User>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  logout: () => api<{ message: string }>('/auth/logout', { method: 'POST' }),
  refresh: (refresh_token: string) =>
    api<{ access_token: string; refresh_token: string; user: User; expires_in: number }>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refresh_token }),
    }),
};

// Users
export const usersApi = {
  me: () => api<User>('/users/me'),
  list: () => api<User[]>('/users'),
  updateRole: (id: string, role: string) => api<User>(`/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),
  updateStatus: (id: string, is_active: boolean) => api<User>(`/users/${id}/status`, { method: 'PATCH', body: JSON.stringify({ is_active }) }),
};

// Shipments
export const shipmentsApi = {
  create: (data: ShipmentCreate) => api<Shipment>('/shipments', { method: 'POST', body: JSON.stringify(data) }),
  list: (status?: string) => api<Shipment[]>(status ? `/shipments?status=${status}` : '/shipments'),
  my: () => api<Shipment[]>('/shipments/my'),
  get: (id: string) => api<Shipment>(`/shipments/${id}`),
  process: (id: string, data: { assigned_route: string; shipping_price: number }) =>
    api<Shipment>(`/shipments/${id}/process`, { method: 'PATCH', body: JSON.stringify(data) }),
  updateStatus: (id: string, status: string) =>
    api<Shipment>(`/shipments/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  cancel: (id: string, cancel_reason?: string) =>
    api<Shipment>(`/shipments/${id}/cancel`, { method: 'PATCH', body: JSON.stringify({ cancel_reason: cancel_reason || null }) }),
};

// Dashboard
export const dashboardApi = {
  stats: () => api<{ processed: number; in_transit: number; delivered: number; cancelled: number }>('/dashboard/stats'),
};

// AI Chat (Futurama / Bender)
export const aiApi = {
  chat: (message: string) =>
    api<{ response: string }>('/ai/chat', { method: 'POST', body: JSON.stringify({ message }) }),
};

export type UserRole = 'admin' | 'agent' | 'customer';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export type ShipmentStatus = 'pending' | 'ready_for_transport' | 'in_transit' | 'delivered' | 'cancelled';
export type PackageType = 'fragile' | 'weapons' | 'regular';

export interface Shipment {
  id: string;
  customer_id: string;
  origin_galaxy: string;
  origin_planet: string;
  dest_galaxy: string;
  dest_planet: string;
  package_type: PackageType;
  weight_kg: number;
  is_urgent: boolean;
  status: ShipmentStatus;
  assigned_route: string | null;
  shipping_price: number | null;
  agent_id: string | null;
  cancel_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface ShipmentCreate {
  origin_galaxy: string;
  origin_planet: string;
  dest_galaxy: string;
  dest_planet: string;
  package_type: PackageType;
  weight_kg: number;
  is_urgent: boolean;
}
