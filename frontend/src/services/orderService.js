import api from './api';

export async function checkoutOrder(orderType, payload) {
  const res = await api.post('/api/orders/checkout/', {
    order_type: orderType,
    ...payload,
  });
  return res.data;
}

export async function getOrders() {
  const res = await api.get('/api/orders/');
  return res.data;
}

export async function getOrderById(id) {
  const res = await api.get(`/api/orders/${id}/`);
  return res.data;
}
