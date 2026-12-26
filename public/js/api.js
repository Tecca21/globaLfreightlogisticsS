const TOKEN_STORAGE_KEY = 'gfl_admin_token';

export function getStoredToken() {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    else sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

async function request(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  const isFormData = options.body instanceof FormData;
  if (!isFormData && options.body !== undefined && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const token = getStoredToken();
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    credentials: 'include',
    ...options,
    headers,
    body: isFormData || options.body === undefined ? options.body : JSON.stringify(options.body)
  });

  const contentType = res.headers.get('content-type') || '';
  let data = null;
  if (contentType.includes('application/json')) {
    data = await res.json();
  } else {
    const text = await res.text();
    data = { message: text };
  }

  if (!res.ok) {
    const err = new Error(data?.error || data?.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.payload = data;
    throw err;
  }
  return data;
}

export const api = {
  // Public tracking (strictly database-backed)
  trackShipment(trackingNumber) {
    return request(`/api/track/${encodeURIComponent(String(trackingNumber || '').trim())}`);
  },

  submitInquiry(payload) {
    return request('/api/inquiries', { method: 'POST', body: payload });
  },

  // Auth
  authStatus() {
    return request('/api/auth/status');
  },
  async setupAdmin(payload) {
    const data = await request('/api/auth/setup', { method: 'POST', body: payload });
    if (data.token) setStoredToken(data.token);
    return data;
  },
  async login(payload) {
    const data = await request('/api/auth/login', { method: 'POST', body: payload });
    if (data.token) setStoredToken(data.token);
    return data;
  },
  async logout() {
    try {
      await request('/api/auth/logout', { method: 'POST' });
    } finally {
      setStoredToken('');
    }
  },
  me() {
    return request('/api/auth/me');
  },

  // Admin Users
  getUsers() {
    return request('/api/auth/users');
  },
  createUser(payload) {
    return request('/api/auth/users', { method: 'POST', body: payload });
  },
  updateUser(id, payload) {
    return request(`/api/auth/users/${id}`, { method: 'PATCH', body: payload });
  },

  // Admin Dashboard & Shipments
  getStats() {
    return request('/api/admin/stats');
  },
  generateTrackingNumber() {
    return request('/api/admin/generate-tracking-number', { method: 'POST' });
  },
  getShipments(params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== '' && v !== undefined && v !== null) qs.set(k, String(v));
    });
    return request(`/api/admin/shipments?${qs.toString()}`);
  },
  getShipment(id) {
    return request(`/api/admin/shipments/${id}`);
  },
  createShipment(payload) {
    return request('/api/admin/shipments', { method: 'POST', body: payload });
  },
  updateShipment(id, payload) {
    return request(`/api/admin/shipments/${id}`, { method: 'PATCH', body: payload });
  },
  deleteShipment(id) {
    return request(`/api/admin/shipments/${id}`, { method: 'DELETE' });
  },
  addTrackingEvent(shipmentId, payload) {
    return request(`/api/admin/shipments/${shipmentId}/events`, { method: 'POST', body: payload });
  },
  deleteTrackingEvent(shipmentId, eventId) {
    return request(`/api/admin/shipments/${shipmentId}/events/${eventId}`, { method: 'DELETE' });
  },
  uploadDocument(shipmentId, formData) {
    return request(`/api/admin/shipments/${shipmentId}/documents`, {
      method: 'POST',
      body: formData
    });
  },
  deleteDocument(docId) {
    return request(`/api/admin/documents/${docId}`, { method: 'DELETE' });
  },
  getCustomers(q = '') {
    const qs = q ? `?q=${encodeURIComponent(q)}` : '';
    return request(`/api/admin/customers${qs}`);
  },
  createCustomer(payload) {
    return request('/api/admin/customers', { method: 'POST', body: payload });
  },
  updateCustomer(id, payload) {
    return request(`/api/admin/customers/${id}`, { method: 'PATCH', body: payload });
  },
  deleteCustomer(id) {
    return request(`/api/admin/customers/${id}`, { method: 'DELETE' });
  },
  getInquiries() {
    return request('/api/admin/inquiries');
  },
  updateInquiry(id, status) {
    return request(`/api/admin/inquiries/${id}`, { method: 'PATCH', body: { status } });
  },
  getAuditLogs() {
    return request('/api/admin/audit-logs');
  }
};
