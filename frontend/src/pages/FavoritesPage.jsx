import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, RefreshCw, ShoppingCart, Trash2 } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useCart } from '../context/CartContext';
import { FALLBACK_IMAGE } from '../services/catalogService';

function FavoritesPage() {
  const {
    favoriteProducts,
    favoriteRestaurants,
    loading,
    error,
    refreshFavorites,
    toggleProductFavorite,
    toggleRestaurantFavorite,
  } = useFavorites();
  const { addToProductCart } = useCart();

  const [activeTab, setActiveTab] = useState('products');
  const [feedback, setFeedback] = useState('');
  const [actionError, setActionError] = useState('');

  const handleAddToCart = async (product) => {
    setActionError('');
    try {
      await addToProductCart(product.id, 1);
      setFeedback(`${product.name} added to Product Cart.`);
      setTimeout(() => setFeedback(''), 2000);
    } catch (err) {
      setActionError(err.response?.data?.detail || 'Could not add product to cart.');
    }
  };

  const handleRemoveProduct = async (productId) => {
    setActionError('');
    try {
      await toggleProductFavorite(productId);
    } catch {
      setActionError('Could not remove product from favorites.');
    }
  };

  const handleRemoveRestaurant = async (restaurantId) => {
    setActionError('');
    try {
      await toggleRestaurantFavorite(restaurantId);
    } catch {
      setActionError('Could not remove restaurant from favorites.');
    }
  };

  return (
    <section className="section">
      <div className="container">
        <div className="page-header" style={{ paddingTop: 0 }}>
          <h1 className="section-title">My Favorites</h1>
          <p className="section-subtitle">Your saved products and favorite local restaurants</p>
        </div>

        <div className="filter-pills" role="tablist" aria-label="Favorites sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'products'}
            className={`filter-pill ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            Favorite Products ({favoriteProducts.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'restaurants'}
            className={`filter-pill ${activeTab === 'restaurants' ? 'active' : ''}`}
            onClick={() => setActiveTab('restaurants')}
          >
            Favorite Restaurants ({favoriteRestaurants.length})
          </button>
        </div>

        {feedback && (
          <div className="notice-banner" role="status">
            {feedback}
          </div>
        )}

        {actionError && (
          <div
            className="notice-banner"
            role="alert"
            style={{ backgroundColor: '#fef2f2', borderColor: '#fecaca', color: '#dc2626' }}
          >
            {actionError}
          </div>
        )}

        {loading && <div className="empty-state">Loading your favorites...</div>}

        {!loading && error && (
          <div className="empty-state">
            <p style={{ marginBottom: '1rem', color: '#dc2626' }}>{error}</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={refreshFavorites}>
              <RefreshCw size={15} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {!loading && !error && activeTab === 'products' && (
          favoriteProducts.length === 0 ? (
            <div className="empty-state">
              <Heart size={36} style={{ margin: '0 auto 0.75rem', color: 'var(--primary)' }} />
              <h2 className="card-title" style={{ marginBottom: '0.4rem' }}>
                No favorite products yet
              </h2>
              <p className="card-meta" style={{ marginBottom: '1.25rem' }}>
                Tap the heart icon on any product to save it here.
              </p>
              <Link to="/products" className="btn btn-primary btn-sm">
                Browse Products
              </Link>
            </div>
          ) : (
            <div className="grid-3">
              {favoriteProducts.map((fav) => {
                const p = fav.product_detail;
                if (!p) return null;
                return (
                  <article key={fav.id} className="card">
                    <img
                      src={p.image_url || FALLBACK_IMAGE}
                      alt={p.name}
                      className="card-image"
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                    />
                    <div className="card-body">
                      <h3 className="card-title">{p.name}</h3>
                      <p className="card-meta">{p.category_name || 'Product'}</p>
                      <p className="price-tag" style={{ marginBottom: '0.85rem' }}>
                        ${Number(p.price || 0).toFixed(2)}
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: 'auto' }}>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleAddToCart(p)}
                        >
                          <ShoppingCart size={14} />
                          <span>Add to Cart</span>
                        </button>
                        <Link to={`/products/${p.id}`} className="btn btn-outline btn-sm">
                          View Details
                        </Link>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleRemoveProduct(p.id)}
                          aria-label={`Remove ${p.name} from favorites`}
                          style={{ borderColor: '#fecaca', color: '#dc2626' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )
        )}

        {!loading && !error && activeTab === 'restaurants' && (
          favoriteRestaurants.length === 0 ? (
            <div className="empty-state">
              <Heart size={36} style={{ margin: '0 auto 0.75rem', color: 'var(--primary)' }} />
              <h2 className="card-title" style={{ marginBottom: '0.4rem' }}>
                No favorite restaurants yet
              </h2>
              <p className="card-meta" style={{ marginBottom: '1.25rem' }}>
                Tap the heart icon on any restaurant to save it here.
              </p>
              <Link to="/restaurants" className="btn btn-primary btn-sm">
                Explore Restaurants
              </Link>
            </div>
          ) : (
            <div className="grid-3">
              {favoriteRestaurants.map((fav) => {
                const r = fav.restaurant_detail;
                if (!r) return null;
                return (
                  <article key={fav.id} className="card">
                    <img
                      src={r.image_url || FALLBACK_IMAGE}
                      alt={r.name}
                      className="card-image"
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                    />
                    <div className="card-body">
                      <h3 className="card-title">{r.name}</h3>
                      <p className="card-meta">{r.cuisine}</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: 'auto' }}>
                        <Link to={`/restaurants/${r.id}`} className="btn btn-primary btn-sm">
                          View Menu
                        </Link>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleRemoveRestaurant(r.id)}
                          aria-label={`Remove ${r.name} from favorites`}
                          style={{ borderColor: '#fecaca', color: '#dc2626' }}
                        >
                          <Trash2 size={14} />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )
        )}
      </div>
    </section>
  );
}

export default FavoritesPage;
