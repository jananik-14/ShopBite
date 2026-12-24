import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';

const currentYear = new Date().getFullYear();

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand-logo" style={{ marginBottom: '0.65rem' }}>
              <ShoppingBag size={22} />
              <span>ShopBite</span>
            </Link>
            <p className="card-meta" style={{ maxWidth: '320px', marginBottom: 0 }}>
              Fresh everyday products and curated local restaurants delivered to your doorstep.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Explore</h3>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/products">Products</Link></li>
              <li><Link to="/restaurants">Restaurants</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Account</h3>
            <ul className="footer-links">
              <li><Link to="/login">Login</Link></li>
              <li><Link to="/cart">Shopping Cart</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          © {currentYear} ShopBite. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
