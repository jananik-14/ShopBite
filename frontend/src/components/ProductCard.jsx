import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { FALLBACK_IMAGE } from '../services/catalogService';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';

function ProductCard({ product }) {
  const { user } = useAuth();
  const { isProductFavorited, toggleProductFavorite } = useFavorites();
  const navigate = useNavigate();
  const location = useLocation();

  const imageSrc = product.image_url || product.image || FALLBACK_IMAGE;
  const categoryLabel = product.category_name || product.category || '';
  const priceValue = Number(product.price || 0);
  const favorited = isProductFavorited(product.id);

  const handleHeartClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    try {
      await toggleProductFavorite(product.id);
    } catch {
      // handled silently or via FavoritesContext
    }
  };

  return (
    <article className="card" style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={handleHeartClick}
        aria-label={favorited ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`}
        style={{
          position: 'absolute',
          top: '0.65rem',
          right: '0.65rem',
          zIndex: 2,
          width: '34px',
          height: '34px',
          borderRadius: '999px',
          border: '1px solid var(--border)',
          backgroundColor: 'rgba(255, 255, 255, 0.92)',
          color: favorited ? '#dc2626' : 'var(--text-muted)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
        }}
      >
        <Heart size={17} fill={favorited ? 'currentColor' : 'none'} />
      </button>

      <img
        src={imageSrc}
        alt={product.name}
        className="card-image"
        loading="lazy"
        onError={(e) => {
          e.currentTarget.src = FALLBACK_IMAGE;
        }}
      />
      <div className="card-body">
        <h3 className="card-title">{product.name}</h3>
        <p className="card-meta">{categoryLabel}</p>
        <div className="card-footer">
          <span className="price-tag">${priceValue.toFixed(2)}</span>
          <Link to={`/products/${product.id}`} className="btn btn-primary btn-sm">
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
