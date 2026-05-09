const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function normalizeJsonApiResource(resource) {
  if (!resource) return resource;
  if (!resource.attributes) return resource;

  return {
    id: resource.id,
    ...resource.attributes,
  };
}

function normalizeJsonApi(response) {
  if (!response?.data) return response;

  if (Array.isArray(response.data)) {
    return response.data.map(normalizeJsonApiResource);
  }

  return normalizeJsonApiResource(response.data);
}

class ApiClient {
  constructor() {
    this.token = localStorage.getItem('auth_token');
  }

  setToken(token) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }

  async request(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw {
        status: response.status,
        message: error.message || 'Erro na requisição',
        errors: error.errors,
      };
    }

    return response.json();
  }

  async normalizedRequest(endpoint, options = {}) {
    return normalizeJsonApi(await this.request(endpoint, options));
  }

  // Auth endpoints
  login(email_address, password) {
    return this.request('/session', {
      method: 'POST',
      body: JSON.stringify({ email_address, password }),
    });
  }

  signup(email_address, password, password_confirmation, tenant_name) {
    return this.request('/registrations', {
      method: 'POST',
      body: JSON.stringify({
        registration: {
          email_address,
          password,
          password_confirmation,
          tenant_name,
        },
      }),
    });
  }

  profile() {
    return this.request('/api/v1/profile');
  }

  logout() {
    this.clearToken();
    return this.request('/session', { method: 'DELETE' });
  }

  // Wallet endpoints
  deposit(amount, idempotencyKey) {
    return this.normalizedRequest('/api/v1/deposits', {
      method: 'POST',
      headers: { 'Idempotency-Key': idempotencyKey },
      body: JSON.stringify({ deposit: { amount } }),
    });
  }

  withdrawal(amount, idempotencyKey) {
    return this.normalizedRequest('/api/v1/withdrawals', {
      method: 'POST',
      headers: { 'Idempotency-Key': idempotencyKey },
      body: JSON.stringify({ withdrawal: { amount } }),
    });
  }

  transfer({ recipientId, amount, currency = 'USD', reference }, idempotencyKey) {
    return this.normalizedRequest('/api/v1/transfers', {
      method: 'POST',
      headers: { 'Idempotency-Key': idempotencyKey },
      body: JSON.stringify({
        transfer: {
          recipient_id: recipientId,
          amount,
          currency,
          reference,
        },
      }),
    });
  }

  getTransactions() {
    return this.normalizedRequest('/api/v1/transactions');
  }

  getTenantUsers() {
    return this.request('/api/v1/tenant_users');
  }

  // Batch deposits
  batchDeposits(deposits, idempotencyKey) {
    return this.request('/api/v1/batch_deposits', {
      method: 'POST',
      headers: { 'Idempotency-Key': idempotencyKey },
      body: JSON.stringify({ deposits }),
    });
  }

  getBatchDeposit(id) {
    return this.request(`/api/v1/batch_deposits/${id}`);
  }
}

export default new ApiClient();
