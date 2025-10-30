/**
 * Utilidades para trabajar con Stellar
 * Incluye generación de direcciones simuladas y IDs únicos
 */

/**
 * Genera una dirección Stellar simulada (para desarrollo/demo)
 * Formato: GABC... (56 caracteres alfanuméricos)
 * @returns {string} Dirección Stellar simulada
 */
export function generateStellarAddress() {
  const prefix = 'G';
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; // Base32 alphabet
  let address = prefix;

  for (let i = 0; i < 55; i++) {
    address += characters.charAt(Math.floor(Math.random() * characters.length));
  }

  return address;
}

/**
 * Genera un ID único para fondos
 * Formato: POOL-YYYYMMDD-XXXX
 * @returns {string} ID único del fondo
 */
export function generateFundId() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');

  return `POOL-${year}${month}${day}-${random}`;
}

/**
 * Genera un ID único para solicitudes de gasto
 * Formato: EXP-YYYYMMDD-XXXX
 * @returns {string} ID único de la solicitud
 */
export function generateExpenseId() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');

  return `EXP-${year}${month}${day}-${random}`;
}

/**
 * Genera un hash de transacción simulado
 * @returns {string} Hash de transacción simulado
 */
export function generateTransactionHash() {
  const characters = '0123456789abcdef';
  let hash = '';

  for (let i = 0; i < 64; i++) {
    hash += characters.charAt(Math.floor(Math.random() * characters.length));
  }

  return hash;
}

/**
 * Valida formato de dirección Stellar
 * @param {string} address - Dirección a validar
 * @returns {boolean} True si el formato es válido
 */
export function isValidStellarAddress(address) {
  if (!address || typeof address !== 'string') return false;

  // Debe empezar con G y tener 56 caracteres
  const regex = /^G[A-Z2-7]{55}$/;
  return regex.test(address);
}

/**
 * Formatea una dirección Stellar para mostrar
 * Muestra solo el inicio y el final
 * @param {string} address - Dirección completa
 * @returns {string} Dirección formateada
 */
export function formatStellarAddress(address) {
  if (!address || address.length < 12) return address;

  return `${address.substring(0, 4)}...${address.substring(address.length - 4)}`;
}

/**
 * Obtiene o crea una dirección Stellar para el usuario actual
 * En producción, esto se conectaría con una wallet real
 * @param {Object} user - Usuario actual
 * @returns {string} Dirección Stellar del usuario
 */
export function getUserStellarAddress(user) {
  const storageKey = `stellar_address_${user.id}`;

  // Buscar en localStorage
  let address = localStorage.getItem(storageKey);

  if (!address) {
    // Generar nueva dirección
    address = generateStellarAddress();
    localStorage.setItem(storageKey, address);
  }

  return address;
}

/**
 * Valida un monto de Stellar
 * @param {number|string} amount - Monto a validar
 * @returns {boolean} True si el monto es válido
 */
export function isValidAmount(amount) {
  const num = parseFloat(amount);
  return !isNaN(num) && num > 0 && num <= 1000000000;
}

/**
 * Formatea un monto para mostrar
 * @param {number} amount - Monto a formatear
 * @param {boolean} includeSymbol - Si se debe incluir el símbolo XLM
 * @returns {string} Monto formateado
 */
export function formatAmount(amount, includeSymbol = true) {
  const formatted = parseFloat(amount).toFixed(2);
  return includeSymbol ? `${formatted} XLM` : formatted;
}

/**
 * Simula una transacción en Stellar
 * En producción, esto se conectaría con la red Stellar real
 * @returns {Promise<Object>} Resultado de la transacción
 */
export async function simulateTransaction() {
  // Simular latencia de red
  await new Promise(resolve => setTimeout(resolve, 1000));

  return {
    success: true,
    hash: generateTransactionHash(),
    timestamp: new Date().toISOString(),
  };
}

export default {
  generateStellarAddress,
  generateFundId,
  generateExpenseId,
  generateTransactionHash,
  isValidStellarAddress,
  formatStellarAddress,
  getUserStellarAddress,
  isValidAmount,
  formatAmount,
  simulateTransaction,
};
