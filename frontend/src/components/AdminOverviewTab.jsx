import {
  CheckCircle2,
  ClipboardList,
  Clock,
  IndianRupee,
  PackageCheck,
  Truck,
  XCircle,
} from 'lucide-react';

function AdminOverviewTab({ stats, orders, onNavigateTab }) {
  const totalOrders = Number(stats?.total_orders || 0);
  const pendingOrders = Number(stats?.pending_orders || 0);
  const confirmedOrders = Number(stats?.confirmed_orders || 0);
  const deliveredOrders = Number(stats?.delivered_orders || 0);
  const cancelledOrders = Number(stats?.cancelled_orders || 0);
  const totalSales = Number(stats?.total_sales || 0);

  const pct = (count) =>
    totalOrders > 0 ? Math.round((count / totalOrders) * 100) : 0;

  const recentOrders = [...(orders || [])]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  const statusBreakdown = [
    { label: 'Pending', count: pendingOrders, color: '#d97706' },
    { label: 'Confirmed', count: confirmedOrders, color: '#2563eb' },
    { label: 'Delivered', count: deliveredOrders, color: 'var(--primary)' },
    { label: 'Cancelled', count: cancelledOrders, color: '#dc2626' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Statistics Cards */}
      <div className="grid-3">
        <div className="summary-card stat-card">
          <div className="stat-header">
            <span className="card-meta" style={{ marginBottom: 0 }}>Total Orders</span>
            <span className="stat-icon"><ClipboardList size={18} /></span>
          </div>
          <p className="stat-value">{totalOrders}</p>
        </div>

        <div className="summary-card stat-card">
          <div className="stat-header">
            <span className="card-meta" style={{ marginBottom: 0 }}>Pending Orders</span>
            <span className="stat-icon" style={{ backgroundColor: '#fef3c7', color: '#b45309' }}>
              <Clock size={18} />
            </span>
          </div>
          <p className="stat-value">{pendingOrders}</p>
        </div>

        <div className="summary-card stat-card">
          <div className="stat-header">
            <span className="card-meta" style={{ marginBottom: 0 }}>Confirmed Orders</span>
            <span className="stat-icon" style={{ backgroundColor: '#dbeafe', color: '#1d4ed8' }}>
              <CheckCircle2 size={18} />
            </span>
          </div>
          <p className="stat-value">{confirmedOrders}</p>
        </div>

        <div className="summary-card stat-card">
          <div className="stat-header">
            <span className="card-meta" style={{ marginBottom: 0 }}>Delivered Orders</span>
            <span className="stat-icon">
              <PackageCheck size={18} />
            </span>
          </div>
          <p className="stat-value" style={{ color: 'var(--primary)' }}>{deliveredOrders}</p>
        </div>

        <div className="summary-card stat-card">
          <div className="stat-header">
            <span className="card-meta" style={{ marginBottom: 0 }}>Cancelled Orders</span>
            <span className="stat-icon" style={{ backgroundColor: '#fef2f2', color: '#dc2626' }}>
              <XCircle size={18} />
            </span>
          </div>
          <p className="stat-value" style={{ color: '#dc2626' }}>{cancelledOrders}</p>
        </div>

        <div className="summary-card stat-card">
          <div className="stat-header">
            <span className="card-meta" style={{ marginBottom: 0 }}>Total Sales (Excl. Cancelled)</span>
            <span className="stat-icon">
              <IndianRupee size={18} />
            </span>
          </div>
          <p className="stat-value" style={{ color: 'var(--primary)' }}>
            ₹{totalSales.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Order Status Overview & Delivery Summary */}
      <div className="overview-grid">
        <div className="summary-card">
          <h2 className="card-title" style={{ marginBottom: '1rem' }}>
            Order Status Overview
          </h2>
          {totalOrders === 0 ? (
            <p className="card-meta" style={{ marginBottom: 0 }}>
              No orders recorded yet.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {statusBreakdown.map((item) => {
                const percent = pct(item.count);
                return (
                  <div key={item.label}>
                    <div className="summary-row" style={{ marginBottom: '0.3rem', fontSize: '0.88rem' }}>
                      <span>{item.label}</span>
                      <strong>{item.count} ({percent}%)</strong>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${percent}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="summary-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="stat-header" style={{ marginBottom: '1rem' }}>
              <h2 className="card-title" style={{ margin: 0 }}>Delivery Summary</h2>
              <span className="stat-icon"><Truck size={18} /></span>
            </div>
            <div className="summary-row">
              <span>Awaiting Confirmation (Pending)</span>
              <strong>{pendingOrders}</strong>
            </div>
            <div className="summary-row">
              <span>Ready / In Transit (Confirmed)</span>
              <strong>{confirmedOrders}</strong>
            </div>
            <div className="summary-row" style={{ marginBottom: 0 }}>
              <span>Completed (Delivered)</span>
              <strong style={{ color: 'var(--primary)' }}>{deliveredOrders}</strong>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ width: '100%', marginTop: '1.25rem' }}
            onClick={() => onNavigateTab('delivery')}
          >
            <Truck size={15} />
            <span>View Deliveries</span>
          </button>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="summary-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div
          className="section-header"
          style={{ padding: '1.15rem 1.25rem', marginBottom: 0, borderBottom: '1px solid var(--border)', alignItems: 'center' }}
        >
          <h2 className="card-title" style={{ margin: 0 }}>Recent Orders</h2>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onNavigateTab('orders')}
          >
            View All
          </button>
        </div>

        {recentOrders.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No orders placed yet.
          </div>
        ) : (
          <div className="admin-table-wrap" style={{ border: 'none', borderRadius: 0 }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>#{o.id}</strong></td>
                    <td>{o.customer_name || o.customer_email || '—'}</td>
                    <td style={{ textTransform: 'capitalize' }}>{o.order_type}</td>
                    <td><strong>₹{Number(o.total_amount || 0).toFixed(2)}</strong></td>
                    <td>{new Date(o.created_at).toLocaleDateString()}</td>
                    <td>
                      <span
                        className="hero-badge"
                        style={{
                          marginBottom: 0,
                          textTransform: 'capitalize',
                          fontSize: '0.78rem',
                          backgroundColor:
                            o.status === 'cancelled'
                              ? '#fef2f2'
                              : o.status === 'delivered'
                                ? 'var(--primary-soft)'
                                : 'var(--bg-cream)',
                          color:
                            o.status === 'cancelled'
                              ? '#dc2626'
                              : o.status === 'delivered'
                                ? 'var(--primary)'
                                : 'var(--text-main)',
                        }}
                      >
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminOverviewTab;
