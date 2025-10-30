const mysql = require('mysql2/promise');
const knex = require('knex');
const knexConfig = require('../../knexfile');

/**
 * Inicializa la base de datos automáticamente
 * Crea la base de datos si no existe y ejecuta las migraciones
 */

const DB_NAME = process.env.DB_NAME || 'fondo_grupal_stellar';

/**
 * Crea la base de datos si no existe
 */
async function createDatabaseIfNotExists() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
  });

  try {
    console.log('Verificando existencia de la base de datos...');

    // Crear la base de datos si no existe
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);

    console.log(`✓ Base de datos '${DB_NAME}' verificada/creada exitosamente`);
  } catch (error) {
    console.error('Error al crear la base de datos:', error.message);
    throw error;
  } finally {
    await connection.end();
  }
}

/**
 * Ejecuta las migraciones de Knex
 */
async function runMigrations() {
  const environment = process.env.NODE_ENV || 'development';
  const config = knexConfig[environment];
  const db = knex(config);

  try {
    console.log('Ejecutando migraciones...');

    const [batchNo, log] = await db.migrate.latest();

    if (log.length === 0) {
      console.log('✓ Base de datos actualizada, no hay nuevas migraciones');
    } else {
      console.log(`✓ Migraciones ejecutadas (Batch ${batchNo}):`);
      log.forEach(migration => {
        console.log(`  - ${migration}`);
      });
    }
  } catch (error) {
    console.error('Error al ejecutar migraciones:', error.message);
    throw error;
  } finally {
    await db.destroy();
  }
}

/**
 * Inicializa todo el sistema de base de datos
 */
async function initDatabase() {
  try {
    await createDatabaseIfNotExists();
    await runMigrations();
    console.log('✓ Sistema de base de datos inicializado correctamente\n');
    return true;
  } catch (error) {
    console.error('✗ Error al inicializar la base de datos:', error.message);
    return false;
  }
}

module.exports = {
  initDatabase,
  createDatabaseIfNotExists,
  runMigrations,
};
