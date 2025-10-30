import React, { useState, useEffect } from 'react';
import { getUserFromStorage } from '../api/authApi';
import { getUserStellarAddress, formatStellarAddress, generateStellarAddress } from '../utils/stellarUtils';
import Toast from './Toast';

/**
 * Componente de Perfil de Usuario
 * Muestra información del usuario y su dirección Stellar
 */
function UserProfile() {
  const [user, setUser] = useState(null);
  const [stellarAddress, setStellarAddress] = useState('');
  const [showCopyToast, setShowCopyToast] = useState(false);

  useEffect(() => {
    const currentUser = getUserFromStorage();
    if (currentUser) {
      setUser(currentUser);
      const address = getUserStellarAddress(currentUser);
      setStellarAddress(address);
    }
  }, []);

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(stellarAddress);
    setShowCopyToast(true);
  };

  const handleGenerateNewAddress = () => {
    const newAddress = generateStellarAddress();
    const storageKey = `stellar_address_${user.id}`;
    localStorage.setItem(storageKey, newAddress);
    setStellarAddress(newAddress);
  };

  if (!user) {
    return null;
  }

  return (
    <>
      {showCopyToast && (
        <Toast
          message="Dirección copiada al portapapeles"
          type="success"
          onClose={() => setShowCopyToast(false)}
          duration={2000}
        />
      )}

      <div className="container" style={{ marginTop: 'var(--spacing-lg)' }}>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Mi Perfil</h2>
          </div>

          <div className="card-body">
            {/* Información del usuario */}
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Información Personal</h3>
              <div style={styles.infoGrid}>
                <div style={styles.infoItem}>
                  <span style={styles.label}>Nombre de Usuario:</span>
                  <span style={styles.value}>{user.username}</span>
                </div>
                <div style={styles.infoItem}>
                  <span style={styles.label}>Email:</span>
                  <span style={styles.value}>{user.email}</span>
                </div>
                {user.full_name && (
                  <div style={styles.infoItem}>
                    <span style={styles.label}>Nombre Completo:</span>
                    <span style={styles.value}>{user.full_name}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Dirección Stellar */}
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Dirección Stellar</h3>
              <p style={styles.description}>
                Esta es tu dirección única en la red Stellar. Úsala para recibir fondos y participar en pools.
              </p>

              <div style={styles.addressContainer}>
                <div style={styles.addressBox}>
                  <span style={styles.addressLabel}>Tu dirección:</span>
                  <div style={styles.addressValue}>
                    <code style={styles.addressCode}>{stellarAddress}</code>
                    <button
                      style={styles.copyButton}
                      onClick={handleCopyAddress}
                      title="Copiar dirección"
                    >
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                        <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                      </svg>
                    </button>
                  </div>
                </div>

                <div style={styles.addressShort}>
                  <span style={styles.addressShortLabel}>Formato corto:</span>
                  <span style={styles.addressShortValue}>
                    {formatStellarAddress(stellarAddress)}
                  </span>
                </div>
              </div>

              <div style={styles.buttonGroup}>
                <button
                  className="btn btn-outline"
                  onClick={handleGenerateNewAddress}
                  style={{ fontSize: '0.9rem' }}
                >
                  Generar Nueva Dirección
                </button>
              </div>

              <div style={styles.infoBox}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" style={styles.infoIcon}>
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <div style={styles.infoText}>
                  <strong>Nota:</strong> Esta es una dirección simulada para desarrollo.
                  En producción, conectarías tu wallet real de Stellar (Freighter, Albedo, etc.).
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

const styles = {
  section: {
    marginBottom: 'var(--spacing-xl)',
  },
  sectionTitle: {
    fontSize: '1.25rem',
    fontWeight: 600,
    marginBottom: 'var(--spacing-md)',
    color: 'var(--text-primary)',
  },
  description: {
    color: 'var(--text-secondary)',
    marginBottom: 'var(--spacing-md)',
    lineHeight: 1.6,
  },
  infoGrid: {
    display: 'grid',
    gap: 'var(--spacing-md)',
  },
  infoItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--spacing-xs)',
    padding: 'var(--spacing-md)',
    backgroundColor: 'var(--bg-secondary)',
    borderRadius: 'var(--border-radius-md)',
  },
  label: {
    fontSize: '0.875rem',
    color: 'var(--text-muted)',
    fontWeight: 500,
  },
  value: {
    fontSize: '1rem',
    color: 'var(--text-primary)',
    fontWeight: 600,
  },
  addressContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--spacing-md)',
  },
  addressBox: {
    padding: 'var(--spacing-md)',
    backgroundColor: 'var(--bg-secondary)',
    borderRadius: 'var(--border-radius-md)',
    border: '2px solid var(--color-highlight)',
  },
  addressLabel: {
    fontSize: '0.875rem',
    color: 'var(--text-muted)',
    fontWeight: 500,
    display: 'block',
    marginBottom: 'var(--spacing-xs)',
  },
  addressValue: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--spacing-sm)',
  },
  addressCode: {
    flex: 1,
    fontFamily: 'Monaco, Consolas, monospace',
    fontSize: '0.9rem',
    color: 'var(--text-primary)',
    backgroundColor: 'var(--bg-primary)',
    padding: 'var(--spacing-sm)',
    borderRadius: 'var(--border-radius-sm)',
    wordBreak: 'break-all',
  },
  copyButton: {
    flexShrink: 0,
    backgroundColor: 'var(--color-highlight)',
    color: 'white',
    border: 'none',
    borderRadius: 'var(--border-radius-md)',
    padding: 'var(--spacing-xs)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all var(--transition-fast)',
  },
  addressShort: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--spacing-sm)',
    padding: 'var(--spacing-sm)',
  },
  addressShortLabel: {
    fontSize: '0.875rem',
    color: 'var(--text-muted)',
  },
  addressShortValue: {
    fontFamily: 'Monaco, Consolas, monospace',
    fontSize: '0.9rem',
    color: 'var(--text-primary)',
    fontWeight: 600,
  },
  buttonGroup: {
    marginTop: 'var(--spacing-md)',
  },
  infoBox: {
    display: 'flex',
    gap: 'var(--spacing-sm)',
    padding: 'var(--spacing-md)',
    backgroundColor: '#e0ebff',
    borderRadius: 'var(--border-radius-md)',
    marginTop: 'var(--spacing-md)',
    border: '1px solid var(--color-highlight)',
  },
  infoIcon: {
    flexShrink: 0,
    color: 'var(--color-highlight)',
    marginTop: '2px',
  },
  infoText: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.5,
  },
};

export default UserProfile;
