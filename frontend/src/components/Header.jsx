import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

/**
 * Componente Header - Navegación principal de la aplicación
 * Diseño innovador y profesional con navegación responsive
 */
function Header() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <header style={styles.header}>
      <div className="container">
        <div style={styles.headerContent}>
          {/* Logo y título */}
          <Link to="/" style={styles.logo}>
            <div style={styles.logoIcon}>
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <rect width="32" height="32" rx="8" fill="#5e7ce2"/>
                <path d="M16 8L22 12V20L16 24L10 20V12L16 8Z" fill="white"/>
                <circle cx="16" cy="16" r="3" fill="#5e7ce2"/>
              </svg>
            </div>
            <span style={styles.logoText}>Fondos Grupales</span>
          </Link>

          {/* Navegación desktop */}
          <nav style={styles.nav}>
            <Link
              to="/fondos"
              style={{
                ...styles.navLink,
                ...(isActive('/fondos') ? styles.navLinkActive : {})
              }}
            >
              Mis Fondos
            </Link>
            <Link
              to="/fondos/nuevo"
              style={{
                ...styles.navLink,
                ...(isActive('/fondos/nuevo') ? styles.navLinkActive : {})
              }}
            >
              Crear Fondo
            </Link>
          </nav>

          {/* Botón de menú móvil */}
          <button
            style={styles.mobileMenuButton}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Menú móvil */}
        {mobileMenuOpen && (
          <nav style={styles.mobileNav}>
            <Link
              to="/fondos"
              style={styles.mobileNavLink}
              onClick={() => setMobileMenuOpen(false)}
            >
              Mis Fondos
            </Link>
            <Link
              to="/fondos/nuevo"
              style={styles.mobileNavLink}
              onClick={() => setMobileMenuOpen(false)}
            >
              Crear Fondo
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}

const styles = {
  header: {
    backgroundColor: 'var(--color-primary)',
    boxShadow: 'var(--shadow-md)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
  },
  headerContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 'var(--spacing-md) 0',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--spacing-sm)',
    textDecoration: 'none',
    color: 'var(--text-inverse)',
    fontWeight: 600,
    fontSize: '1.25rem',
    transition: 'opacity var(--transition-fast)',
  },
  logoIcon: {
    display: 'flex',
    alignItems: 'center',
  },
  logoText: {
    letterSpacing: '-0.5px',
  },
  nav: {
    display: 'flex',
    gap: 'var(--spacing-md)',
    alignItems: 'center',
  },
  navLink: {
    color: 'rgba(255, 255, 255, 0.8)',
    textDecoration: 'none',
    padding: 'var(--spacing-xs) var(--spacing-md)',
    borderRadius: 'var(--border-radius-md)',
    fontWeight: 500,
    fontSize: '0.95rem',
    transition: 'all var(--transition-fast)',
    position: 'relative',
  },
  navLinkActive: {
    color: 'var(--text-inverse)',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  mobileMenuButton: {
    display: 'none',
    backgroundColor: 'transparent',
    border: 'none',
    color: 'var(--text-inverse)',
    cursor: 'pointer',
    padding: 'var(--spacing-xs)',
    borderRadius: 'var(--border-radius-md)',
    transition: 'background-color var(--transition-fast)',
  },
  mobileNav: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--spacing-xs)',
    paddingBottom: 'var(--spacing-md)',
    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
    marginTop: 'var(--spacing-md)',
    paddingTop: 'var(--spacing-md)',
  },
  mobileNavLink: {
    color: 'rgba(255, 255, 255, 0.8)',
    textDecoration: 'none',
    padding: 'var(--spacing-sm)',
    borderRadius: 'var(--border-radius-md)',
    fontWeight: 500,
    transition: 'all var(--transition-fast)',
  },
};

// Estilos responsive mediante media queries
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @media (max-width: 768px) {
    header nav {
      display: none !important;
    }
    header button {
      display: block !important;
    }
  }

  header a:hover {
    opacity: 1;
    background-color: rgba(255, 255, 255, 0.15);
  }

  header button:hover {
    background-color: rgba(255, 255, 255, 0.1);
  }
`;
document.head.appendChild(styleSheet);

export default Header;
