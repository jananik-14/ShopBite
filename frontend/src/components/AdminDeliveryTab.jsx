import { useMemo, useState } from 'react';
import { X } from 'lucide-react';

function AdminDeliveryTab({ orders, onStatusChange, updatingOrderId }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  const summary = useMemo(() => {
    return {
      total: orders.length,
      pending: orders.filter((o) => o.status === 'pending').length,
      confirmed: orders.filter((o) => o.status === 'confirmed').length,
      delivered: orders.filter((o) => o.status === 'delivered').length,
      cancelled: orders.filter((o) => o.status === 'cancelled').length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesStatus = statusFilter === 'All' || o.status === statusFilter;
      const matchesType = typeFilter === 'All' || o.order_type === typeFilter;
      return matchesStatus && matchesType;
    });
  }, [orders, statusFilter, typeFilter]);

  const hasFilters = statusFilter !== 'All' || typeFilter !== 'All';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Summary Cards (always from ALL orders) */}
      <div className="grid-3">
        <div className="summary-card">
          <p className="card-meta">Total Orders</p>
          <p className="price-tag" style={{ fontSize: '1.65rem' }}>{summary.total}</p>
        </div>
        <div className="summary-card">
          <p className="card-meta">Pending</p>
          <p className="price-tag" style={{ fontSize: '1.65rem' }}>{summary.pending}</p>
        </div>
        <div className="summary-card">
          <p className="card-meta">Confirmed</p>
          <p className="price-tag" style={{ fontSize: '1.65rem' }}>{summary.confirmed}</p>
        </div>
        <div className="summary-card">
          <p className="card-meta">Delivered</p>
          <p className="price-tag" style={{ fontSize: '1.65rem' }}>{summary.delivered}</p>
        </div>
        <div className="summary-card">
          <p className="card-meta">Cancelled</p>
          <p className="price-tag" style={{ fontSize: '1.65rem', color: '#dc2626' }}>
            {summary.cancelled}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="toolbar" style={{ marginBottom: 0 }}>
        <div className="toolbar-controls">
          <select
            className="select-input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by delivery status"
            style={{ width: 'auto' }}
          >
            <option value="All">Status: All</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            className="select-input"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter by order type"
            style={{ width: 'auto' }}
          >
            <option value="All">Order Type: All</option>
            <option value="product">Product</option>
            <option value="food">Food</option>
          </select>

          {hasFilters && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setStatusFilter('All');
                setTypeFilter('All');
              }}
            >
              <X size={15} />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Delivery Table */}
      {filteredOrders.length === 0 ? (
        <div className="empty-state">
          <p style={{ marginBottom: hasFilters ? '1rem' : 0 }}>
            {hasFilters
              ? 'No orders match the selected filters.'
              : 'No orders available for delivery.'}
          </p>
          {hasFilters && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setStatusFilter('All');
                setTypeFilter('All');
              }}
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Mobile</th>
                <th>Address &amp; Pincode</th>
                <th>Type</th>
                <th>Total</th>
                <th>Date</th>
                <th>Delivery Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((o) => (
                <tr key={o.id}>
                  <td>#{o.id}</td>
                  <td>
                    <strong>{o.customer_name || '—'}</strong>
                  </td>
                  <td>{o.customer_phone || '—'}</td>
                  <td>
                    <div>{o.delivery_address}</div>
                    {o.pincode && (
                      <div className="card-meta" style={{ marginBottom: 0 }}>
                        Pincode: {o.pincode}
                      </div>
                    )}
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>{o.order_type}</td>
                  <td>
                    <strong>${Number(o.total_amount).toFixed(2)}</strong>
                  </td>
                  <td>{new Date(o.created_at).toLocaleDateString()}</td>
                  <td>
                    <select
                      className="select-input"
                      value={o.status}
                      disabled={updatingOrderId === o.id}
                      onChange={(e) => onStatusChange(o.id, e.target.value)}
                      aria-label={`Delivery status for order ${o.id}`}
                      style={{ width: 'auto' }}
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminDeliveryTab;
