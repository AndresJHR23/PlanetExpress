import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ChatWidget from './ChatWidget';
import './Layout.css';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isAdmin = user?.role === 'admin';
  const isAgent = user?.role === 'agent';
  const isCustomer = user?.role === 'customer';

  return (
    <div className="layout">
      <header className="header">
        <button type="button" className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menú de navegación">
          ☰
        </button>
        <Link to={isCustomer ? '/mis-envios' : '/'} className="logo">
          <span className="logo-mark">🚀</span>
          <span className="logo-text">
            Planet Express
            <span className="logo-sub">Intergalactic Shipping Control</span>
          </span>
        </Link>
        <nav className={`nav ${menuOpen ? 'open' : ''}`}>
          {isCustomer && (
            <>
              <Link to="/mis-envios" className={location.pathname === '/mis-envios' ? 'active' : ''} onClick={() => setMenuOpen(false)}>Mis envíos</Link>
              <Link to="/nueva-solicitud" className={location.pathname === '/nueva-solicitud' ? 'active' : ''} onClick={() => setMenuOpen(false)}>Nueva solicitud</Link>
            </>
          )}
          {(isAdmin || isAgent) && (
            <>
              <Link to="/" className={location.pathname === '/' ? 'active' : ''} onClick={() => setMenuOpen(false)}>Dashboard</Link>
              <Link to="/procesar" className={location.pathname === '/procesar' ? 'active' : ''} onClick={() => setMenuOpen(false)}>Procesar</Link>
              <Link to="/solicitudes" className={location.pathname.startsWith('/solicitudes') ? 'active' : ''} onClick={() => setMenuOpen(false)}>Solicitudes</Link>
            </>
          )}
          {isAdmin && (
            <Link to="/usuarios" className={location.pathname === '/usuarios' ? 'active' : ''} onClick={() => setMenuOpen(false)}>Usuarios</Link>
          )}
          <button type="button" className="nav-logout" onClick={handleLogout}>Cerrar sesión</button>
        </nav>
        <span className="user-badge">{user?.full_name} ({user?.role})</span>
      </header>
      <main className="main">{children}</main>
      <ChatWidget />
    </div>
  );
}
