import api from './api';

export async function getFavorites() {
  const res = await api.get('/api/favorites/');
  return res.data;
}

export async function addProductFavorite(productId) {
  const res = await api.post('/api/favorites/products/', { product: productId });
  return res.data;
}

export async function removeProductFavorite(productId) {
  await api.delete(`/api/favorites/products/${productId}/`);
}

export async function addRestaurantFavorite(restaurantId) {
  const res = await api.post('/api/favorites/restaurants/', { restaurant: restaurantId });
  return res.data;
}

export async function removeRestaurantFavorite(restaurantId) {
  await api.delete(`/api/favorites/restaurants/${restaurantId}/`);
}
