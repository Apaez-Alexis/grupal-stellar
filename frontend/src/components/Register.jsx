import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register, saveUserToStorage } from '../api/authApi';
import Toast from './Toast';

/**
 * Componente de Registro
 * Permite crear nuevas cuentas de usuario
 * ADVERTENCIA: Las contraseñas NO están encriptadas
 */
function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
    full_name: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Limpiar error cuando el usuario empieza a escribir
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validaciones en el frontend
    if (!formData.email || !formData.username || !formData.password) {
      setError('Por favor completa todos los campos obligatorios');
      return;
    }

    if (formData.password.length < 4) {
      setError('La contraseña debe tener al menos 4 caracteres');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setLoading(true);

    try {
      // Llamar al API de registro
      const response = await register({
        email: formData.email,
        username: formData.username,
        password: formData.password,
        full_name: formData.full_name || null
      });

      if (response.success) {
        // Guardar usuario en localStorage
        saveUserToStorage(response.user);

        // Mostrar notificación de éxito
        setShowSuccessToast(true);

        // Redirigir después de 2 segundos
        setTimeout(() => {
          navigate('/fondos');
        }, 2000);
      } else {
        setError(response.error || 'Error al registrar usuario');
      }
    } catch (err) {
      console.error('Error en registro:', err);
      if (err.response && err.response.data) {
        setError(err.response.data.error || 'Error al registrar usuario');
      } else {
        setError('Error de conexión. Verifica que el servidor esté corriendo.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {showSuccessToast && (
        <Toast
          message="¡Cuenta creada exitosamente! Bienvenido a Stellar Pool"
          type="success"
          onClose={() => setShowSuccessToast(false)}
          duration={2000}
        />
      )}

      <div className="auth-container">
        <div className="auth-card">
          <h2 className="auth-title">Crear Cuenta</h2>
          <p className="auth-subtitle">Regístrate en Stellar Pool</p>

          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="tu@email.com"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="username">Usuario *</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="nombreusuario"
              required
              disabled={loading}
              minLength={3}
            />
          </div>

          <div className="form-group">
            <label htmlFor="full_name">Nombre Completo</label>
            <input
              type="text"
              id="full_name"
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              placeholder="Juan Pérez (opcional)"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña *</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Mínimo 4 caracteres"
              required
              disabled={loading}
              minLength={4}
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirmar Contraseña *</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Repite tu contraseña"
              required
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            {loading ? 'Registrando...' : 'Crear Cuenta'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="auth-link">
              Inicia Sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
    </>
  );
}

export default Register;
