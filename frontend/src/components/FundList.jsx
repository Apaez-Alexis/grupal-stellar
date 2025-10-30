import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllFunds } from '../api/fundoApi';

/**
 * Componente que muestra la lista de fondos grupales
 * Incluye búsqueda y filtrado de fondos
 */
function FundList() {
  const [funds, setFunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  /**
   * Obtiene la lista de fondos desde el backend
   */
  const loadFunds = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAllFunds();

      if (response.success && response.data) {
        setFunds(response.data);
      } else {
        setFunds([]);
      }
    } catch (err) {
      setError('Error al cargar los fondos');
      console.error(err);
      setFunds([]);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Carga la lista de fondos al montar el componente
   */
  useEffect(() => {
    loadFunds();
  }, [loadFunds]);

  /**
   * Filtra fondos según el término de búsqueda
   */
  const filteredFunds = funds.filter(fund =>
    fund.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header de la lista */}
      <div style={styles.header}>
        <div>
          <h1 style={{ marginBottom: 'var(--spacing-xs)' }}>Mis Fondos Grupales</h1>
          <p className="text-muted">Gestiona tus fondos colaborativos en Stellar</p>
        </div>
        <Link to="/fondos/nuevo" className="btn btn-primary">
          + Crear Nuevo Fondo
        </Link>
      </div>

      {/* Barra de búsqueda */}
      <div className="card" style={styles.searchCard}>
        <input
          type="text"
          placeholder="Buscar fondos por nombre..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      {/* Mensaje de error */}
      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {/* Lista de fondos */}
      {filteredFunds.length === 0 ? (
        <div className="card text-center" style={styles.emptyState}>
          <div style={styles.emptyIcon}>💼</div>
          <h3>No hay fondos disponibles</h3>
          <p className="text-muted">
            {searchTerm
              ? 'No se encontraron fondos con ese nombre'
              : 'Comienza creando tu primer fondo grupal'}
          </p>
          {!searchTerm && (
            <Link to="/fondos/nuevo" className="btn btn-primary" style={{ marginTop: 'var(--spacing-md)' }}>
              Crear Primer Fondo
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-2">
          {filteredFunds.map(fund => (
            <FundCard key={fund.fundId} fund={fund} />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Componente que muestra una tarjeta individual de fondo
 */
function FundCard({ fund }) {
  return (
    <Link to={`/fondos/${fund.fundId}`} style={{ textDecoration: 'none' }}>
      <div className="card" style={styles.fundCard}>
        {/* Header de la tarjeta */}
        <div style={styles.cardHeader}>
          <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{fund.name}</h3>
          {fund.isClosed ? (
            <span className="badge badge-danger">Cerrado</span>
          ) : (
            <span className="badge badge-success">Activo</span>
          )}
        </div>

        {/* Información del fondo */}
        <div style={styles.cardBody}>
          <div style={styles.infoRow}>
            <span className="text-muted">Balance Total:</span>
            <strong style={styles.balance}>
              {fund.totalBalance.toLocaleString()} XLM
            </strong>
          </div>

          <div style={styles.infoRow}>
            <span className="text-muted">Miembros:</span>
            <span style={styles.members}>
              {fund.members.length} {fund.members.length === 1 ? 'miembro' : 'miembros'}
            </span>
          </div>
        </div>

        {/* Footer de la tarjeta */}
        <div style={styles.cardFooter}>
          <span style={styles.viewDetails}>
            Ver Detalles →
          </span>
        </div>
      </div>
    </Link>
  );
}

const styles = {
  container: {
    paddingTop: 'var(--spacing-lg)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 'var(--spacing-lg)',
    flexWrap: 'wrap',
    gap: 'var(--spacing-md)',
  },
  searchCard: {
    marginBottom: 'var(--spacing-lg)',
    padding: 'var(--spacing-md)',
  },
  searchInput: {
    border: 'none',
    fontSize: '1rem',
    width: '100%',
  },
  emptyState: {
    padding: 'var(--spacing-xl)',
  },
  emptyIcon: {
    fontSize: '4rem',
    marginBottom: 'var(--spacing-md)',
  },
  fundCard: {
    cursor: 'pointer',
    transition: 'all var(--transition-normal)',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 'var(--spacing-md)',
    gap: 'var(--spacing-sm)',
  },
  cardBody: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--spacing-sm)',
  },
  infoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 'var(--spacing-xs) 0',
  },
  balance: {
    color: 'var(--color-success)',
    fontSize: '1.1rem',
  },
  members: {
    color: 'var(--color-highlight)',
    fontWeight: 500,
  },
  cardFooter: {
    marginTop: 'var(--spacing-md)',
    paddingTop: 'var(--spacing-md)',
    borderTop: '1px solid var(--bg-tertiary)',
  },
  viewDetails: {
    color: 'var(--color-highlight)',
    fontWeight: 500,
    fontSize: '0.95rem',
  },
};

export default FundList;
