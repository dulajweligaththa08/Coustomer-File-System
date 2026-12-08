/**
 * Web API client — replaces window.electronAPI from the desktop build.
 * Every method returns { success: boolean, data?: any, user?: any, message?: string }
 * matching the shape the existing page components expect.
 */

const BASE = '/api'

async function request(path: string, options: RequestInit = {}) {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  return res.json()
}

export const api = {
  // ── Auth ────────────────────────────────────────────────────────────────────
  login:          (data: { email: string; password: string }) =>
    request('/auth/login',   { method: 'POST', body: JSON.stringify(data) }),

  logout:         () =>
    request('/auth/logout',  { method: 'POST' }),

  getSession:     () =>
    request('/auth/session'),

  getDashboardStats: () =>
    request('/auth/dashboard-stats'),

  // ── Customers ───────────────────────────────────────────────────────────────
  getCustomers:   (query: { search?: string } = {}) =>
    request(`/customers?search=${encodeURIComponent(query.search ?? '')}`),

  getCustomer:    (id: string) =>
    request(`/customers/${id}`),

  createCustomer: (data: any) =>
    request('/customers', { method: 'POST', body: JSON.stringify(data) }),

  updateCustomer: (data: any) => {
    const { id, ...rest } = data
    return request(`/customers/${id}`, { method: 'PATCH', body: JSON.stringify(rest) })
  },

  deleteCustomer: (id: string) =>
    request(`/customers/${id}`, { method: 'DELETE' }),

  updateChecklist: (data: { customerId: string; itemNo: number; received: boolean; dateReceived?: string }) =>
    request(`/customers/${data.customerId}/checklist`, { method: 'PATCH', body: JSON.stringify(data) }),

  // ── Documents ───────────────────────────────────────────────────────────────
  /**
   * Triggers a PDF download in the browser.
   * Returns { success: true } on success or { success: false, message } on error.
   */
  generateDocuments: async (customerId: string) => {
    try {
      const res = await fetch(`${BASE}/documents/generate/${customerId}`, {
        method: 'POST',
        credentials: 'include',
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        return { success: false, message: err.message || 'Generation failed' }
      }
      // Stream the PDF as a browser download
      const blob        = await res.blob()
      const disposition = res.headers.get('Content-Disposition') || ''
      const match       = disposition.match(/filename="(.+?)"/)
      const filename    = match ? match[1] : 'NovaNest_Document.pdf'
      const url         = URL.createObjectURL(blob)
      const a           = document.createElement('a')
      a.href     = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)
      return { success: true }
    } catch (err: any) {
      return { success: false, message: err.message }
    }
  },

  // DOCX generation is not yet implemented server-side.
  // This stub keeps the page components working without throwing.
  generateDocx: async (_customerId: string) => {
    return { success: false, message: 'DOCX generation is not available in the web version yet.' }
  },

  // ── Generated Files ─────────────────────────────────────────────────────────
  getGeneratedFiles: (customerId: string) =>
    request(`/customers/${customerId}`).then(r => ({ success: r.success, data: r.data?.generatedFiles ?? [] })),

  // ── Audit Logs ──────────────────────────────────────────────────────────────
  getAuditLogs: (query: { limit?: number; userId?: string; customerId?: string; action?: string } = {}) => {
    const params = new URLSearchParams()
    if (query.limit)      params.set('limit',      String(query.limit))
    if (query.userId)     params.set('userId',      query.userId)
    if (query.customerId) params.set('customerId',  query.customerId)
    if (query.action)     params.set('action',      query.action)
    return request(`/audit/logs?${params.toString()}`)
  },

  // ── Users ───────────────────────────────────────────────────────────────────
  getUsers:    () =>
    request('/users'),

  createUser:  (data: any) =>
    request('/users',       { method: 'POST',  body: JSON.stringify(data) }),

  updateUser:  (data: any) => {
    const { id, ...rest } = data
    return request(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(rest) })
  },

  deleteUser:  (id: string) =>
    request(`/users/${id}`, { method: 'DELETE' }),
}
