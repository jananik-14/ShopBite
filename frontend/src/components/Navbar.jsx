import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Heart,
  LogIn,
  LogOut,
  Menu,
  ShoppingBag,
  ShoppingCart,
  User,
  UserPlus,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { productCart, foodCart } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const productCount = productCart.reduce((sum, item) => sum + item.quantity, 0);
  const foodCount = foodCart.reduce((sum, item) => sum + item.quantity, 0);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/login');
  };

  const isAdmin = user?.role === 'admin';

  if (isAdmin) {
    const adminLinks = [
      { tab: 'overview', label: 'Overview' },
      { tab: 'orders', label: 'Orders' },
      { tab: 'delivery', label: 'Delivery' },
      { tab: 'products', label: 'Products' },
      { tab: 'categories', label: 'Categories' },
      { tab: 'restaurants', label: 'Restaurants' },
      { tab: 'menu-items', label: 'Menu Items' },
    ];

    return (
      <header className="navbar">
        <div className="container navbar-inner">
          <Link to="/admin/dashboard" className="brand-logo" onClick={closeMenu}>
            <ShoppingBag size={24} />
            <span>ShopBite Admin</span>
          </Link>

          <nav className="nav-links" aria-label="Admin navigation">
            {adminLinks.map((item) => (
              <Link
                key={item.tab}
                to={`/admin/dashboard?tab=${item.tab}`}
                className="nav-link"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="icon-link"
              onClick={handleLogout}
              style={{ cursor: 'pointer', color: '#dc2626' }}
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`}>
          {adminLinks.map((item) => (
            <Link
              key={item.tab}
              to={`/admin/dashboard?tab=${item.tab}`}
              className="nav-link"
              onClick={closeMenu}
            >
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            className="nav-link"
            onClick={handleLogout}
            style={{ background: 'none', border: 'none', textAlign: 'left', padding: 0, cursor: 'pointer', color: '#dc2626' }}
          >
            Logout
          </button>
        </div>
      </header>
    );
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={closeMenu}>
          <ShoppingBag size={24} />
          <span>ShopBite</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink to="/" end className="nav-link">
            Home
          </NavLink>
          <NavLink to="/products" className="nav-link">
            Products
          </NavLink>
          <NavLink to="/restaurants" className="nav-link">
            Restaurants
          </NavLink>
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <NavLink to="/favorites" className="icon-link">
                <Heart size={16} />
                <span>Favorites</span>
              </NavLink>
              <NavLink to="/orders" className="icon-link">
                <span>My Orders</span>
              </NavLink>
              <NavLink to="/profile" className="icon-link">
                <User size={16} />
                <span>{user.full_name || user.email}</span>
              </NavLink>
              <button type="button" className="icon-link" onClick={handleLogout} style={{ cursor: 'pointer' }}>
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="icon-link">
                <LogIn size={16} />
                <span>Login</span>
              </NavLink>
              <NavLink to="/register" className="icon-link">
                <UserPlus size={16} />
                <span>Register</span>
              </NavLink>
            </>
          )}

          <NavLink to="/cart/products" className="icon-link">
            <ShoppingCart size={16} />
            <span>Products ({productCount})</span>
          </NavLink>
          <NavLink to="/cart/food" className="icon-link">
            <UtensilsCrossed size={16} />
            <span>Food ({foodCount})</span>
          </NavLink>
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`}>
        <NavLink to="/" end className="nav-link" onClick={closeMenu}>
          Home
        </NavLink>
        <NavLink to="/products" className="nav-link" onClick={closeMenu}>
          Products
        </NavLink>
        <NavLink to="/restaurants" className="nav-link" onClick={closeMenu}>
          Restaurants
        </NavLink>
        {user ? (
          <>
            <NavLink to="/favorites" className="nav-link" onClick={closeMenu}>
              Favorites
            </NavLink>
            <NavLink to="/orders" className="nav-link" onClick={closeMenu}>
              My Orders
            </NavLink>
            <NavLink to="/profile" className="nav-link" onClick={closeMenu}>
              Profile ({user.full_name || user.email})
            </NavLink>
            <button
              type="button"
              className="nav-link"
              onClick={handleLogout}
              style={{ background: 'none', border: 'none', textAlign: 'left', padding: 0, cursor: 'pointer' }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className="nav-link" onClick={closeMenu}>
              Login
            </NavLink>
            <NavLink to="/register" className="nav-link" onClick={closeMenu}>
              Register
            </NavLink>
          </>
        )}
        <NavLink to="/cart/products" className="nav-link" onClick={closeMenu}>
          Product Cart ({productCount})
        </NavLink>
        <NavLink to="/cart/food" className="nav-link" onClick={closeMenu}>
          Food Cart ({foodCount})
        </NavLink>
      </div>
    </header>
  );
}

export default Navbar;
