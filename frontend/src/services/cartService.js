import api from './api';

// Product Cart
export async function fetchProductCart() {
  const res = await api.get('/api/cart/products/');
  return res.data;
}

export async function addProductCartItem(productId, quantity = 1) {
  const res = await api.post('/api/cart/products/items/', {
    product: productId,
    quantity,
  });
  return res.data;
}

export async function updateProductCartItem(itemId, quantity) {
  const res = await api.patch(`/api/cart/products/items/${itemId}/`, {
    quantity,
  });
  return res.data;
}

export async function deleteProductCartItem(itemId) {
  const res = await api.delete(`/api/cart/products/items/${itemId}/`);
  return res.data;
}

export async function clearProductCartApi() {
  const res = await api.delete('/api/cart/products/clear/');
  return res.data;
}

// Food Cart
export async function fetchFoodCart() {
  const res = await api.get('/api/cart/food/');
  return res.data;
}

export async function addFoodCartItem(menuItemId, quantity = 1) {
  const res = await api.post('/api/cart/food/items/', {
    menu_item: menuItemId,
    quantity,
  });
  return res.data;
}

export async function updateFoodCartItem(itemId, quantity) {
  const res = await api.patch(`/api/cart/food/items/${itemId}/`, {
    quantity,
  });
  return res.data;
}

export async function deleteFoodCartItem(itemId) {
  const res = await api.delete(`/api/cart/food/items/${itemId}/`);
  return res.data;
}

export async function clearFoodCartApi() {
  const res = await api.delete('/api/cart/food/clear/');
  return res.data;
}
