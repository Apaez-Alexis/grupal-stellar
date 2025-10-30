import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import CreateFund from './components/CreateFund';
import FundList from './components/FundList';
import FundDetail from './components/FundDetail';
import Login from './components/Login';
import Register from './components/Register';
import UserProfile from './components/UserProfile';

/**
 * Componente principal de la aplicación
 * Configura el enrutamiento y la estructura general de la app
 */
function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="page-wrapper">
        <Header />
        <main className="main-content">
          <div className="container">
            <Routes>
              {/* Ruta principal - redirige a login */}
              <Route path="/" element={<Navigate to="/login" replace />} />

              {/* Rutas de autenticación */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Perfil de usuario */}
              <Route path="/perfil" element={<UserProfile />} />

              {/* Lista de fondos */}
              <Route path="/fondos" element={<FundList />} />

              {/* Crear nuevo fondo */}
              <Route path="/fondos/nuevo" element={<CreateFund />} />

              {/* Detalle de un fondo específico */}
              <Route path="/fondos/:id" element={<FundDetail />} />

              {/* Ruta 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

/**
 * Componente para página no encontrada
 */
function NotFound() {
  return (
    <div className="text-center py-lg">
      <h1>404</h1>
      <p className="text-muted">Página no encontrada</p>
      <a href="/fondos" className="btn btn-primary mt-md">
        Volver al inicio
      </a>
    </div>
  );
}

/**
 * Componente de footer
 */
function Footer() {
  return (
    <footer style={{
      backgroundColor: 'var(--color-primary)',
      color: 'var(--text-inverse)',
      padding: 'var(--spacing-lg) 0',
      marginTop: 'var(--spacing-xl)',
      textAlign: 'center'
    }}>
      <div className="container">
        <p style={{ margin: 0, fontSize: '0.95rem' }}>
          Stellar Pool - Powered by Stellar Soroban
        </p>
        <p style={{ margin: '0.5rem 0 0', fontSize: '0.875rem', opacity: 0.8 }}>
          © 2024 Todos los derechos reservados
        </p>
      </div>
    </footer>
  );
}

export default App;
