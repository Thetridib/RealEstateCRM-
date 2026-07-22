const API_BASE = import.meta.env.VITE_API_URL || '/api'

let token: string | null = localStorage.getItem('token')

export function setAuthToken(t: string | null) {
  token = t
  if (t) localStorage.setItem('token', t)
  else localStorage.removeItem('token')
}

export function getToken() {
  return token
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })

  if (res.status === 401) {
    setAuthToken(null)
    window.location.href = '/login'
    throw new Error('Unauthorized')
  }

  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Request failed')
  return data
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<{ token: string; user: any; organization: any }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    register: (data: { email: string; password: string; name: string; organizationName: string }) =>
      request<{ token: string; user: any; organization: any }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    me: () => request<{ user: any; organization: any }>('/auth/me'),
  },
  dashboard: {
    stats: () => request<any>('/dashboard/stats'),
    charts: () => request<any>('/dashboard/charts'),
  },
  leads: {
    list: (params?: string) => request<any>(`/leads${params ? `?${params}` : ''}`),
    get: (id: string) => request<any>(`/leads/${id}`),
    create: (data: any) => request<any>('/leads', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/leads/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/leads/${id}`, { method: 'DELETE' }),
  },
  customers: {
    list: (params?: string) => request<any>(`/customers${params ? `?${params}` : ''}`),
    get: (id: string) => request<any>(`/customers/${id}`),
    create: (data: any) => request<any>('/customers', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/customers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/customers/${id}`, { method: 'DELETE' }),
  },
  properties: {
    list: (params?: string) => request<any>(`/properties${params ? `?${params}` : ''}`),
    get: (id: string) => request<any>(`/properties/${id}`),
    create: (data: any) => request<any>('/properties', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/properties/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/properties/${id}`, { method: 'DELETE' }),
  },
  deals: {
    list: (params?: string) => request<any>(`/deals${params ? `?${params}` : ''}`),
    get: (id: string) => request<any>(`/deals/${id}`),
    create: (data: any) => request<any>('/deals', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/deals/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/deals/${id}`, { method: 'DELETE' }),
  },
  siteVisits: {
    list: (params?: string) => request<any>(`/site-visits${params ? `?${params}` : ''}`),
    create: (data: any) => request<any>('/site-visits', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/site-visits/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  },
  tasks: {
    list: (params?: string) => request<any>(`/tasks${params ? `?${params}` : ''}`),
    create: (data: any) => request<any>('/tasks', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/tasks/${id}`, { method: 'DELETE' }),
  },
  users: {
    list: () => request<any>('/users'),
  },
  activities: {
    list: (params?: string) => request<any>(`/activities${params ? `?${params}` : ''}`),
    create: (data: any) => request<any>('/activities', { method: 'POST', body: JSON.stringify(data) }),
  },
}
