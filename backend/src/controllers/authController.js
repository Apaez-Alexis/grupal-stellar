const UserModel = require('../models/userModel');

/**
 * Controlador de Autenticación
 * Maneja registro y login de usuarios
 * ADVERTENCIA: Sin encriptación de contraseñas - solo para desarrollo
 */

class AuthController {
  /**
   * Registrar un nuevo usuario
   * POST /auth/register
   */
  static async register(req, res) {
    try {
      const { email, username, password, full_name } = req.body;

      // Validaciones básicas
      if (!email || !username || !password) {
        return res.status(400).json({
          success: false,
          error: 'Email, username y password son requeridos',
        });
      }

      // Validar formato de email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          error: 'Formato de email inválido',
        });
      }

      // Validar longitud de password
      if (password.length < 4) {
        return res.status(400).json({
          success: false,
          error: 'La contraseña debe tener al menos 4 caracteres',
        });
      }

      // Validar longitud de username
      if (username.length < 3) {
        return res.status(400).json({
          success: false,
          error: 'El username debe tener al menos 3 caracteres',
        });
      }

      // Verificar si el email ya existe
      const existingEmail = await UserModel.findByEmail(email);
      if (existingEmail) {
        return res.status(409).json({
          success: false,
          error: 'El email ya está registrado',
        });
      }

      // Verificar si el username ya existe
      const existingUsername = await UserModel.findByUsername(username);
      if (existingUsername) {
        return res.status(409).json({
          success: false,
          error: 'El username ya está en uso',
        });
      }

      // Crear el usuario (password sin encriptar)
      const user = await UserModel.create({
        email,
        username,
        password, // Se guarda tal cual
        full_name,
      });

      // No devolver la contraseña en la respuesta
      const { password: _, ...userWithoutPassword } = user;

      res.status(201).json({
        success: true,
        message: 'Usuario registrado exitosamente',
        user: userWithoutPassword,
      });
    } catch (error) {
      console.error('Error en registro:', error);
      res.status(500).json({
        success: false,
        error: 'Error al registrar usuario',
        details: error.message,
      });
    }
  }

  /**
   * Iniciar sesión
   * POST /auth/login
   */
  static async login(req, res) {
    try {
      const { emailOrUsername, password } = req.body;

      // Validaciones básicas
      if (!emailOrUsername || !password) {
        return res.status(400).json({
          success: false,
          error: 'Email/Username y password son requeridos',
        });
      }

      // Verificar credenciales
      const user = await UserModel.verifyCredentials(emailOrUsername, password);

      if (!user) {
        return res.status(401).json({
          success: false,
          error: 'Credenciales inválidas',
        });
      }

      // No devolver la contraseña en la respuesta
      const { password: _, ...userWithoutPassword } = user;

      res.status(200).json({
        success: true,
        message: 'Login exitoso',
        user: userWithoutPassword,
      });
    } catch (error) {
      console.error('Error en login:', error);
      res.status(500).json({
        success: false,
        error: 'Error al iniciar sesión',
        details: error.message,
      });
    }
  }

  /**
   * Obtener información del usuario actual
   * GET /auth/me
   */
  static async getCurrentUser(req, res) {
    try {
      const userId = req.query.userId || req.body.userId;

      if (!userId) {
        return res.status(400).json({
          success: false,
          error: 'userId es requerido',
        });
      }

      const user = await UserModel.findById(userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'Usuario no encontrado',
        });
      }

      // No devolver la contraseña
      const { password: _, ...userWithoutPassword } = user;

      res.status(200).json({
        success: true,
        user: userWithoutPassword,
      });
    } catch (error) {
      console.error('Error al obtener usuario:', error);
      res.status(500).json({
        success: false,
        error: 'Error al obtener usuario',
        details: error.message,
      });
    }
  }

  /**
   * Obtener todos los usuarios
   * GET /auth/users
   */
  static async getAllUsers(req, res) {
    try {
      const users = await UserModel.findAll();

      res.status(200).json({
        success: true,
        users,
      });
    } catch (error) {
      console.error('Error al obtener usuarios:', error);
      res.status(500).json({
        success: false,
        error: 'Error al obtener usuarios',
        details: error.message,
      });
    }
  }
}

module.exports = AuthController;
