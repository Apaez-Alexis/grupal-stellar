const StellarSdk = require('stellar-sdk');

/**
 * Configuración de Stellar SDK
 * Maneja la conexión a la red de Stellar (testnet/mainnet)
 */

// Determinar la red según el entorno
const network = process.env.STELLAR_NETWORK === 'mainnet'
  ? StellarSdk.Networks.PUBLIC
  : StellarSdk.Networks.TESTNET;

// URL del servidor Horizon
const horizonUrl = process.env.STELLAR_HORIZON_URL || 'https://horizon-testnet.stellar.org';

// Inicializar servidor Horizon
const server = new StellarSdk.Horizon.Server(horizonUrl);

// ID del contrato Soroban
const contractId = process.env.CONTRACT_ID;

// Keypair de la cuenta fuente (para transacciones)
let sourceKeypair = null;
if (process.env.SOURCE_SECRET_KEY && process.env.SOURCE_SECRET_KEY !== 'your_secret_key_here') {
  try {
    sourceKeypair = StellarSdk.Keypair.fromSecret(process.env.SOURCE_SECRET_KEY);
  } catch (error) {
    console.error('Error al cargar keypair:', error.message);
  }
}

/**
 * Obtiene información de una cuenta de Stellar
 * @param {string} publicKey - Clave pública de la cuenta
 * @returns {Promise<Object>} - Información de la cuenta
 */
async function getAccount(publicKey) {
  try {
    return await server.loadAccount(publicKey);
  } catch (error) {
    throw new Error(`Error al cargar cuenta: ${error.message}`);
  }
}

/**
 * Envía una transacción a la red de Stellar
 * @param {Transaction} transaction - Transacción a enviar
 * @returns {Promise<Object>} - Resultado de la transacción
 */
async function submitTransaction(transaction) {
  try {
    return await server.submitTransaction(transaction);
  } catch (error) {
    throw new Error(`Error al enviar transacción: ${error.message}`);
  }
}

module.exports = {
  server,
  network,
  contractId,
  sourceKeypair,
  StellarSdk,
  getAccount,
  submitTransaction,
};
