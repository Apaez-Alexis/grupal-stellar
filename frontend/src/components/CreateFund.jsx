import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createFund } from '../api/fundoApi';

/**
 * Componente para crear un nuevo fondo grupal
 * Incluye formulario con validación y manejo de estados
 */
function CreateFund() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    members: '',
    rules: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  /**
   * Maneja cambios en los inputs del formulario
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Limpiar errores al editar
    if (error) setError(null);
  };

  /**
   * Valida el formulario antes de enviar
   */
  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('El nombre del fondo es requerido');
      return false;
    }

    if (!formData.members.trim()) {
      setError('Debe agregar al menos un miembro');
      return false;
    }

    const membersArray = formData.members.split(',').map(m => m.trim()).filter(m => m);
    if (membersArray.length === 0) {
      setError('Debe agregar al menos un miembro válido');
      return false;
    }

    return true;
  };

  /**
   * Maneja el envío del formulario
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Convertir string de miembros a array
      const membersArray = formData.members
        .split(',')
        .map(m => m.trim())
        .filter(m => m);

      // Eliminar duplicados usando Set
      const uniqueMembers = [...new Set(membersArray)];

      // Advertir al usuario si había duplicados
      if (uniqueMembers.length !== membersArray.length) {
        console.warn('Se detectaron y eliminaron miembros duplicados');
      }

      const fundData = {
        name: formData.name.trim(),
        members: uniqueMembers,
        rules: formData.rules.trim() || 'Sin reglas específicas',
      };

      await createFund(fundData);

      setSuccess(true);

      // Redirigir después de 2 segundos
      setTimeout(() => {
        navigate('/fondos');
      }, 2000);

    } catch (err) {
      const errorData = err.response?.data;

      // Construir mensaje de error detallado
      let errorMessage = 'Error al crear el fondo';

      if (errorData?.error) {
        errorMessage = errorData.error;
      }

      if (errorData?.solution) {
        errorMessage += '\n\n💡 Solución: ' + errorData.solution;
      } else if (errorData?.message) {
        errorMessage += ': ' + errorData.message;
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div className="card" style={styles.card}>
        <div className="card-header">
          <h2 className="card-title">Crear Nuevo Fondo Grupal</h2>
          <p className="text-muted" style={{ margin: 0 }}>
            Complete la información para crear un nuevo fondo grupal en la blockchain
          </p>
        </div>

        <div className="card-body">
          {/* Mensajes de error y éxito */}
          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          {success && (
            <div className="alert alert-success">
              ¡Fondo creado exitosamente! Redirigiendo...
            </div>
          )}

          {/* Formulario */}
          <form onSubmit={handleSubmit}>
            {/* Nombre del fondo */}
            <div className="form-group">
              <label htmlFor="name">
                Nombre del Fondo *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Ej: Fondo de Vacaciones 2024"
                disabled={loading || success}
                required
              />
              <small className="text-muted">
                Nombre descriptivo para identificar el fondo
              </small>
            </div>

            {/* Miembros */}
            <div className="form-group">
              <label htmlFor="members">
                Miembros del Fondo *
              </label>
              <textarea
                id="members"
                name="members"
                value={formData.members}
                onChange={handleChange}
                placeholder="Ingrese direcciones Stellar separadas por comas&#10;Ej: GABC123..., GDEF456..."
                disabled={loading || success}
                required
              />
              <small className="text-muted">
                Direcciones públicas de Stellar separadas por comas
              </small>
            </div>

            {/* Reglas */}
            <div className="form-group">
              <label htmlFor="rules">
                Reglas del Fondo
              </label>
              <textarea
                id="rules"
                name="rules"
                value={formData.rules}
                onChange={handleChange}
                placeholder="Describa las reglas y condiciones del fondo..."
                disabled={loading || success}
                style={{ minHeight: '120px' }}
              />
              <small className="text-muted">
                Opcional: Reglas de uso, condiciones de retiro, etc.
              </small>
            </div>

            {/* Botones */}
            <div className="btn-group" style={{ marginTop: 'var(--spacing-lg)' }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading || success}
              >
                {loading ? (
                  <>
                    <span className="spinner" style={{ width: '16px', height: '16px', marginRight: '8px' }}></span>
                    Creando Fondo...
                  </>
                ) : success ? (
                  'Fondo Creado ✓'
                ) : (
                  'Crear Fondo'
                )}
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate('/fondos')}
                disabled={loading || success}
              >
                Cancelar
              </button>
            </div>
          </form>

          {/* Información adicional */}
          <div style={styles.infoBox}>
            <h4 style={{ fontSize: '1rem', marginBottom: 'var(--spacing-sm)' }}>
              ℹ️ Información importante
            </h4>
            <ul style={styles.infoList}>
              <li>La creación del fondo se registrará en la blockchain de Stellar</li>
              <li>Todos los miembros podrán realizar aportes al fondo</li>
              <li>Las solicitudes de gasto requerirán aprobación de los miembros</li>
              <li>Asegúrese de ingresar direcciones Stellar válidas</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    paddingTop: 'var(--spacing-lg)',
  },
  card: {
    maxWidth: '100%',
  },
  infoBox: {
    marginTop: 'var(--spacing-lg)',
    padding: 'var(--spacing-md)',
    backgroundColor: 'var(--bg-secondary)',
    borderRadius: 'var(--border-radius-md)',
    borderLeft: '4px solid var(--color-highlight)',
  },
  infoList: {
    margin: 0,
    paddingLeft: 'var(--spacing-lg)',
    color: 'var(--text-secondary)',
  },
};

export default CreateFund;
