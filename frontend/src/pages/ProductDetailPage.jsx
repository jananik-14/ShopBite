import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Minus, Plus, RefreshCw, ShoppingCart } from 'lucide-react';
import {
  FALLBACK_IMAGE,
  getProductById,
  getProducts,
} from '../services/catalogService';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';

function ProductDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToProductCart } = useCart();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [cartError, setCartError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setNotFound(false);
    setError('');
    try {
      const data = await getProductById(id);
      setProduct(data);
      setQuantity(1);

      if (data?.category) {
        const rel = await getProducts({ category: data.category });
        setRelatedProducts(
          (Array.isArray(rel) ? rel : [])
            .filter((item) => item.id !== data.id)
            .slice(0, 3)
        );
      } else {
        setRelatedProducts([]);
      }
    } catch (err) {
      if (err.response?.status === 404) {
        setNotFound(true);
      } else {
        setError('Unable to load product details. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">Loading product details...</div>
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
              Product Not Found
            </h1>
            <p className="card-meta" style={{ marginBottom: '1.25rem' }}>
              The product you are looking for does not exist or may have been removed.
            </p>
            <Link to="/products" className="btn btn-primary btn-sm">
              <ArrowLeft size={16} />
              <span>Back to Products</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">
            <p style={{ marginBottom: '1rem', color: '#dc2626' }}>
              {error || 'Unable to load product.'}
            </p>
            <button type="button" className="btn btn-primary btn-sm" onClick={loadProduct}>
              <RefreshCw size={15} />
              <span>Retry</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  const imageSrc = product.image_url || FALLBACK_IMAGE;
  const priceValue = Number(product.price || 0);
  const categoryLabel = product.category_name || 'Product';

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    setCartError('');
    try {
      await addToProductCart(product.id, quantity);
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 2000);
    } catch (err) {
      setCartError(err.response?.data?.detail || 'Could not add product to cart.');
    }
  };

  return (
    <section className="section">
      <div className="container">
        <Link
          to="/products"
          className="section-link"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1.25rem' }}
        >
          <ArrowLeft size={16} />
          <span>Back to Products</span>
        </Link>

        <div className="hero-card" style={{ marginBottom: '2.5rem' }}>
          <div className="hero-image-wrap">
            <img
              src={imageSrc}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
            />
          </div>

          <div>
            <span className="hero-badge">{categoryLabel}</span>
            <h1 className="section-title" style={{ fontSize: '2rem', marginBottom: '0.65rem' }}>
              {product.name}
            </h1>
            <p className="price-tag" style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>
              ${priceValue.toFixed(2)}
            </p>
            <p className="hero-desc" style={{ marginBottom: '1.5rem' }}>
              {product.description || 'Fresh quality product available on ShopBite.'}
            </p>

            {cartError && (
              <p className="form-error" style={{ marginBottom: '0.85rem' }}>
                {cartError}
              </p>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
              <div className="qty-controls">
                <button
                  type="button"
                  className="qty-btn"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  <Minus size={16} />
                </button>
                <span style={{ fontWeight: 700, minWidth: '1.5rem', textAlign: 'center' }}>
                  {quantity}
                </span>
                <button
                  type="button"
                  className="qty-btn"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => q + 1)}
                >
                  <Plus size={16} />
                </button>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={handleAddToCart}
              >
                {addedFeedback ? <Check size={18} /> : <ShoppingCart size={18} />}
                <span>{addedFeedback ? 'Added to Product Cart' : 'Add to Product Cart'}</span>
              </button>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <div>
            <div className="section-header">
              <div>
                <h2 className="section-title">Related Products</h2>
                <p className="section-subtitle">More items from {categoryLabel}</p>
              </div>
            </div>
            <div className="grid-3">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default ProductDetailPage;
