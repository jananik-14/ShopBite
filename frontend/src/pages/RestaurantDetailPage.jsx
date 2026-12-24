import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Clock, Plus, RefreshCw, Star, Truck } from 'lucide-react';
import {
  FALLBACK_IMAGE,
  getRestaurantById,
  getRestaurantMenu,
} from '../services/catalogService';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function RestaurantDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToFoodCart } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [cartError, setCartError] = useState('');
  const [addedItemId, setAddedItemId] = useState(null);

  const loadRestaurant = useCallback(async () => {
    setLoading(true);
    setNotFound(false);
    setError('');
    try {
      const [restData, menuData] = await Promise.all([
        getRestaurantById(id),
        getRestaurantMenu(id),
      ]);
      setRestaurant(restData);
      setMenuItems(Array.isArray(menuData) ? menuData : []);
    } catch (err) {
      if (err.response?.status === 404) {
        setNotFound(true);
      } else {
        setError('Unable to load restaurant details. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadRestaurant();
  }, [loadRestaurant]);

  const groupedMenu = useMemo(() => {
    return menuItems.reduce((groups, item) => {
      const cat = item.category || 'Menu';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
      return groups;
    }, {});
  }, [menuItems]);

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">Loading restaurant &amp; menu...</div>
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
              Restaurant Not Found
            </h1>
            <p className="card-meta" style={{ marginBottom: '1.25rem' }}>
              The restaurant you are looking for does not exist or may have been removed.
            </p>
            <Link to="/restaurants" className="btn btn-primary btn-sm">
              <ArrowLeft size={16} />
              <span>Back to Restaurants</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (error || !restaurant) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">
            <p style={{ marginBottom: '1rem', color: '#dc2626' }}>
              {error || 'Unable to load restaurant.'}
            </p>
            <button type="button" className="btn btn-primary btn-sm" onClick={loadRestaurant}>
              <RefreshCw size={15} />
              <span>Retry</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  const imageSrc = restaurant.image_url || FALLBACK_IMAGE;
  const ratingValue = Number(restaurant.rating || 0);
  const deliveryFeeValue = Number(restaurant.delivery_fee || 0);

  const handleAddFood = async (menuItem) => {
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    setCartError('');
    try {
      await addToFoodCart(menuItem.id, 1);
      setAddedItemId(menuItem.id);
      setTimeout(() => setAddedItemId(null), 1500);
    } catch (err) {
      setCartError(err.response?.data?.detail || 'Could not add item to food cart.');
    }
  };

  return (
    <section className="section">
      <div className="container">
        <Link
          to="/restaurants"
          className="section-link"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1.25rem' }}
        >
          <ArrowLeft size={16} />
          <span>Back to Restaurants</span>
        </Link>

        <div className="hero-card" style={{ marginBottom: '2.5rem' }}>
          <div className="hero-image-wrap">
            <img
              src={imageSrc}
              alt={restaurant.name}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <span className="hero-badge" style={{ marginBottom: 0 }}>
                {restaurant.cuisine}
              </span>
              <span className="rating-badge">
                <Star size={14} fill="currentColor" />
                {ratingValue.toFixed(1)}
              </span>
            </div>
            <h1 className="section-title" style={{ fontSize: '2rem', marginBottom: '0.65rem' }}>
              {restaurant.name}
            </h1>
            <p className="hero-desc" style={{ marginBottom: '1rem' }}>
              {restaurant.description || 'Freshly prepared meals delivered to your door.'}
            </p>
            <div className="delivery-row" style={{ fontSize: '0.95rem' }}>
              {restaurant.delivery_time && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Clock size={16} />
                  {restaurant.delivery_time}
                </span>
              )}
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Truck size={16} />
                {deliveryFeeValue === 0 ? 'Free delivery' : `$${deliveryFeeValue.toFixed(2)} delivery`}
              </span>
            </div>
          </div>
        </div>

        <h2 className="section-title" style={{ marginBottom: '1.25rem' }}>
          Menu
        </h2>

        {cartError && (
          <div
            className="notice-banner"
            role="alert"
            style={{
              backgroundColor: '#fef2f2',
              borderColor: '#fecaca',
              color: '#dc2626',
            }}
          >
            {cartError}
          </div>
        )}

        {menuItems.length === 0 ? (
          <div className="empty-state">No menu items available right now.</div>
        ) : (
          Object.entries(groupedMenu).map(([categoryName, items]) => (
            <div key={categoryName} style={{ marginBottom: '2rem' }}>
              <h3 className="card-title" style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
                {categoryName}
              </h3>
              <div className="grid-3">
                {items.map((item) => (
                  <article key={item.id} className="card">
                    <img
                      src={item.image_url || FALLBACK_IMAGE}
                      alt={item.name}
                      className="card-image"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                    />
                    <div className="card-body">
                      <div className="card-footer" style={{ marginTop: 0, marginBottom: '0.35rem' }}>
                        <h4 className="card-title" style={{ margin: 0 }}>{item.name}</h4>
                        <span
                          className="hero-badge"
                          style={{
                            marginBottom: 0,
                            fontSize: '0.75rem',
                            padding: '0.2rem 0.6rem',
                            backgroundColor: item.is_available ? 'var(--primary-soft)' : '#fef2f2',
                            color: item.is_available ? 'var(--primary)' : '#dc2626',
                          }}
                        >
                          {item.is_available ? 'Available' : 'Unavailable'}
                        </span>
                      </div>
                      <p className="card-meta">{item.description}</p>
                      <div className="card-footer">
                        <span className="price-tag">${Number(item.price || 0).toFixed(2)}</span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={!item.is_available}
                          onClick={() => handleAddFood(item)}
                          style={!item.is_available ? { opacity: 0.6, cursor: 'not-allowed' } : undefined}
                        >
                          {addedItemId === item.id ? <Check size={15} /> : <Plus size={15} />}
                          <span>
                            {!item.is_available
                              ? 'Unavailable'
                              : addedItemId === item.id
                                ? 'Added'
                                : 'Add to Food Cart'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default RestaurantDetailPage;
