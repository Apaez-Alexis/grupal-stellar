const { db } = require('../config/database');

/**
 * Modelo de Usuario
 * Maneja operaciones CRUD para la tabla de usuarios
 * ADVERTENCIA: Este modelo NO encripta contraseñas
 */

class UserModel {
  /**
   * Crear un nuevo usuario
   * @param {Object} userData - Datos del usuario
   * @returns {Promise<Object>} Usuario creado
   */
  static async create(userData) {
    try {
      const [userId] = await db('users').insert({
        email: userData.email,
        username: userData.username,
        password: userData.password, // Guardado sin encriptar
        full_name: userData.full_name || null,
      });

      return await this.findById(userId);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new Error('El email o username ya está registrado');
      }
      throw error;
    }
  }

  /**
   * Buscar usuario por ID
   * @param {number} id - ID del usuario
   * @returns {Promise<Object|null>} Usuario encontrado
   */
  static async findById(id) {
    const user = await db('users').where({ id }).first();
    return user || null;
  }

  /**
   * Buscar usuario por email
   * @param {string} email - Email del usuario
   * @returns {Promise<Object|null>} Usuario encontrado
   */
  static async findByEmail(email) {
    const user = await db('users').where({ email }).first();
    return user || null;
  }

  /**
   * Buscar usuario por username
   * @param {string} username - Username del usuario
   * @returns {Promise<Object|null>} Usuario encontrado
   */
  static async findByUsername(username) {
    const user = await db('users').where({ username }).first();
    return user || null;
  }

  /**
   * Verificar credenciales de login
   * @param {string} emailOrUsername - Email o username
   * @param {string} password - Contraseña sin encriptar
   * @returns {Promise<Object|null>} Usuario si las credenciales son válidas
   */
  static async verifyCredentials(emailOrUsername, password) {
    // Buscar por email o username
    const user = await db('users')
      .where({ email: emailOrUsername })
      .orWhere({ username: emailOrUsername })
      .first();

    if (!user) {
      return null;
    }

    // Comparación directa de contraseñas (sin encriptación)
    if (user.password === password) {
      return user;
    }

    return null;
  }

  /**
   * Obtener todos los usuarios
   * @returns {Promise<Array>} Lista de usuarios
   */
  static async findAll() {
    return await db('users').select('id', 'email', 'username', 'full_name', 'created_at');
  }

  /**
   * Actualizar usuario
   * @param {number} id - ID del usuario
   * @param {Object} userData - Datos a actualizar
   * @returns {Promise<Object>} Usuario actualizado
   */
  static async update(id, userData) {
    await db('users').where({ id }).update({
      ...userData,
      updated_at: db.fn.now(),
    });

    return await this.findById(id);
  }

  /**
   * Eliminar usuario
   * @param {number} id - ID del usuario
   * @returns {Promise<boolean>} True si se eliminó
   */
  static async delete(id) {
    const deleted = await db('users').where({ id }).del();
    return deleted > 0;
  }
}

module.exports = UserModel;
