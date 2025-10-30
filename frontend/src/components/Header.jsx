import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getUserFromStorage, removeUserFromStorage, isAuthenticated } from '../api/authApi';

/**
 * Componente Header - Navegación principal de la aplicación
 * Diseño innovador y profesional con navegación responsive
 */
function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const userMenuRef = useRef(null);

  const isActive = (path) => {
    return location.pathname === path;
  };

  // Cargar usuario al montar el componente
  useEffect(() => {
    if (isAuthenticated()) {
      const user = getUserFromStorage();
      setCurrentUser(user);
    }
  }, [location]);

  // Cerrar menú de usuario al hacer clic fuera
  useEffect(() => {
    function handleClickOutside(event) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    }

    if (userMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [userMenuOpen]);

  const handleLogout = () => {
    removeUserFromStorage();
    setCurrentUser(null);
    setUserMenuOpen(false);
    navigate('/login');
  };

  // No mostrar header en páginas de auth
  if (location.pathname === '/login' || location.pathname === '/register') {
    return null;
  }

  return (
    <header style={styles.header}>
      <div className="container">
        <div style={styles.headerContent}>
          {/* Logo y título */}
          <Link to="/" style={styles.logo}>
            <img
              src="/logo.jpg"
              alt="Stellar Pool Logo"
              style={styles.logoImage}
            />
            <span style={styles.logoText}>Stellar Pool</span>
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

            {/* Menú de usuario */}
            {currentUser && (
              <div style={styles.userMenuContainer} ref={userMenuRef}>
                <button
                  style={styles.userButton}
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                >
                  <div style={styles.userAvatar}>
                    {currentUser.username?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span style={styles.userName}>{currentUser.username}</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>

                {userMenuOpen && (
                  <div style={styles.userDropdown}>
                    <div style={styles.userInfo}>
                      <div style={styles.userInfoText}>
                        <strong>{currentUser.full_name || currentUser.username}</strong>
                        <span style={styles.userEmail}>{currentUser.email}</span>
                      </div>
                    </div>
                    <div style={styles.userMenuDivider}></div>
                    <Link
                      to="/perfil"
                      style={styles.menuButton}
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" style={{marginRight: '8px'}}>
                        <path d="M8 8a3 3 0 100-6 3 3 0 000 6zM12 14a4 4 0 00-8 0h8z"/>
                      </svg>
                      Mi Perfil
                    </Link>
                    <div style={styles.userMenuDivider}></div>
                    <button style={styles.logoutButton} onClick={handleLogout}>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" style={{marginRight: '8px'}}>
                        <path d="M6 14H3a1 1 0 01-1-1V3a1 1 0 011-1h3M11 11l3-3-3-3M14 8H6"/>
                      </svg>
                      Cerrar Sesión
                    </button>
                  </div>
                )}
              </div>
            )}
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
            {currentUser && (
              <>
                <div style={styles.mobileUserInfo}>
                  <div style={styles.userAvatar}>
                    {currentUser.username?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div>
                    <div style={styles.mobileUserName}>{currentUser.username}</div>
                    <div style={styles.mobileUserEmail}>{currentUser.email}</div>
                  </div>
                </div>
                <Link
                  to="/perfil"
                  style={styles.mobileNavLink}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Mi Perfil
                </Link>
                <button
                  style={styles.mobileLogoutButton}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" style={{marginRight: '8px'}}>
                    <path d="M6 14H3a1 1 0 01-1-1V3a1 1 0 011-1h3M11 11l3-3-3-3M14 8H6"/>
                  </svg>
                  Cerrar Sesión
                </button>
              </>
            )}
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
  logoImage: {
    height: '40px',
    width: 'auto',
    borderRadius: 'var(--border-radius-md)',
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
  userMenuContainer: {
    position: 'relative',
    marginLeft: 'var(--spacing-md)',
  },
  userButton: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--spacing-xs)',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    border: 'none',
    color: 'var(--text-inverse)',
    padding: '6px 12px',
    borderRadius: 'var(--border-radius-md)',
    cursor: 'pointer',
    transition: 'all var(--transition-fast)',
    fontWeight: 500,
    fontSize: '0.95rem',
  },
  userAvatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: 'var(--color-highlight)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 600,
    fontSize: '0.9rem',
    color: 'var(--text-inverse)',
  },
  userName: {
    maxWidth: '120px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  userDropdown: {
    position: 'absolute',
    top: 'calc(100% + 8px)',
    right: 0,
    backgroundColor: 'var(--bg-primary)',
    borderRadius: 'var(--border-radius-lg)',
    boxShadow: 'var(--shadow-lg)',
    minWidth: '240px',
    border: '1px solid var(--bg-tertiary)',
    zIndex: 1000,
  },
  userInfo: {
    padding: 'var(--spacing-md)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--spacing-sm)',
  },
  userInfoText: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  userEmail: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
  },
  userMenuDivider: {
    height: '1px',
    backgroundColor: 'var(--bg-tertiary)',
    margin: '0 var(--spacing-sm)',
  },
  menuButton: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    padding: 'var(--spacing-md)',
    backgroundColor: 'transparent',
    border: 'none',
    color: 'var(--text-primary)',
    cursor: 'pointer',
    fontWeight: 500,
    fontSize: '0.95rem',
    transition: 'background-color var(--transition-fast)',
    textDecoration: 'none',
  },
  logoutButton: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    padding: 'var(--spacing-md)',
    backgroundColor: 'transparent',
    border: 'none',
    color: 'var(--color-error)',
    cursor: 'pointer',
    fontWeight: 500,
    fontSize: '0.95rem',
    transition: 'background-color var(--transition-fast)',
    borderRadius: '0 0 var(--border-radius-lg) var(--border-radius-lg)',
  },
  mobileUserInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--spacing-sm)',
    padding: 'var(--spacing-md)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 'var(--border-radius-md)',
    marginTop: 'var(--spacing-sm)',
  },
  mobileUserName: {
    color: 'var(--text-inverse)',
    fontWeight: 600,
    fontSize: '0.95rem',
  },
  mobileUserEmail: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: '0.85rem',
  },
  mobileLogoutButton: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 'var(--spacing-sm)',
    backgroundColor: 'rgba(255, 92, 92, 0.2)',
    border: '1px solid rgba(255, 92, 92, 0.3)',
    color: '#ffcccc',
    cursor: 'pointer',
    fontWeight: 500,
    fontSize: '0.95rem',
    transition: 'all var(--transition-fast)',
    borderRadius: 'var(--border-radius-md)',
    marginTop: 'var(--spacing-sm)',
  },
};

// Estilos responsive mediante media queries
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @media (max-width: 768px) {
    header nav {
      display: none !important;
    }
    header button:not([style*="mobileLogoutButton"]) {
      display: block !important;
    }
  }

  header a:hover {
    opacity: 1;
    background-color: rgba(255, 255, 255, 0.15);
  }

  header button:hover {
    background-color: rgba(255, 255, 255, 0.15);
  }

  button[style*="userButton"]:hover {
    background-color: rgba(255, 255, 255, 0.15);
  }

  button[style*="logoutButton"]:hover {
    background-color: rgba(255, 92, 92, 0.1);
  }

  button[style*="mobileLogoutButton"]:hover {
    background-color: rgba(255, 92, 92, 0.3);
  }
`;
document.head.appendChild(styleSheet);

export default Header;
