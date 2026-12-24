import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import {
  addProductFavorite,
  addRestaurantFavorite,
  getFavorites,
  removeProductFavorite,
  removeRestaurantFavorite,
} from '../services/favoritesService';

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const [favoriteProducts, setFavoriteProducts] = useState([]);
  const [favoriteRestaurants, setFavoriteRestaurants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [togglingKeys, setTogglingKeys] = useState({});

  const loadFavorites = useCallback(async () => {
    if (!user) {
      setFavoriteProducts([]);
      setFavoriteRestaurants([]);
      setError('');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await getFavorites();
      setFavoriteProducts(Array.isArray(data?.products) ? data.products : []);
      setFavoriteRestaurants(Array.isArray(data?.restaurants) ? data.restaurants : []);
    } catch {
      setError('Unable to load your favorites. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  const isProductFavorited = (productId) =>
    favoriteProducts.some((f) => f.product === productId);

  const isRestaurantFavorited = (restaurantId) =>
    favoriteRestaurants.some((f) => f.restaurant === restaurantId);

  const toggleProductFavorite = async (productId) => {
    const key = `p-${productId}`;
    if (togglingKeys[key]) return;
    setTogglingKeys((prev) => ({ ...prev, [key]: true }));
    try {
      if (isProductFavorited(productId)) {
        await removeProductFavorite(productId);
        setFavoriteProducts((prev) => prev.filter((f) => f.product !== productId));
      } else {
        const created = await addProductFavorite(productId);
        setFavoriteProducts((prev) => [created, ...prev.filter((f) => f.product !== productId)]);
      }
    } finally {
      setTogglingKeys((prev) => ({ ...prev, [key]: false }));
    }
  };

  const toggleRestaurantFavorite = async (restaurantId) => {
    const key = `r-${restaurantId}`;
    if (togglingKeys[key]) return;
    setTogglingKeys((prev) => ({ ...prev, [key]: true }));
    try {
      if (isRestaurantFavorited(restaurantId)) {
        await removeRestaurantFavorite(restaurantId);
        setFavoriteRestaurants((prev) => prev.filter((f) => f.restaurant !== restaurantId));
      } else {
        const created = await addRestaurantFavorite(restaurantId);
        setFavoriteRestaurants((prev) => [created, ...prev.filter((f) => f.restaurant !== restaurantId)]);
      }
    } finally {
      setTogglingKeys((prev) => ({ ...prev, [key]: false }));
    }
  };

  return (
    <FavoritesContext.Provider
      value={{
        favoriteProducts,
        favoriteRestaurants,
        loading,
        error,
        refreshFavorites: loadFavorites,
        isProductFavorited,
        isRestaurantFavorited,
        toggleProductFavorite,
        toggleRestaurantFavorite,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return ctx;
}
