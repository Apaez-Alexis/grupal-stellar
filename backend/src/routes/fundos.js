const express = require('express');
const router = express.Router();
const fundoController = require('../controllers/fundoController');

/**
 * Rutas para la gestión de fondos grupales
 * Todas las rutas están bajo el prefijo /fundos
 */

/**
 * @route GET /fundos
 * @description Obtiene todos los fondos
 * @returns {Array} - Lista de fondos
 */
router.get('/', fundoController.getAllFunds);

/**
 * @route POST /fundos
 * @description Crea un nuevo fondo grupal
 * @body { name: string, members: string[], rules: string }
 * @returns {Object} - Información del fondo creado
 */
router.post('/', fundoController.createFund);

/**
 * @route GET /fundos/:id
 * @description Obtiene información de un fondo específico
 * @param {string} id - ID del fondo
 * @returns {Object} - Información del fondo
 */
router.get('/:id', fundoController.getFund);

/**
 * @route POST /fundos/:id/aportar
 * @description Realiza un aporte a un fondo
 * @param {string} id - ID del fondo
 * @body { member: string, amount: number }
 * @returns {Object} - Confirmación del aporte
 */
router.post('/:id/aportar', fundoController.contribute);

/**
 * @route POST /fundos/:id/solicitarGasto
 * @description Crea una solicitud de gasto
 * @param {string} id - ID del fondo
 * @body { requester: string, amount: number, description: string }
 * @returns {Object} - Información de la solicitud creada
 */
router.post('/:id/solicitarGasto', fundoController.requestExpense);

/**
 * @route POST /fundos/:id/aprobarGasto
 * @description Aprueba una solicitud de gasto
 * @param {string} id - ID del fondo
 * @body { expenseId: string, approver: string }
 * @returns {Object} - Confirmación de la aprobación
 */
router.post('/:id/aprobarGasto', fundoController.approveExpense);

/**
 * @route POST /fundos/:id/cerrar
 * @description Cierra un fondo grupal
 * @param {string} id - ID del fondo
 * @body { closer: string }
 * @returns {Object} - Confirmación del cierre
 */
router.post('/:id/cerrar', fundoController.closeFund);

module.exports = router;
