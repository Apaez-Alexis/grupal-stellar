import apiClient from './fundoApi';

/**
 * Cliente API para autenticación
 * Maneja login, registro y gestión de usuarios
 * ADVERTENCIA: Las contraseñas NO están encriptadas
 */

/**
 * Registrar un nuevo usuario
 * @param {Object} userData - { email, username, password, full_name }
 * @returns {Promise<Object>} - Usuario registrado
 */
export const register = async (userData) => {
  const response = await apiClient.post('/auth/register', userData);
  return response.data;
};

/**
 * Iniciar sesión
 * @param {Object} credentials - { emailOrUsername, password }
 * @returns {Promise<Object>} - Datos del usuario
 */
export const login = async (credentials) => {
  const response = await apiClient.post('/auth/login', credentials);
  return response.data;
};

/**
 * Obtener información del usuario actual
 * @param {number} userId - ID del usuario
 * @returns {Promise<Object>} - Datos del usuario
 */
export const getCurrentUser = async (userId) => {
  const response = await apiClient.get(`/auth/me?userId=${userId}`);
  return response.data;
};

/**
 * Obtener todos los usuarios
 * @returns {Promise<Array>} - Lista de usuarios
 */
export const getAllUsers = async () => {
  const response = await apiClient.get('/auth/users');
  return response.data;
};

// Helper para guardar usuario en localStorage
export const saveUserToStorage = (user) => {
  localStorage.setItem('user', JSON.stringify(user));
};

// Helper para obtener usuario de localStorage
export const getUserFromStorage = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

// Helper para eliminar usuario de localStorage (logout)
export const removeUserFromStorage = () => {
  localStorage.removeItem('user');
};

// Helper para verificar si hay usuario autenticado
export const isAuthenticated = () => {
  return getUserFromStorage() !== null;
};

export default {
  register,
  login,
  getCurrentUser,
  getAllUsers,
  saveUserToStorage,
  getUserFromStorage,
  removeUserFromStorage,
  isAuthenticated,
};
