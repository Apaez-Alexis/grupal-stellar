require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fundosRoutes = require('./routes/fundos');
const authRoutes = require('./routes/auth');
const { initDatabase } = require('./utils/initDatabase');

/**
 * Aplicación principal del servidor Express
 * Maneja todas las rutas y middlewares del backend
 */
const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Rutas
app.use('/auth', authRoutes);
app.use('/fundos', fundosRoutes);

// Ruta de health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'stellar-pool-backend'
  });
});

// Manejador de errores
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// Manejador de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Inicializar base de datos y luego iniciar el servidor
async function startServer() {
  console.log('Iniciando servidor...\n');

  // Inicializar base de datos
  const dbInitialized = await initDatabase();

  if (!dbInitialized) {
    console.error('⚠️  Advertencia: No se pudo inicializar la base de datos completamente');
    console.log('El servidor continuará funcionando con funcionalidad limitada\n');
  }

  // Iniciar servidor
  app.listen(PORT, () => {
    console.log(`✓ Server running on port ${PORT}`);
    console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`✓ API disponible en: http://localhost:${PORT}`);
    console.log(`\nServidor listo para recibir peticiones.\n`);
  });
}

startServer().catch(error => {
  console.error('Error fatal al iniciar el servidor:', error);
  process.exit(1);
});

module.exports = app;
