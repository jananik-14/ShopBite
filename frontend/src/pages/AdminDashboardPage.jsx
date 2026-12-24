import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ClipboardList,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Store,
  Trash2,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import AdminDeliveryTab from '../components/AdminDeliveryTab';
import AdminOverviewTab from '../components/AdminOverviewTab';
import { useAuth } from '../context/AuthContext';
import {
  getCategories,
  getProducts,
  getRestaurants,
} from '../services/catalogService';
import {
  createCategory,
  createMenuItem,
  createProduct,
  createRestaurant,
  deleteCategory,
  deleteMenuItem,
  deleteProduct,
  deleteRestaurant,
  getAdminDashboard,
  getAdminOrders,
  getMenuItems,
  updateAdminOrderStatus,
  updateCategory,
  updateMenuItem,
  updateProduct,
  updateRestaurant,
} from '../services/adminService';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'orders', label: 'Orders', icon: ClipboardList },
  { id: 'delivery', label: 'Delivery', icon: Truck },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'restaurants', label: 'Restaurants', icon: Store },
  { id: 'menu-items', label: 'Menu Items', icon: UtensilsCrossed },
];

function extractApiError(err, fallback) {
  const data = err.response?.data;
  if (!data) return fallback;
  if (typeof data.detail === 'string') return data.detail;
  if (Array.isArray(data.non_field_errors) && data.non_field_errors.length > 0) {
    return data.non_field_errors[0];
  }
  if (typeof data === 'object') {
    const messages = Object.entries(data).map(([field, msgs]) => {
      const text = Array.isArray(msgs) ? msgs[0] : String(msgs);
      return `${field}: ${text}`;
    });
    if (messages.length > 0) return messages.join(' | ');
  }
  return fallback;
}

function AdminDashboardPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get('tab');
  const activeTab = TABS.some((t) => t.id === tabParam) ? tabParam : 'overview';
  const setActiveTab = (tabId) => setSearchParams({ tab: tabId });
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [menuItems, setMenuItems] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [updatingMenuId, setUpdatingMenuId] = useState(null);

  // Form states
  const [catForm, setCatForm] = useState({ id: null, name: '', description: '', icon_name: 'Package' });
  const [prodForm, setProdForm] = useState({ id: null, category: '', name: '', description: '', price: '', stock: '0', image_url: '', is_available: true });
  const [restForm, setRestForm] = useState({ id: null, name: '', cuisine: '', description: '', rating: '4.5', delivery_time: '', delivery_fee: '0.00', image_url: '', is_active: true });
  const [menuForm, setMenuForm] = useState({ id: null, restaurant: '', category: '', name: '', description: '', price: '', image_url: '', is_available: true });

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dash, ord, cats, prods, rests, menus] = await Promise.all([
        getAdminDashboard(),
        getAdminOrders(),
        getCategories(),
        getProducts(),
        getRestaurants(),
        getMenuItems(),
      ]);
      setStats(dash);
      setOrders(Array.isArray(ord) ? ord : []);
      setCategories(Array.isArray(cats) ? cats : []);
      setProducts(Array.isArray(prods) ? prods : []);
      setRestaurants(Array.isArray(rests) ? rests : []);
      setMenuItems(Array.isArray(menus) ? menus : []);
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to load admin dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const showSuccess = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 2500);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleOrderStatusChange = async (orderId, newStatus) => {
    setError('');
    setUpdatingOrderId(orderId);
    try {
      await updateAdminOrderStatus(orderId, newStatus);
      showSuccess(`Order #${orderId} updated to ${newStatus}.`);
      await loadAll();
    } catch (err) {
      setError(extractApiError(err, 'Failed to update order status.'));
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Category CRUD
  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        name: catForm.name.trim(),
        description: catForm.description.trim(),
        icon_name: catForm.icon_name.trim(),
      };
      if (catForm.id) {
        await updateCategory(catForm.id, payload);
        showSuccess('Category updated.');
      } else {
        await createCategory(payload);
        showSuccess('Category created.');
      }
      setCatForm({ id: null, name: '', description: '', icon_name: 'Package' });
      await loadAll();
    } catch (err) {
      setError(extractApiError(err, 'Failed to save category.'));
    }
  };

  const handleDeleteCategory = async (id) => {
    setError('');
    try {
      await deleteCategory(id);
      showSuccess('Category deleted.');
      await loadAll();
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete category.'));
    }
  };

  // Product CRUD
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        category: Number(prodForm.category),
        name: prodForm.name.trim(),
        description: prodForm.description.trim(),
        price: prodForm.price,
        stock: Number(prodForm.stock),
        image_url: prodForm.image_url.trim(),
        is_available: prodForm.is_available,
      };
      if (prodForm.id) {
        await updateProduct(prodForm.id, payload);
        showSuccess('Product updated.');
      } else {
        await createProduct(payload);
        showSuccess('Product created.');
      }
      setProdForm({ id: null, category: '', name: '', description: '', price: '', stock: '0', image_url: '', is_available: true });
      await loadAll();
    } catch (err) {
      setError(extractApiError(err, 'Failed to save product.'));
    }
  };

  const handleDeleteProduct = async (id) => {
    setError('');
    try {
      await deleteProduct(id);
      showSuccess('Product deleted.');
      await loadAll();
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete product.'));
    }
  };

  // Restaurant CRUD
  const handleRestaurantSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        name: restForm.name.trim(),
        cuisine: restForm.cuisine.trim(),
        description: restForm.description.trim(),
        rating: restForm.rating,
        delivery_time: restForm.delivery_time.trim(),
        delivery_fee: restForm.delivery_fee,
        image_url: restForm.image_url.trim(),
        is_active: restForm.is_active,
      };
      if (restForm.id) {
        await updateRestaurant(restForm.id, payload);
        showSuccess('Restaurant updated.');
      } else {
        await createRestaurant(payload);
        showSuccess('Restaurant created.');
      }
      setRestForm({ id: null, name: '', cuisine: '', description: '', rating: '4.5', delivery_time: '', delivery_fee: '0.00', image_url: '', is_active: true });
      await loadAll();
    } catch (err) {
      setError(extractApiError(err, 'Failed to save restaurant.'));
    }
  };

  const handleDeleteRestaurant = async (id) => {
    setError('');
    try {
      await deleteRestaurant(id);
      showSuccess('Restaurant deleted.');
      await loadAll();
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete restaurant.'));
    }
  };

  // MenuItem CRUD
  const handleMenuSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        restaurant: Number(menuForm.restaurant),
        category: menuForm.category.trim(),
        name: menuForm.name.trim(),
        description: menuForm.description.trim(),
        price: menuForm.price,
        image_url: menuForm.image_url.trim(),
        is_available: menuForm.is_available,
      };
      if (menuForm.id) {
        await updateMenuItem(menuForm.id, payload);
        showSuccess('Menu item updated.');
      } else {
        await createMenuItem(payload);
        showSuccess('Menu item created.');
      }
      setMenuForm({ id: null, restaurant: '', category: '', name: '', description: '', price: '', image_url: '', is_available: true });
      await loadAll();
    } catch (err) {
      setError(extractApiError(err, 'Failed to save menu item.'));
    }
  };

  const handleDeleteMenu = async (id) => {
    setError('');
    try {
      await deleteMenuItem(id);
      showSuccess('Menu item deleted.');
      await loadAll();
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete menu item.'));
    }
  };

  const handleToggleMenuAvailability = async (item) => {
    setError('');
    setUpdatingMenuId(item.id);
    try {
      await updateMenuItem(item.id, { is_available: !item.is_available });
      showSuccess(`${item.name} marked as ${!item.is_available ? 'Available' : 'Unavailable'}.`);
      await loadAll();
    } catch (err) {
      setError(extractApiError(err, 'Failed to update menu item availability.'));
    } finally {
      setUpdatingMenuId(null);
    }
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-header" style={{ alignItems: 'center' }}>
          <div>
            <h1 className="section-title">Admin Dashboard</h1>
            <p className="section-subtitle">Manage ShopBite orders, catalog, and restaurants</p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={loadAll}>
            <RefreshCw size={15} />
            <span>Refresh</span>
          </button>
        </div>

        {feedback && (
          <div className="notice-banner" role="status">
            {feedback}
          </div>
        )}

        {error && (
          <div
            className="notice-banner"
            role="alert"
            style={{ backgroundColor: '#fef2f2', borderColor: '#fecaca', color: '#dc2626' }}
          >
            {error}
          </div>
        )}

        <div className="admin-shell">
          <aside className="admin-sidebar" aria-label="Admin navigation">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`admin-nav-btn ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={17} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              className="admin-nav-btn"
              onClick={handleLogout}
              style={{ color: '#dc2626', marginTop: '0.5rem' }}
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </aside>

          <div>
            {loading && <div className="empty-state">Loading dashboard...</div>}

            {!loading && activeTab === 'overview' && stats && (
              <AdminOverviewTab
                stats={stats}
                orders={orders}
                onNavigateTab={setActiveTab}
              />
            )}

            {!loading && activeTab === 'orders' && (
              orders.length === 0 ? (
                <div className="empty-state">No orders placed yet.</div>
              ) : (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Customer</th>
                        <th>Phone &amp; Address</th>
                        <th>Type</th>
                        <th>Total</th>
                        <th>Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((o) => (
                        <tr key={o.id}>
                          <td>#{o.id}</td>
                          <td>
                            <strong>{o.customer_name || '—'}</strong>
                            <div className="card-meta" style={{ marginBottom: 0 }}>{o.customer_email}</div>
                          </td>
                          <td>
                            <div>{o.customer_phone || '—'}</div>
                            <div className="card-meta" style={{ marginBottom: 0 }}>
                              {o.delivery_address}{o.pincode ? ` (${o.pincode})` : ''}
                            </div>
                          </td>
                          <td style={{ textTransform: 'capitalize' }}>{o.order_type}</td>
                          <td><strong>${Number(o.total_amount).toFixed(2)}</strong></td>
                          <td>{new Date(o.created_at).toLocaleDateString()}</td>
                          <td>
                            <select
                              className="select-input"
                              value={o.status}
                              onChange={(e) => handleOrderStatusChange(o.id, e.target.value)}
                              aria-label={`Status for order ${o.id}`}
                              style={{ width: 'auto' }}
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            )}

            {!loading && activeTab === 'delivery' && (
              <AdminDeliveryTab
                orders={orders}
                onStatusChange={handleOrderStatusChange}
                updatingOrderId={updatingOrderId}
              />
            )}

            {!loading && activeTab === 'categories' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <form className="summary-card" onSubmit={handleCategorySubmit}>
                  <h2 className="card-title" style={{ marginBottom: '1rem' }}>
                    {catForm.id ? 'Edit Category' : 'Add Category'}
                  </h2>
                  <div className="admin-form-grid">
                    <input
                      className="form-input"
                      placeholder="Category Name"
                      value={catForm.name}
                      onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                      required
                    />
                    <input
                      className="form-input"
                      placeholder="Icon Name (e.g. Apple, Coffee)"
                      value={catForm.icon_name}
                      onChange={(e) => setCatForm({ ...catForm, icon_name: e.target.value })}
                    />
                  </div>
                  <input
                    className="form-input"
                    placeholder="Description"
                    value={catForm.description}
                    onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                    style={{ marginTop: '0.75rem' }}
                  />
                  <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                    <button type="submit" className="btn btn-primary btn-sm">
                      <Plus size={15} />
                      <span>{catForm.id ? 'Update Category' : 'Create Category'}</span>
                    </button>
                    {catForm.id && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setCatForm({ id: null, name: '', description: '', icon_name: 'Package' })}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map((c) => (
                        <tr key={c.id}>
                          <td><strong>{c.name}</strong></td>
                          <td>{c.description}</td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => setCatForm(c)}>
                                <Pencil size={14} />
                              </button>
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => handleDeleteCategory(c.id)} style={{ color: '#dc2626' }}>
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {!loading && activeTab === 'products' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <form className="summary-card" onSubmit={handleProductSubmit}>
                  <h2 className="card-title" style={{ marginBottom: '1rem' }}>
                    {prodForm.id ? 'Edit Product' : 'Add Product'}
                  </h2>
                  <div className="admin-form-grid">
                    <select
                      className="select-input"
                      value={prodForm.category}
                      onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                      required
                    >
                      <option value="">Select Category</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                    <input
                      className="form-input"
                      placeholder="Product Name"
                      value={prodForm.name}
                      onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                      required
                    />
                    <input
                      className="form-input"
                      type="number"
                      step="0.01"
                      placeholder="Price"
                      value={prodForm.price}
                      onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                      required
                    />
                    <input
                      className="form-input"
                      type="number"
                      placeholder="Stock"
                      value={prodForm.stock}
                      onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                      required
                    />
                  </div>
                  <input
                    className="form-input"
                    placeholder="Image URL"
                    value={prodForm.image_url}
                    onChange={(e) => setProdForm({ ...prodForm, image_url: e.target.value })}
                    style={{ marginTop: '0.75rem' }}
                  />
                  <input
                    className="form-input"
                    placeholder="Description"
                    value={prodForm.description}
                    onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                    style={{ marginTop: '0.75rem' }}
                  />
                  <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                    <button type="submit" className="btn btn-primary btn-sm">
                      <Plus size={15} />
                      <span>{prodForm.id ? 'Update Product' : 'Create Product'}</span>
                    </button>
                    {prodForm.id && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setProdForm({ id: null, category: '', name: '', description: '', price: '', stock: '0', image_url: '', is_available: true })}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((p) => (
                        <tr key={p.id}>
                          <td><strong>{p.name}</strong></td>
                          <td>{p.category_name}</td>
                          <td>${Number(p.price).toFixed(2)}</td>
                          <td>{p.stock}</td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => setProdForm({ ...p, category: String(p.category), price: String(p.price), stock: String(p.stock) })}>
                                <Pencil size={14} />
                              </button>
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => handleDeleteProduct(p.id)} style={{ color: '#dc2626' }}>
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {!loading && activeTab === 'restaurants' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <form className="summary-card" onSubmit={handleRestaurantSubmit}>
                  <h2 className="card-title" style={{ marginBottom: '1rem' }}>
                    {restForm.id ? 'Edit Restaurant' : 'Add Restaurant'}
                  </h2>
                  <div className="admin-form-grid">
                    <input
                      className="form-input"
                      placeholder="Restaurant Name"
                      value={restForm.name}
                      onChange={(e) => setRestForm({ ...restForm, name: e.target.value })}
                      required
                    />
                    <input
                      className="form-input"
                      placeholder="Cuisine"
                      value={restForm.cuisine}
                      onChange={(e) => setRestForm({ ...restForm, cuisine: e.target.value })}
                      required
                    />
                    <input
                      className="form-input"
                      placeholder="Delivery Time (e.g. 20-30 min)"
                      value={restForm.delivery_time}
                      onChange={(e) => setRestForm({ ...restForm, delivery_time: e.target.value })}
                    />
                    <input
                      className="form-input"
                      type="number"
                      step="0.01"
                      placeholder="Delivery Fee"
                      value={restForm.delivery_fee}
                      onChange={(e) => setRestForm({ ...restForm, delivery_fee: e.target.value })}
                    />
                  </div>
                  <input
                    className="form-input"
                    placeholder="Image URL"
                    value={restForm.image_url}
                    onChange={(e) => setRestForm({ ...restForm, image_url: e.target.value })}
                    style={{ marginTop: '0.75rem' }}
                  />
                  <input
                    className="form-input"
                    placeholder="Description"
                    value={restForm.description}
                    onChange={(e) => setRestForm({ ...restForm, description: e.target.value })}
                    style={{ marginTop: '0.75rem' }}
                  />
                  <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                    <button type="submit" className="btn btn-primary btn-sm">
                      <Plus size={15} />
                      <span>{restForm.id ? 'Update Restaurant' : 'Create Restaurant'}</span>
                    </button>
                    {restForm.id && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setRestForm({ id: null, name: '', cuisine: '', description: '', rating: '4.5', delivery_time: '', delivery_fee: '0.00', image_url: '', is_active: true })}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Cuisine</th>
                        <th>Delivery</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {restaurants.map((r) => (
                        <tr key={r.id}>
                          <td><strong>{r.name}</strong></td>
                          <td>{r.cuisine}</td>
                          <td>{r.delivery_time}</td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => setRestForm({ ...r, rating: String(r.rating), delivery_fee: String(r.delivery_fee) })}>
                                <Pencil size={14} />
                              </button>
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => handleDeleteRestaurant(r.id)} style={{ color: '#dc2626' }}>
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {!loading && activeTab === 'menu-items' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <form className="summary-card" onSubmit={handleMenuSubmit}>
                  <h2 className="card-title" style={{ marginBottom: '1rem' }}>
                    {menuForm.id ? 'Edit Menu Item' : 'Add Menu Item'}
                  </h2>
                  <div className="admin-form-grid">
                    <select
                      className="select-input"
                      value={menuForm.restaurant}
                      onChange={(e) => setMenuForm({ ...menuForm, restaurant: e.target.value })}
                      required
                    >
                      <option value="">Select Restaurant</option>
                      {restaurants.map((r) => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                      ))}
                    </select>
                    <input
                      className="form-input"
                      placeholder="Menu Category (e.g. Mains)"
                      value={menuForm.category}
                      onChange={(e) => setMenuForm({ ...menuForm, category: e.target.value })}
                      required
                    />
                    <input
                      className="form-input"
                      placeholder="Item Name"
                      value={menuForm.name}
                      onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                      required
                    />
                    <input
                      className="form-input"
                      type="number"
                      step="0.01"
                      placeholder="Price"
                      value={menuForm.price}
                      onChange={(e) => setMenuForm({ ...menuForm, price: e.target.value })}
                      required
                    />
                  </div>
                  <input
                    className="form-input"
                    placeholder="Image URL"
                    value={menuForm.image_url}
                    onChange={(e) => setMenuForm({ ...menuForm, image_url: e.target.value })}
                    style={{ marginTop: '0.75rem' }}
                  />
                  <input
                    className="form-input"
                    placeholder="Description"
                    value={menuForm.description}
                    onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })}
                    style={{ marginTop: '0.75rem' }}
                  />
                  <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                    <button type="submit" className="btn btn-primary btn-sm">
                      <Plus size={15} />
                      <span>{menuForm.id ? 'Update Menu Item' : 'Create Menu Item'}</span>
                    </button>
                    {menuForm.id && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setMenuForm({ id: null, restaurant: '', category: '', name: '', description: '', price: '', image_url: '', is_available: true })}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Availability</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {menuItems.map((m) => (
                        <tr key={m.id}>
                          <td><strong>{m.name}</strong></td>
                          <td>{m.category}</td>
                          <td>${Number(m.price).toFixed(2)}</td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              disabled={updatingMenuId === m.id}
                              onClick={() => handleToggleMenuAvailability(m)}
                              style={{
                                borderColor: m.is_available ? 'var(--primary)' : '#fecaca',
                                color: m.is_available ? 'var(--primary)' : '#dc2626',
                                backgroundColor: m.is_available ? 'var(--primary-soft)' : '#fef2f2',
                              }}
                            >
                              {updatingMenuId === m.id
                                ? 'Updating...'
                                : m.is_available
                                  ? 'Available'
                                  : 'Unavailable'}
                            </button>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => setMenuForm({ ...m, restaurant: String(m.restaurant), price: String(m.price) })}>
                                <Pencil size={14} />
                              </button>
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => handleDeleteMenu(m.id)} style={{ color: '#dc2626' }}>
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default AdminDashboardPage;
