import React, { useEffect } from 'react';

/**
 * Componente Toast para notificaciones elegantes
 * Muestra mensajes de éxito, error, info o advertencia
 */
function Toast({ message, type = 'success', onClose, duration = 3000 }) {
  useEffect(() => {
    if (duration) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const getIcon = () => {
    switch (type) {
      case 'success':
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
            <path d="M8 12l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        );
      case 'error':
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
            <path d="M15 9l-6 6M9 9l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        );
      case 'info':
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
            <path d="M12 16v-4M12 8h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        );
      default:
        return null;
    }
  };

  const styles = getStyles(type);

  return (
    <div style={styles.container}>
      <div style={styles.icon}>{getIcon()}</div>
      <div style={styles.message}>{message}</div>
      <button style={styles.closeButton} onClick={onClose}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      </button>
    </div>
  );
}

function getStyles(type) {
  const baseStyles = {
    container: {
      position: 'fixed',
      top: '24px',
      right: '24px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '16px 20px',
      borderRadius: 'var(--border-radius-lg)',
      boxShadow: 'var(--shadow-xl)',
      minWidth: '320px',
      maxWidth: '500px',
      backgroundColor: 'var(--bg-primary)',
      border: '1px solid',
      zIndex: 10000,
      animation: 'slideInRight 0.3s ease-out',
    },
    icon: {
      flexShrink: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    message: {
      flex: 1,
      fontSize: '0.95rem',
      fontWeight: 500,
      lineHeight: 1.4,
    },
    closeButton: {
      flexShrink: 0,
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      padding: '4px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: '4px',
      transition: 'background-color 0.2s',
      opacity: 0.6,
    },
  };

  const typeStyles = {
    success: {
      borderColor: 'var(--color-success)',
      color: 'var(--color-success)',
    },
    error: {
      borderColor: 'var(--color-error)',
      color: 'var(--color-error)',
    },
    info: {
      borderColor: 'var(--color-highlight)',
      color: 'var(--color-highlight)',
    },
  };

  return {
    container: {
      ...baseStyles.container,
      ...typeStyles[type],
    },
    icon: {
      ...baseStyles.icon,
      color: typeStyles[type].color,
    },
    message: {
      ...baseStyles.message,
      color: 'var(--text-primary)',
    },
    closeButton: {
      ...baseStyles.closeButton,
      color: 'var(--text-muted)',
    },
  };
}

// Agregar animación CSS
if (!document.getElementById('toast-animations')) {
  const styleSheet = document.createElement('style');
  styleSheet.id = 'toast-animations';
  styleSheet.textContent = `
    @keyframes slideInRight {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    @media (max-width: 768px) {
      .toast-container {
        top: 16px !important;
        right: 16px !important;
        left: 16px !important;
        min-width: auto !important;
      }
    }
  `;
  document.head.appendChild(styleSheet);
}

export default Toast;
