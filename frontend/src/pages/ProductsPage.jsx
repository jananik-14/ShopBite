import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Search, X } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { getCategories, getProducts } from '../services/catalogService';

function ProductsPage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortOrder, setSortOrder] = useState('default');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getCategories()
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (sortOrder === 'price-asc') params.ordering = 'price';
      if (sortOrder === 'price-desc') params.ordering = '-price';

      const data = await getProducts(params);
      setProducts(Array.isArray(data) ? data : []);
    } catch {
      setError('Failed to load products. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategory, sortOrder]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedCategory !== 'All' || sortOrder !== 'default';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSortOrder('default');
  };

  return (
    <section className="section">
      <div className="container">
        <div className="page-header" style={{ paddingTop: 0 }}>
          <h1 className="section-title">Products</h1>
          <p className="section-subtitle">
            Browse fresh groceries, bakery items, beverages, and home essentials
          </p>
        </div>

        <div className="toolbar">
          <div className="search-box">
            <Search size={17} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search products"
            />
          </div>

          <div className="toolbar-controls">
            <select
              className="select-input"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              aria-label="Sort products"
              style={{ width: 'auto' }}
            >
              <option value="default">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>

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
        </div>

        <div className="filter-pills" role="group" aria-label="Product categories">
          <button
            type="button"
            className={`filter-pill ${selectedCategory === 'All' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('All')}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`filter-pill ${selectedCategory === cat.name ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat.name)}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {error && (
          <div className="empty-state">
            <p style={{ marginBottom: '1rem', color: '#dc2626' }}>{error}</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={fetchProducts}>
              <RefreshCw size={15} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {loading && !error && (
          <div className="empty-state">Loading products...</div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="empty-state">
            <p style={{ marginBottom: '1rem' }}>
              {hasActiveFilters
                ? 'No products match your current filters.'
                : 'No products available in the catalog yet.'}
            </p>
            {hasActiveFilters && (
              <button type="button" className="btn btn-primary btn-sm" onClick={clearFilters}>
                Clear Filters
              </button>
            )}
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="grid-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default ProductsPage;
