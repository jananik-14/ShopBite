import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, RefreshCw } from 'lucide-react';
import { getOrders } from '../services/orderService';

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch {
      setError('Unable to load your orders. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  return (
    <section className="section">
      <div className="container">
        <div className="page-header" style={{ paddingTop: 0 }}>
          <h1 className="section-title">My Orders</h1>
          <p className="section-subtitle">Track your product and restaurant food orders</p>
        </div>

        {loading && <div className="empty-state">Loading your orders...</div>}

        {!loading && error && (
          <div className="empty-state">
            <p style={{ marginBottom: '1rem', color: '#dc2626' }}>{error}</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={loadOrders}>
              <RefreshCw size={15} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="empty-state">
            <Package size={36} style={{ margin: '0 auto 0.75rem', color: 'var(--primary)' }} />
            <h2 className="card-title" style={{ marginBottom: '0.4rem' }}>
              No orders yet
            </h2>
            <p className="card-meta" style={{ marginBottom: '1.25rem' }}>
              When you place a product or food order, it will appear here.
            </p>
            <Link to="/products" className="btn btn-primary btn-sm">
              Start Shopping
            </Link>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="cart-list">
            {orders.map((order) => (
              <article key={order.id} className="summary-card">
                <div className="card-footer" style={{ marginTop: 0, marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                  <div>
                    <h2 className="card-title" style={{ marginBottom: '0.2rem' }}>
                      Order #{order.id} ({order.order_type === 'food' ? 'Food' : 'Product'})
                    </h2>
                    <p className="card-meta" style={{ marginBottom: 0 }}>
                      {new Date(order.created_at).toLocaleString()} • {order.items?.length || 0} item(s)
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span className="hero-badge" style={{ marginBottom: 0, textTransform: 'capitalize' }}>
                      {order.status}
                    </span>
                    <span className="price-tag">${Number(order.total_amount).toFixed(2)}</span>
                    <Link to={`/orders/${order.id}`} className="btn btn-outline btn-sm">
                      View Details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default OrdersPage;
