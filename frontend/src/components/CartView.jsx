import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Minus, Plus, RefreshCw, ShoppingBag, Trash2 } from 'lucide-react';
import { FALLBACK_IMAGE } from '../services/catalogService';
import { checkoutOrder } from '../services/orderService';
import { useAuth } from '../context/AuthContext';

function CartView({
  title,
  subtitle,
  orderType,
  items,
  subtotal,
  total,
  loading,
  error,
  actionError,
  onRetry,
  onIncrease,
  onDecrease,
  onRemove,
  onClear,
  onCheckoutSuccess,
  continueTo,
  continueLabel,
}) {
  const { user } = useAuth();
  const [customerPhone, setCustomerPhone] = useState(user?.phone_number || '');
  const [pincode, setPincode] = useState(user?.pincode || '');
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '');
  const [formErrors, setFormErrors] = useState({});
  const [checkoutError, setCheckoutError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (user) {
      setCustomerPhone((prev) => prev || user.phone_number || '');
      setPincode((prev) => prev || user.pincode || '');
      setDeliveryAddress((prev) => prev || user.address || '');
    }
  }, [user]);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setCheckoutError('');
    const nextErrors = {};

    if (!customerPhone.trim() || customerPhone.trim().length < 7) {
      nextErrors.phone = 'Valid phone number is required.';
    }
    if (!pincode.trim()) {
      nextErrors.pincode = 'Pincode is required.';
    }
    if (!deliveryAddress.trim()) {
      nextErrors.address = 'Delivery address is required.';
    }

    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const order = await checkoutOrder(orderType, {
        delivery_address: deliveryAddress.trim(),
        customer_phone: customerPhone.trim(),
        pincode: pincode.trim(),
      });
      setConfirmedOrder(order);
      if (onCheckoutSuccess) {
        await onCheckoutSuccess();
      }
    } catch (err) {
      setCheckoutError(
        err.response?.data?.detail || 'Checkout failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-header" style={{ alignItems: 'center' }}>
          <div>
            <h1 className="section-title">{title}</h1>
            <p className="section-subtitle">{subtitle}</p>
          </div>
          {items.length > 0 && onClear && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={onClear}
              style={{ borderColor: '#fecaca', color: '#dc2626' }}
            >
              <Trash2 size={15} />
              <span>Clear Cart</span>
            </button>
          )}
        </div>

        {confirmedOrder && (
          <div className="summary-card" style={{ marginBottom: '1.5rem', borderColor: 'var(--primary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--primary)', marginBottom: '0.75rem' }}>
              <CheckCircle2 size={22} />
              <h2 className="card-title" style={{ margin: 0 }}>
                Order #{confirmedOrder.id} Confirmed!
              </h2>
            </div>
            <p className="card-meta" style={{ marginBottom: '0.75rem' }}>
              Status: <strong>{confirmedOrder.status}</strong> • Payment: <strong>Cash on Delivery (COD)</strong> • Total: <strong>${Number(confirmedOrder.total_amount).toFixed(2)}</strong>
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to={`/orders/${confirmedOrder.id}`} className="btn btn-primary btn-sm">
                View Order Details
              </Link>
              <Link to="/orders" className="btn btn-outline btn-sm">
                My Orders
              </Link>
            </div>
          </div>
        )}

        {actionError && (
          <div
            className="notice-banner"
            role="alert"
            style={{
              backgroundColor: '#fef2f2',
              borderColor: '#fecaca',
              color: '#dc2626',
            }}
          >
            {actionError}
          </div>
        )}

        {loading && (
          <div className="empty-state">Loading your cart...</div>
        )}

        {!loading && error && (
          <div className="empty-state">
            <p style={{ marginBottom: '1rem', color: '#dc2626' }}>{error}</p>
            {onRetry && (
              <button type="button" className="btn btn-primary btn-sm" onClick={onRetry}>
                <RefreshCw size={15} />
                <span>Retry</span>
              </button>
            )}
          </div>
        )}

        {!loading && !error && items.length === 0 && !confirmedOrder && (
          <div className="empty-state">
            <ShoppingBag size={36} style={{ margin: '0 auto 0.75rem', color: 'var(--primary)' }} />
            <h2 className="card-title" style={{ marginBottom: '0.4rem' }}>
              Your cart is empty
            </h2>
            <p className="card-meta" style={{ marginBottom: '1.25rem' }}>
              Looks like you haven&apos;t added any items yet.
            </p>
            <Link to={continueTo} className="btn btn-primary btn-sm">
              {continueLabel}
            </Link>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <div className="cart-layout">
            <div className="cart-list">
              {items.map((item) => {
                const name = item.product_name || item.menu_item_name || item.name;
                const subtitleText = item.restaurant_name || item.subtitle || '';
                const unitPrice = Number(item.unit_price ?? item.price ?? 0);
                const imgSrc = item.image_url || item.image || FALLBACK_IMAGE;

                return (
                  <article key={item.id} className="cart-item">
                    <img
                      src={imgSrc}
                      alt={name}
                      className="cart-item-img"
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                    />
                    <div className="cart-item-info">
                      <h3 className="card-title">{name}</h3>
                      {subtitleText && (
                        <p className="card-meta" style={{ marginBottom: '0.25rem' }}>
                          {subtitleText}
                        </p>
                      )}
                      <span className="price-tag" style={{ fontSize: '0.98rem' }}>
                        ${unitPrice.toFixed(2)} each
                      </span>
                    </div>

                    <div className="qty-controls">
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label={`Decrease quantity of ${name}`}
                        onClick={() => onDecrease(item.id)}
                      >
                        <Minus size={15} />
                      </button>
                      <span style={{ fontWeight: 700, minWidth: '1.25rem', textAlign: 'center' }}>
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label={`Increase quantity of ${name}`}
                        onClick={() => onIncrease(item.id)}
                      >
                        <Plus size={15} />
                      </button>
                    </div>

                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      aria-label={`Remove ${name}`}
                      onClick={() => onRemove(item.id)}
                      style={{ borderColor: '#fecaca', color: '#dc2626' }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </article>
                );
              })}
            </div>

            <aside className="summary-card">
              <h2 className="card-title" style={{ marginBottom: '1rem' }}>
                Order Summary
              </h2>
              <div className="summary-row">
                <span>Subtotal</span>
                <span>${Number(subtotal || 0).toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Payment Method</span>
                <span>Cash on Delivery (COD)</span>
              </div>
              <div className="summary-row summary-total">
                <span>Total</span>
                <span>${Number(total || 0).toFixed(2)}</span>
              </div>

              <form onSubmit={handleCheckout} style={{ marginTop: '1.15rem' }} noValidate>
                <div className="form-group">
                  <label htmlFor={`phone-${orderType}`} className="form-label">
                    Phone Number
                  </label>
                  <input
                    id={`phone-${orderType}`}
                    type="tel"
                    className="form-input"
                    placeholder="Enter your phone number"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                  {formErrors.phone && <p className="form-error">{formErrors.phone}</p>}
                </div>

                <div className="form-group">
                  <label htmlFor={`pincode-${orderType}`} className="form-label">
                    Pincode
                  </label>
                  <input
                    id={`pincode-${orderType}`}
                    type="text"
                    className="form-input"
                    placeholder="e.g. 560001"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                  />
                  {formErrors.pincode && <p className="form-error">{formErrors.pincode}</p>}
                </div>

                <div className="form-group">
                  <label htmlFor={`address-${orderType}`} className="form-label">
                    Delivery Address
                  </label>
                  <textarea
                    id={`address-${orderType}`}
                    className="form-input"
                    rows={3}
                    placeholder="Enter street address, apartment, and city"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                  />
                  {formErrors.address && <p className="form-error">{formErrors.address}</p>}
                </div>

                {checkoutError && (
                  <p className="form-error" style={{ marginBottom: '0.75rem' }}>
                    {checkoutError}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  disabled={submitting}
                >
                  {submitting ? 'Placing Order...' : 'Place COD Order'}
                </button>
              </form>

              <Link
                to={continueTo}
                className="btn btn-outline"
                style={{ width: '100%', marginTop: '0.75rem' }}
              >
                {continueLabel}
              </Link>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}

export default CartView;
