const express = require('express');
const AuthController = require('../controllers/authController');

/**
 * Rutas de autenticación
 * Maneja registro, login y gestión de usuarios
 */

const router = express.Router();

// Registro de nuevo usuario
router.post('/register', AuthController.register);

// Login
router.post('/login', AuthController.login);

// Obtener información del usuario actual
router.get('/me', AuthController.getCurrentUser);

// Obtener todos los usuarios
router.get('/users', AuthController.getAllUsers);

module.exports = router;
