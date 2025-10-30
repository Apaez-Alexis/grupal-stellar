import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getFund, contribute, requestExpense, approveExpense, closeFund } from '../api/fundoApi';

/**
 * Componente de detalle de fondo grupal
 * Permite realizar aportes, solicitar gastos, aprobar gastos y cerrar el fondo
 */
function FundDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [fund, setFund] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState(null);

  /**
   * Obtiene información del fondo desde el backend
   */
  const loadFund = React.useCallback(async () => {
    try {
      setLoading(true);
      const response = await getFund(id);
      setFund(response.data);
    } catch (err) {
      console.error('Error al cargar el fondo:', err);
      // Datos de ejemplo para demostración
      setFund(getMockFund(id));
    } finally {
      setLoading(false);
    }
  }, [id]);

  /**
   * Carga los datos del fondo al montar el componente
   */
  useEffect(() => {
    loadFund();
  }, [loadFund]);

  /**
   * Datos de ejemplo
   */
  const getMockFund = (fundId) => ({
    fundId,
    name: 'Fondo de Vacaciones 2024',
    totalBalance: 5000,
    members: ['GABC123...', 'GDEF456...', 'GHIJ789...'],
    rules: 'Los gastos deben ser aprobados por mayoría. Los aportes son voluntarios.',
    isClosed: false,
    timestamp: new Date().toISOString(),
  });

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!fund) {
    return (
      <div className="card text-center" style={{ marginTop: 'var(--spacing-xl)' }}>
        <h2>Fondo no encontrado</h2>
        <button onClick={() => navigate('/fondos')} className="btn btn-primary mt-md">
          Volver a la lista
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header del fondo */}
      <div style={styles.header}>
        <button onClick={() => navigate('/fondos')} className="btn btn-secondary">
          ← Volver
        </button>
      </div>

      {/* Información principal */}
      <div className="card" style={styles.mainCard}>
        <div style={styles.fundHeader}>
          <div>
            <h1 style={{ marginBottom: 'var(--spacing-xs)' }}>{fund.name}</h1>
            <p className="text-muted">ID: {fund.fundId}</p>
          </div>
          {fund.isClosed ? (
            <span className="badge badge-danger" style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
              Cerrado
            </span>
          ) : (
            <span className="badge badge-success" style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
              Activo
            </span>
          )}
        </div>

        {/* Balance */}
        <div style={styles.balanceSection}>
          <div className="text-muted">Balance Total</div>
          <div style={styles.balanceAmount}>
            {fund.totalBalance.toLocaleString()} XLM
          </div>
        </div>

        {/* Reglas del fondo */}
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Reglas del Fondo</h3>
          <p style={styles.rulesText}>{fund.rules}</p>
        </div>

        {/* Miembros */}
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Miembros ({fund.members.length})</h3>
          <div style={styles.membersList}>
            {fund.members.map((member, index) => (
              <div key={index} style={styles.memberItem}>
                <div style={styles.memberAvatar}>{index + 1}</div>
                <span style={styles.memberAddress}>{member}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Acciones */}
      {!fund.isClosed && (
        <div className="grid grid-2" style={{ marginTop: 'var(--spacing-lg)' }}>
          <ActionCard
            title="Realizar Aporte"
            description="Contribuir fondos al grupo"
            icon="💰"
            buttonText="Aportar"
            onClick={() => setActiveModal('contribute')}
          />
          <ActionCard
            title="Solicitar Gasto"
            description="Crear solicitud de uso de fondos"
            icon="📝"
            buttonText="Solicitar"
            onClick={() => setActiveModal('expense')}
          />
          <ActionCard
            title="Aprobar Gasto"
            description="Revisar y aprobar solicitudes"
            icon="✅"
            buttonText="Aprobar"
            onClick={() => setActiveModal('approve')}
          />
          <ActionCard
            title="Cerrar Fondo"
            description="Finalizar el fondo grupal"
            icon="🔒"
            buttonText="Cerrar"
            buttonClass="btn-danger"
            onClick={() => setActiveModal('close')}
          />
        </div>
      )}

      {/* Modales */}
      {activeModal === 'contribute' && (
        <ContributeModal
          fundId={fund.fundId}
          onClose={() => setActiveModal(null)}
          onSuccess={loadFund}
        />
      )}
      {activeModal === 'expense' && (
        <ExpenseModal
          fundId={fund.fundId}
          onClose={() => setActiveModal(null)}
          onSuccess={loadFund}
        />
      )}
      {activeModal === 'approve' && (
        <ApproveModal
          fundId={fund.fundId}
          onClose={() => setActiveModal(null)}
          onSuccess={loadFund}
        />
      )}
      {activeModal === 'close' && (
        <CloseModal
          fundId={fund.fundId}
          onClose={() => setActiveModal(null)}
          onSuccess={() => {
            loadFund();
            setActiveModal(null);
          }}
        />
      )}
    </div>
  );
}

/**
 * Componente de tarjeta de acción
 */
function ActionCard({ title, description, icon, buttonText, buttonClass = 'btn-primary', onClick }) {
  return (
    <div className="card" style={styles.actionCard}>
      <div style={styles.actionIcon}>{icon}</div>
      <h3 style={styles.actionTitle}>{title}</h3>
      <p className="text-muted" style={styles.actionDescription}>{description}</p>
      <button className={`btn ${buttonClass}`} onClick={onClick}>
        {buttonText}
      </button>
    </div>
  );
}

/**
 * Modal para realizar aportes
 */
function ContributeModal({ fundId, onClose, onSuccess }) {
  const [member, setMember] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await contribute(fundId, { member, amount: parseFloat(amount) });
      onSuccess();
      onClose();
    } catch (err) {
      const errorData = err.response?.data;
      let errorMessage = errorData?.error || 'Error al realizar el aporte';

      if (errorData?.solution) {
        errorMessage += '\n\n💡 ' + errorData.solution;
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Realizar Aporte" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-group">
          <label>Dirección del Miembro</label>
          <input
            type="text"
            value={member}
            onChange={(e) => setMember(e.target.value)}
            placeholder="GABC..."
            required
          />
        </div>

        <div className="form-group">
          <label>Cantidad (XLM)</label>
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="100.00"
            required
          />
        </div>

        <div className="btn-group">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Procesando...' : 'Confirmar Aporte'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </form>
    </Modal>
  );
}

/**
 * Modal para solicitar gastos
 */
function ExpenseModal({ fundId, onClose, onSuccess }) {
  const [requester, setRequester] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await requestExpense(fundId, { requester, amount: parseFloat(amount), description });
      onSuccess();
      onClose();
    } catch (err) {
      const errorData = err.response?.data;
      let errorMessage = errorData?.error || 'Error al solicitar gasto';

      if (errorData?.solution) {
        errorMessage += '\n\n💡 ' + errorData.solution;
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Solicitar Gasto" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-group">
          <label>Tu Dirección</label>
          <input
            type="text"
            value={requester}
            onChange={(e) => setRequester(e.target.value)}
            placeholder="GABC..."
            required
          />
        </div>

        <div className="form-group">
          <label>Cantidad (XLM)</label>
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="100.00"
            required
          />
        </div>

        <div className="form-group">
          <label>Descripción</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Motivo del gasto..."
            required
          />
        </div>

        <div className="btn-group">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Procesando...' : 'Enviar Solicitud'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </form>
    </Modal>
  );
}

/**
 * Modal para aprobar gastos
 */
function ApproveModal({ fundId, onClose, onSuccess }) {
  const [expenseId, setExpenseId] = useState('');
  const [approver, setApprover] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await approveExpense(fundId, { expenseId, approver });
      onSuccess();
      onClose();
    } catch (err) {
      const errorData = err.response?.data;
      let errorMessage = errorData?.error || 'Error al aprobar gasto';

      if (errorData?.solution) {
        errorMessage += '\n\n💡 ' + errorData.solution;
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Aprobar Gasto" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-group">
          <label>ID de Solicitud</label>
          <input
            type="text"
            value={expenseId}
            onChange={(e) => setExpenseId(e.target.value)}
            placeholder="123"
            required
          />
        </div>

        <div className="form-group">
          <label>Tu Dirección</label>
          <input
            type="text"
            value={approver}
            onChange={(e) => setApprover(e.target.value)}
            placeholder="GABC..."
            required
          />
        </div>

        <div className="btn-group">
          <button type="submit" className="btn btn-success" disabled={loading}>
            {loading ? 'Procesando...' : 'Aprobar Gasto'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </form>
    </Modal>
  );
}

/**
 * Modal para cerrar fondo
 */
function CloseModal({ fundId, onClose, onSuccess }) {
  const [closer, setCloser] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await closeFund(fundId, { closer });
      onSuccess();
    } catch (err) {
      const errorData = err.response?.data;
      let errorMessage = errorData?.error || 'Error al cerrar fondo';

      if (errorData?.solution) {
        errorMessage += '\n\n💡 ' + errorData.solution;
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Cerrar Fondo" onClose={onClose}>
      <div className="alert alert-warning" style={{ marginBottom: 'var(--spacing-md)' }}>
        ⚠️ Esta acción es irreversible. El fondo será cerrado permanentemente.
      </div>

      <form onSubmit={handleSubmit}>
        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-group">
          <label>Tu Dirección</label>
          <input
            type="text"
            value={closer}
            onChange={(e) => setCloser(e.target.value)}
            placeholder="GABC..."
            required
          />
        </div>

        <div className="btn-group">
          <button type="submit" className="btn btn-danger" disabled={loading}>
            {loading ? 'Procesando...' : 'Confirmar Cierre'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </form>
    </Modal>
  );
}

/**
 * Componente Modal genérico
 */
function Modal({ title, children, onClose }) {
  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <h2 style={{ margin: 0 }}>{title}</h2>
          <button style={styles.modalClose} onClick={onClose}>×</button>
        </div>
        <div style={styles.modalBody}>
          {children}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    paddingTop: 'var(--spacing-lg)',
    maxWidth: '1000px',
    margin: '0 auto',
  },
  header: {
    marginBottom: 'var(--spacing-lg)',
  },
  mainCard: {
    padding: 'var(--spacing-xl)',
  },
  fundHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 'var(--spacing-lg)',
    paddingBottom: 'var(--spacing-lg)',
    borderBottom: '2px solid var(--bg-tertiary)',
  },
  balanceSection: {
    textAlign: 'center',
    padding: 'var(--spacing-xl)',
    backgroundColor: 'var(--bg-secondary)',
    borderRadius: 'var(--border-radius-lg)',
    marginBottom: 'var(--spacing-lg)',
  },
  balanceAmount: {
    fontSize: '3rem',
    fontWeight: 700,
    color: 'var(--color-success)',
    marginTop: 'var(--spacing-sm)',
  },
  section: {
    marginBottom: 'var(--spacing-lg)',
  },
  sectionTitle: {
    fontSize: '1.25rem',
    marginBottom: 'var(--spacing-md)',
  },
  rulesText: {
    lineHeight: 1.8,
    color: 'var(--text-secondary)',
  },
  membersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--spacing-sm)',
  },
  memberItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--spacing-md)',
    padding: 'var(--spacing-sm)',
    backgroundColor: 'var(--bg-secondary)',
    borderRadius: 'var(--border-radius-md)',
  },
  memberAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: 'var(--color-highlight)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 600,
  },
  memberAddress: {
    fontFamily: 'monospace',
    fontSize: '0.95rem',
  },
  actionCard: {
    textAlign: 'center',
    padding: 'var(--spacing-xl)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  actionIcon: {
    fontSize: '3rem',
    marginBottom: 'var(--spacing-md)',
  },
  actionTitle: {
    fontSize: '1.25rem',
    marginBottom: 'var(--spacing-sm)',
  },
  actionDescription: {
    marginBottom: 'var(--spacing-lg)',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000,
    padding: 'var(--spacing-md)',
  },
  modalContent: {
    backgroundColor: 'var(--bg-primary)',
    borderRadius: 'var(--border-radius-lg)',
    maxWidth: '500px',
    width: '100%',
    maxHeight: '90vh',
    overflow: 'auto',
    boxShadow: 'var(--shadow-xl)',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 'var(--spacing-lg)',
    borderBottom: '2px solid var(--bg-tertiary)',
  },
  modalClose: {
    background: 'none',
    border: 'none',
    fontSize: '2rem',
    cursor: 'pointer',
    color: 'var(--text-muted)',
    padding: 0,
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 'var(--border-radius-md)',
    transition: 'all var(--transition-fast)',
  },
  modalBody: {
    padding: 'var(--spacing-lg)',
  },
};

export default FundDetail;
