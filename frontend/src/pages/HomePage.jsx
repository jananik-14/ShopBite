import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Apple,
  Coffee,
  Croissant,
  Package,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import {
  getCategories,
  getProducts,
  getRestaurants,
} from '../services/catalogService';
import ProductCard from '../components/ProductCard';
import RestaurantCard from '../components/RestaurantCard';

const categoryIcons = {
  Apple,
  Croissant,
  Coffee,
  Package,
};

function HomePage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [catData, prodData, restData] = await Promise.all([
        getCategories(),
        getProducts(),
        getRestaurants(),
      ]);
      setCategories(Array.isArray(catData) ? catData.slice(0, 4) : []);
      setProducts(Array.isArray(prodData) ? prodData.slice(0, 3) : []);
      setRestaurants(Array.isArray(restData) ? restData.slice(0, 3) : []);
    } catch {
      setError('Unable to load catalog data. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-card">
            <div>
              <span className="hero-badge">
                <Sparkles size={15} />
                Fresh Products &amp; Local Restaurants
              </span>
              <h1 className="hero-title">
                Everyday essentials and favorite meals, delivered fresh.
              </h1>
              <p className="hero-desc">
                ShopBite brings together curated groceries, daily products, and top-rated
                local restaurants in one seamless experience.
              </p>
              <div className="hero-actions">
                <Link to="/products" className="btn btn-primary">
                  <ShoppingBag size={18} />
                  <span>Shop Products</span>
                </Link>
                <Link to="/restaurants" className="btn btn-outline">
                  <UtensilsCrossed size={18} />
                  <span>Explore Restaurants</span>
                </Link>
              </div>
            </div>

            <div className="hero-image-wrap">
              <img
                src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80"
                alt="Fresh groceries and produce"
              />
            </div>
          </div>
        </div>
      </section>

      {error && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="empty-state">
              <p style={{ marginBottom: '1rem', color: '#dc2626' }}>{error}</p>
              <button type="button" className="btn btn-primary btn-sm" onClick={loadCatalog}>
                <RefreshCw size={15} />
                <span>Retry</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {loading && !error && (
        <section className="section">
          <div className="container">
            <div className="empty-state">Loading ShopBite catalog...</div>
          </div>
        </section>
      )}

      {!loading && !error && (
        <>
          {/* Product Categories */}
          <section className="section">
            <div className="container">
              <div className="section-header">
                <div>
                  <h2 className="section-title">Shop by Category</h2>
                  <p className="section-subtitle">Browse fresh essentials across popular aisles</p>
                </div>
                <Link to="/products" className="section-link">
                  View all products →
                </Link>
              </div>

              {categories.length === 0 ? (
                <div className="empty-state">No categories available yet.</div>
              ) : (
                <div className="grid-4">
                  {categories.map((cat) => {
                    const Icon = categoryIcons[cat.icon_name] || Package;
                    return (
                      <Link to="/products" key={cat.id} className="card category-card">
                        <div className="category-icon">
                          <Icon size={22} />
                        </div>
                        <h3 className="card-title">{cat.name}</h3>
                        <p className="card-meta" style={{ marginBottom: 0 }}>
                          {cat.description || 'Explore items in this category'}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* Featured Products */}
          <section className="section">
            <div className="container">
              <div className="section-header">
                <div>
                  <h2 className="section-title">Featured Products</h2>
                  <p className="section-subtitle">Handpicked quality items ready to order</p>
                </div>
                <Link to="/products" className="section-link">
                  See all →
                </Link>
              </div>

              {products.length === 0 ? (
                <div className="empty-state">No products available yet.</div>
              ) : (
                <div className="grid-3">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Featured Restaurants */}
          <section className="section">
            <div className="container">
              <div className="section-header">
                <div>
                  <h2 className="section-title">Featured Restaurants</h2>
                  <p className="section-subtitle">Top-rated local kitchens near you</p>
                </div>
                <Link to="/restaurants" className="section-link">
                  Browse restaurants →
                </Link>
              </div>

              {restaurants.length === 0 ? (
                <div className="empty-state">No restaurants available yet.</div>
              ) : (
                <div className="grid-3">
                  {restaurants.map((restaurant) => (
                    <RestaurantCard key={restaurant.id} restaurant={restaurant} />
                  ))}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default HomePage;
