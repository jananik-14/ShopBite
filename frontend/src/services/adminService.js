import api from './api';

export async function getAdminDashboard() {
  const res = await api.get('/api/admin/dashboard/');
  return res.data;
}

export async function getAdminOrders() {
  const res = await api.get('/api/admin/orders/');
  return res.data;
}

export async function updateAdminOrderStatus(id, status) {
  const res = await api.patch(`/api/admin/orders/${id}/`, { status });
  return res.data;
}

// Categories CRUD
export async function createCategory(data) {
  const res = await api.post('/api/categories/', data);
  return res.data;
}

export async function updateCategory(id, data) {
  const res = await api.patch(`/api/categories/${id}/`, data);
  return res.data;
}

export async function deleteCategory(id) {
  await api.delete(`/api/categories/${id}/`);
}

// Products CRUD
export async function createProduct(data) {
  const res = await api.post('/api/products/', data);
  return res.data;
}

export async function updateProduct(id, data) {
  const res = await api.patch(`/api/products/${id}/`, data);
  return res.data;
}

export async function deleteProduct(id) {
  await api.delete(`/api/products/${id}/`);
}

// Restaurants CRUD
export async function createRestaurant(data) {
  const res = await api.post('/api/restaurants/', data);
  return res.data;
}

export async function updateRestaurant(id, data) {
  const res = await api.patch(`/api/restaurants/${id}/`, data);
  return res.data;
}

export async function deleteRestaurant(id) {
  await api.delete(`/api/restaurants/${id}/`);
}

// Menu Items CRUD
export async function getMenuItems() {
  const res = await api.get('/api/menu-items/');
  return res.data;
}

export async function createMenuItem(data) {
  const res = await api.post('/api/menu-items/', data);
  return res.data;
}

export async function updateMenuItem(id, data) {
  const res = await api.patch(`/api/menu-items/${id}/`, data);
  return res.data;
}

export async function deleteMenuItem(id) {
  await api.delete(`/api/menu-items/${id}/`);
}
