import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Clock, Heart, Star, Truck } from 'lucide-react';
import { FALLBACK_IMAGE } from '../services/catalogService';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';

function RestaurantCard({ restaurant }) {
  const { user } = useAuth();
  const { isRestaurantFavorited, toggleRestaurantFavorite } = useFavorites();
  const navigate = useNavigate();
  const location = useLocation();

  const imageSrc = restaurant.image_url || restaurant.image || FALLBACK_IMAGE;
  const ratingValue = Number(restaurant.rating || 0);
  const deliveryTime = restaurant.delivery_time || restaurant.deliveryTime;
  const deliveryFee = restaurant.delivery_fee ?? restaurant.deliveryFee;
  const favorited = isRestaurantFavorited(restaurant.id);

  const handleHeartClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    try {
      await toggleRestaurantFavorite(restaurant.id);
    } catch {
      // handled silently
    }
  };

  return (
    <Link to={`/restaurants/${restaurant.id}`} className="card" style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={handleHeartClick}
        aria-label={favorited ? `Remove ${restaurant.name} from favorites` : `Add ${restaurant.name} to favorites`}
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
        alt={restaurant.name}
        className="card-image"
        loading="lazy"
        onError={(e) => {
          e.currentTarget.src = FALLBACK_IMAGE;
        }}
      />
      <div className="card-body">
        <div className="card-footer" style={{ marginTop: 0, marginBottom: '0.35rem' }}>
          <h3 className="card-title" style={{ margin: 0 }}>
            {restaurant.name}
          </h3>
          <span className="rating-badge">
            <Star size={14} fill="currentColor" />
            {ratingValue.toFixed(1)}
          </span>
        </div>
        <p className="card-meta" style={{ marginBottom: '0.35rem' }}>
          {restaurant.cuisine}
        </p>
        <div className="delivery-row">
          {deliveryTime && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
              <Clock size={14} />
              {deliveryTime}
            </span>
          )}
          {deliveryFee !== undefined && deliveryFee !== null && deliveryFee !== '' && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
              <Truck size={14} />
              {typeof deliveryFee === 'number' || !Number.isNaN(Number(deliveryFee))
                ? Number(deliveryFee) === 0
                  ? 'Free delivery'
                  : `$${Number(deliveryFee).toFixed(2)} delivery`
                : deliveryFee}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export default RestaurantCard;
