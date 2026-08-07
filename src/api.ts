import type { Contact, ContactInput } from './types'

const BASE_URL = '/api'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${res.statusText}`)
  }
  return res.json() as Promise<T>
}

export const api = {
  list: () => request<Contact[]>(`${BASE_URL}/contacts`),
  create: (data: ContactInput) =>
    request<Contact>(`${BASE_URL}/contacts`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: number, data: ContactInput) =>
    request<Contact>(`${BASE_URL}/contacts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  remove: (id: number) =>
    request<void>(`${BASE_URL}/contacts/${id}`, { method: 'DELETE' }),
}
