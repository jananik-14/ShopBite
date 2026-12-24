import api from './api';

export const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80';

export async function getCategories() {
  const res = await api.get('/api/categories/');
  return res.data;
}

export async function getProducts(params = {}) {
  const res = await api.get('/api/products/', { params });
  return res.data;
}

export async function getProductById(id) {
  const res = await api.get(`/api/products/${id}/`);
  return res.data;
}

export async function getRestaurants(params = {}) {
  const res = await api.get('/api/restaurants/', { params });
  return res.data;
}

export async function getRestaurantById(id) {
  const res = await api.get(`/api/restaurants/${id}/`);
  return res.data;
}

export async function getRestaurantMenu(id) {
  const res = await api.get(`/api/restaurants/${id}/menu/`);
  return res.data;
}
