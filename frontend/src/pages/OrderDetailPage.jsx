import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { getOrderById } from '../services/orderService';

function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');

  const loadOrder = useCallback(async () => {
    setLoading(true);
    setNotFound(false);
    setError('');
    try {
      const data = await getOrderById(id);
      setOrder(data);
    } catch (err) {
      if (err.response?.status === 404) {
        setNotFound(true);
      } else {
        setError('Unable to load order details. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">Loading order details...</div>
        </div>
      </section>
    );
  }

  if (notFound) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">
            <h1 className="section-title" style={{ marginBottom: '0.5rem' }}>
              Order Not Found
            </h1>
            <p className="card-meta" style={{ marginBottom: '1.25rem' }}>
              This order does not exist or belongs to another account.
            </p>
            <Link to="/orders" className="btn btn-primary btn-sm">
              <ArrowLeft size={16} />
              <span>Back to My Orders</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (error || !order) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">
            <p style={{ marginBottom: '1rem', color: '#dc2626' }}>
              {error || 'Unable to load order.'}
            </p>
            <button type="button" className="btn btn-primary btn-sm" onClick={loadOrder}>
              <RefreshCw size={15} />
              <span>Retry</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <Link
          to="/orders"
          className="section-link"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1.25rem' }}
        >
          <ArrowLeft size={16} />
          <span>Back to My Orders</span>
        </Link>

        <div className="summary-card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-footer" style={{ marginTop: 0, marginBottom: '0.75rem', flexWrap: 'wrap' }}>
            <h1 className="section-title" style={{ margin: 0 }}>
              Order #{order.id}
            </h1>
            <span className="hero-badge" style={{ marginBottom: 0, textTransform: 'capitalize' }}>
              {order.status}
            </span>
          </div>
          <p className="card-meta" style={{ marginBottom: '0.35rem' }}>
            <strong>Type:</strong> {order.order_type === 'food' ? 'Restaurant Food' : 'Products'} • <strong>Payment:</strong> Cash on Delivery (COD)
          </p>
          <p className="card-meta" style={{ marginBottom: '0.35rem' }}>
            <strong>Placed:</strong> {new Date(order.created_at).toLocaleString()}
          </p>
          {order.customer_name && (
            <p className="card-meta" style={{ marginBottom: '0.35rem' }}>
              <strong>Customer:</strong> {order.customer_name} ({order.customer_email})
            </p>
          )}
          {order.customer_phone && (
            <p className="card-meta" style={{ marginBottom: '0.35rem' }}>
              <strong>Phone:</strong> {order.customer_phone}
            </p>
          )}
          <p className="card-meta" style={{ marginBottom: 0 }}>
            <strong>Delivery Address:</strong> {order.delivery_address}
            {order.pincode ? ` — ${order.pincode}` : ''}
          </p>
        </div>

        <div className="summary-card">
          <h2 className="card-title" style={{ marginBottom: '1rem' }}>
            Items
          </h2>
          {order.items?.map((item) => (
            <div key={item.id} className="summary-row">
              <span>
                {item.item_name} × {item.quantity} (${Number(item.unit_price).toFixed(2)} each)
              </span>
              <span>${(Number(item.unit_price) * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>${Number(order.total_amount).toFixed(2)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default OrderDetailPage;
