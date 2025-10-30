const knex = require('knex');
const knexConfig = require('../../knexfile');

/**
 * Configuración e inicialización de la conexión a PostgreSQL usando Knex
 * Selecciona la configuración según el entorno (development, staging, production)
 */

const environment = process.env.NODE_ENV || 'development';
const config = knexConfig[environment];

// Crear instancia de Knex con la configuración del entorno
const db = knex(config);

/**
 * Verifica la conexión a la base de datos
 * @returns {Promise<boolean>} - true si la conexión es exitosa
 */
async function testConnection() {
  try {
    await db.raw('SELECT 1');
    console.log(`Database connection successful (${environment})`);
    return true;
  } catch (error) {
    console.error('Database connection failed:', error.message);
    return false;
  }
}

/**
 * Cierra la conexión a la base de datos
 */
async function closeConnection() {
  try {
    await db.destroy();
    console.log('Database connection closed');
  } catch (error) {
    console.error('Error closing database connection:', error.message);
  }
}

// Verificar conexión al iniciar
testConnection();

module.exports = {
  db,
  testConnection,
  closeConnection,
};
