import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="brand">Marketly</Link>
        <nav className="nav-links">
          <NavLink to="/">Shop</NavLink>
          <NavLink to="/cart">Cart{count > 0 && <span className="badge">{count}</span>}</NavLink>
          {user ? (
            <>
              <NavLink to="/orders">My orders</NavLink>
              {user.isAdmin && <NavLink to="/admin">Admin</NavLink>}
              <button
                className="link-btn"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
              >
                Sign out ({user.name.split(' ')[0]})
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Sign in</NavLink>
              <Link to="/register" className="btn btn-sm">Create account</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
