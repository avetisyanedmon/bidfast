const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';

export function getToken(): string | null {
  return localStorage.getItem('bidfast_token');
}

export function setToken(token: string): void {
  localStorage.setItem('bidfast_token', token);
}

export function clearToken(): void {
  localStorage.removeItem('bidfast_token');
}

function buildHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: buildHeaders(),
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data: unknown;
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok) {
    const message = (data as { error?: string }).error ?? `HTTP ${res.status}`;
    throw new Error(message);
  }

  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body: unknown) => request<T>('POST', path, body),
  patch: <T>(path: string, body: unknown) => request<T>('PATCH', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
};

// ─── Shared API types ────────────────────────────────────────────────────────

export interface Order {
  id: string;
  customer_id: string;
  origin_city: string;
  destination_city: string;
  cargo_type: string;
  weight: number;
  volume: number | null;
  pickup_date: string;
  description: string | null;
  budget: number | null;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  accepted_offer_id: string | null;
  created_at: string;
  offer_count?: number;
  customer_name?: string;
  customer_company?: string;
  customer_phone?: string;   // only present when requester is the accepted carrier
}

export interface Offer {
  id: string;
  order_id: string;
  carrier_id: string;
  price: number;
  estimated_days: number;
  note: string | null;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
  // joined from users (when listing offers for an order)
  carrier_name?: string;
  carrier_company?: string;
  carrier_avatar?: string;
  // joined from orders (when listing carrier's own offers via /mine)
  order_status?: 'open' | 'in_progress' | 'completed' | 'cancelled';
  origin_city?: string;
  destination_city?: string;
  cargo_type?: string;
}

export interface Message {
  id: string;
  order_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  sender_name?: string;
  sender_avatar?: string;
}

export interface ApiNotification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string | null;
  entity_id: string | null;
  is_read: boolean;
  created_at: string;
}

export interface BackendUser {
  id: string;
  full_name: string;
  company: string;
  role: 'customer' | 'carrier';
  phone: string;
  avatar_url?: string;
}
