import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, Search, X } from 'lucide-react';
import RestaurantCard from '../components/RestaurantCard';
import { getRestaurants } from '../services/catalogService';

function RestaurantsPage() {
  const [allRestaurants, setAllRestaurants] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getRestaurants()
      .then((data) => setAllRestaurants(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  const cuisines = useMemo(
    () => ['All', ...new Set(allRestaurants.map((r) => r.cuisine).filter(Boolean))],
    [allRestaurants]
  );

  const fetchRestaurants = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (selectedCuisine !== 'All') params.cuisine = selectedCuisine;

      const data = await getRestaurants(params);
      setRestaurants(Array.isArray(data) ? data : []);
    } catch {
      setError('Failed to load restaurants. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCuisine]);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  const hasActiveFilters = searchQuery.trim() !== '' || selectedCuisine !== 'All';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCuisine('All');
  };

  return (
    <section className="section">
      <div className="container">
        <div className="page-header" style={{ paddingTop: 0 }}>
          <h1 className="section-title">Restaurants</h1>
          <p className="section-subtitle">
            Discover local kitchens, cuisines, and fast delivery options
          </p>
        </div>

        <div className="toolbar">
          <div className="search-box">
            <Search size={17} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search restaurants or cuisines..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search restaurants"
            />
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={clearFilters}
            >
              <X size={15} />
              <span>Clear Filters</span>
            </button>
          )}
        </div>

        <div className="filter-pills" role="group" aria-label="Cuisine filters">
          {cuisines.map((cuisine) => (
            <button
              key={cuisine}
              type="button"
              className={`filter-pill ${selectedCuisine === cuisine ? 'active' : ''}`}
              onClick={() => setSelectedCuisine(cuisine)}
            >
              {cuisine}
            </button>
          ))}
        </div>

        {error && (
          <div className="empty-state">
            <p style={{ marginBottom: '1rem', color: '#dc2626' }}>{error}</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={fetchRestaurants}>
              <RefreshCw size={15} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {loading && !error && (
          <div className="empty-state">Loading restaurants...</div>
        )}

        {!loading && !error && restaurants.length === 0 && (
          <div className="empty-state">
            <p style={{ marginBottom: '1rem' }}>
              {hasActiveFilters
                ? 'No restaurants match your current filters.'
                : 'No restaurants available yet.'}
            </p>
            {hasActiveFilters && (
              <button type="button" className="btn btn-primary btn-sm" onClick={clearFilters}>
                Clear Filters
              </button>
            )}
          </div>
        )}

        {!loading && !error && restaurants.length > 0 && (
          <div className="grid-3">
            {restaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default RestaurantsPage;
