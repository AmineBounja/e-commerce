import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Package, ShoppingBag, ShoppingCart, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cart, setIsOpen } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <ShoppingBag size={18} />
          </span>
          <span>Atelier Commerce</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Catalogue
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/orders" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Package size={16} />
              Mes commandes
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <LayoutDashboard size={16} />
              Administration
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => (isAuthenticated ? setIsOpen(true) : navigate('/login'))}
            aria-label="Ouvrir le panier"
          >
            <ShoppingCart size={17} />
            <span>Panier</span>
            <span className="badge-count">{cart.totalItems || 0}</span>
          </button>

          {isAuthenticated ? (
            <>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  color: 'var(--ink-muted)',
                  padding: '0 0.4rem',
                }}
              >
                <User size={15} />
                {user.fullName}
                {isAdmin && (
                  <span className="status-badge status-CONFIRMED" style={{ fontSize: '0.68rem' }}>
                    ADMIN
                  </span>
                )}
              </span>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                <LogOut size={15} />
                Quitter
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                Connexion
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                S'inscrire
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
