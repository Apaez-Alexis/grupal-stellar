import axios from 'axios';

/**
 * Cliente API para interactuar con el backend de fondos grupales
 * Centraliza todas las llamadas HTTP al servidor
 */

// URL base del backend
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Instancia de axios configurada
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 segundos
});

// Interceptor para logging de requests
apiClient.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejo de respuestas y errores
apiClient.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    if (error.response) {
      console.error('API Error:', error.response.status, error.response.data);
    } else if (error.request) {
      console.error('API Error: No response received', error.request);
    } else {
      console.error('API Error:', error.message);
    }
    return Promise.reject(error);
  }
);

/**
 * Crea un nuevo fondo grupal
 * @param {Object} fundData - { name, members, rules }
 * @returns {Promise<Object>} - Datos del fondo creado
 */
export const createFund = async (fundData) => {
  const response = await apiClient.post('/fundos', fundData);
  return response.data;
};

/**
 * Obtiene información de un fondo específico
 * @param {string} fundId - ID del fondo
 * @returns {Promise<Object>} - Información del fondo
 */
export const getFund = async (fundId) => {
  const response = await apiClient.get(`/fundos/${fundId}`);
  return response.data;
};

/**
 * Realiza un aporte a un fondo
 * @param {string} fundId - ID del fondo
 * @param {Object} contributionData - { member, amount }
 * @returns {Promise<Object>} - Confirmación del aporte
 */
export const contribute = async (fundId, contributionData) => {
  const response = await apiClient.post(`/fundos/${fundId}/aportar`, contributionData);
  return response.data;
};

/**
 * Solicita un gasto desde el fondo
 * @param {string} fundId - ID del fondo
 * @param {Object} expenseData - { requester, amount, description }
 * @returns {Promise<Object>} - Información de la solicitud
 */
export const requestExpense = async (fundId, expenseData) => {
  const response = await apiClient.post(`/fundos/${fundId}/solicitarGasto`, expenseData);
  return response.data;
};

/**
 * Aprueba una solicitud de gasto
 * @param {string} fundId - ID del fondo
 * @param {Object} approvalData - { expenseId, approver }
 * @returns {Promise<Object>} - Confirmación de la aprobación
 */
export const approveExpense = async (fundId, approvalData) => {
  const response = await apiClient.post(`/fundos/${fundId}/aprobarGasto`, approvalData);
  return response.data;
};

/**
 * Cierra un fondo grupal
 * @param {string} fundId - ID del fondo
 * @param {Object} closureData - { closer }
 * @returns {Promise<Object>} - Confirmación del cierre
 */
export const closeFund = async (fundId, closureData) => {
  const response = await apiClient.post(`/fundos/${fundId}/cerrar`, closureData);
  return response.data;
};

/**
 * Obtiene lista de todos los fondos
 * @returns {Promise<Array>} - Array de fondos
 */
export const getAllFunds = async () => {
  const response = await apiClient.get('/fundos');
  return response.data;
};

export default apiClient;
