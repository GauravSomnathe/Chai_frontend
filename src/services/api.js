const defaultApiUrl = '/api';
const configuredApiUrl = (import.meta.env.VITE_API_URL || defaultApiUrl).trim().replace(/\/+$/, '');
const API_URL = configuredApiUrl
  ? `${configuredApiUrl.replace(/\/api$/i, '')}/api`
  : '/api';

const FALLBACK_PRODUCTS = [
  {
    _id: 'fallback-1',
    name: 'Cutting Chai',
    category: 'Masala Blends',
    description: 'Half-glass kadak chai, just right for a quick break.',
    price: 15,
    weight: '100ml',
    stock: 100,
    image: '/images/cutting-chai.jpg',
  },
  {
    _id: 'fallback-2',
    name: 'Masala Chai',
    category: 'Masala Blends',
    description: 'Freshly crushed spices brewed with Assam tea and milk.',
    price: 20,
    weight: '150ml',
    stock: 100,
    image: '/images/masala-chai.jpg',
  },
  {
    _id: 'fallback-3',
    name: 'Adrak Chai',
    category: 'Masala Blends',
    description: 'Simmered with grated fresh ginger for a warm kick.',
    price: 20,
    weight: '150ml',
    stock: 100,
    image: '/images/adrak-chai.jpg',
  },
  {
    _id: 'fallback-4',
    name: 'Elaichi Chai',
    category: 'Masala Blends',
    description: 'Fragrant green cardamom pods steeped in creamy chai.',
    price: 25,
    weight: '150ml',
    stock: 100,
    image: '/images/elaichi-chai.jpg',
  },
];

async function request(path, options = {}) {
  let token = null;

  try {
    token = JSON.parse(localStorage.getItem('chai-auth-storage') || '{}')?.state?.token;
  } catch {
    localStorage.removeItem('chai-auth-storage');
  }

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 12_000);

  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.message || `Request failed (${res.status})`);
    }

    return data;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('The server is taking too long to respond. Please try again.');
    }
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export const api = {
  getProducts: async (category) => {
    try {
      const data = await request(
        `/products${category ? `?category=${encodeURIComponent(category)}` : ''}`
      );
      if (Array.isArray(data)) return data;
      throw new Error('The server returned an invalid product list.');
    } catch (error) {
      if (!import.meta.env.DEV) throw error;
    }
    return category
      ? FALLBACK_PRODUCTS.filter((p) => p.category === category)
      : FALLBACK_PRODUCTS;
  },
  getProduct: async (id) => {
    try {
      return await request(`/products/${id}`);
    } catch (error) {
      if (!import.meta.env.DEV) throw error;
      const found = FALLBACK_PRODUCTS.find((p) => p._id === id);
      if (found) return found;
      throw error;
    }
  },
  createOrder: (payload) =>
    request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  trackOrder: (orderNumber) => request(`/orders/track/${encodeURIComponent(orderNumber)}`),
  createRazorpayOrder: (orderId) =>
    request('/payments/razorpay/order', {
      method: 'POST',
      body: JSON.stringify({ orderId }),
    }),
  verifyRazorpayPayment: (payload) =>
    request('/payments/razorpay/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminLogin: (credentials) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  getAdminStats: () => request('/admin/stats'),
  getAdminOrders: () => request('/admin/orders'),
  updateOrderStatus: (id, status) =>
    request(`/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  upsertProduct: (product) =>
    request(product._id ? `/products/${product._id}` : '/products', {
      method: product._id ? 'PUT' : 'POST',
      body: JSON.stringify(product),
    }),
};
