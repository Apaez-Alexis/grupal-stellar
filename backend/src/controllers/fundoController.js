const stellarService = require('../services/stellarService');

/**
 * Controlador para gestión de fondos grupales
 * Maneja la lógica de negocio y se comunica con el servicio de Stellar
 */

/**
 * Crea un nuevo fondo grupal
 * @route POST /fundos
 * @param {Object} req.body - { name, members, rules }
 */
async function createFund(req, res) {
  try {
    const { name, members, rules } = req.body;

    // Validación de datos
    if (!name || !members || !Array.isArray(members) || members.length === 0) {
      return res.status(400).json({
        error: 'Datos inválidos',
        message: 'El nombre del fondo y al menos un miembro son requeridos',
        solution: 'Por favor verifica que hayas ingresado un nombre para el fondo y al menos una dirección de miembro válida separadas por comas.'
      });
    }

    // Validar que los miembros no estén vacíos
    const validMembers = members.filter(m => m && m.trim().length > 0);
    if (validMembers.length === 0) {
      return res.status(400).json({
        error: 'Miembros inválidos',
        message: 'No se proporcionaron direcciones de miembros válidas',
        solution: 'Asegúrate de ingresar al menos una dirección de Stellar válida. Ejemplo: GABC123..., GDEF456...'
      });
    }

    // Eliminar miembros duplicados usando Set
    const uniqueMembers = [...new Set(validMembers.map(m => m.trim()))];

    // Advertir si había duplicados (en logs)
    if (uniqueMembers.length !== validMembers.length) {
      console.warn(`Se eliminaron ${validMembers.length - uniqueMembers.length} miembros duplicados`);
    }

    // Llamar al servicio de Stellar para crear el fondo en blockchain
    const result = await stellarService.createFund(name, uniqueMembers, rules || '');

    res.status(201).json({
      success: true,
      message: 'Fondo creado exitosamente',
      data: result
    });

  } catch (error) {
    console.error('Error en createFund:', error);

    // Determinar el tipo de error y proporcionar solución específica
    let errorMessage = 'Error al crear el fondo';
    let solution = 'Por favor intenta nuevamente. Si el problema persiste, contacta al administrador.';

    if (error.code === 'ER_DUP_ENTRY') {
      errorMessage = 'Ya existe un fondo con esos datos';
      solution = 'Intenta con un nombre diferente o espera unos segundos antes de crear otro fondo.';
    } else if (error.code === 'ECONNREFUSED' || error.code === 'ER_ACCESS_DENIED_ERROR') {
      errorMessage = 'Error de conexión a la base de datos';
      solution = 'Verifica que MySQL esté en ejecución y que las credenciales en el archivo .env sean correctas.';
    } else if (error.message.includes('Unknown database')) {
      errorMessage = 'Base de datos no encontrada';
      solution = 'La base de datos no existe. Reinicia el servidor para que se cree automáticamente.';
    }

    res.status(500).json({
      error: errorMessage,
      message: error.message,
      solution: solution,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}

/**
 * Realiza un aporte a un fondo existente
 * @route POST /fundos/:id/aportar
 * @param {string} req.params.id - ID del fondo
 * @param {Object} req.body - { member, amount }
 */
async function contribute(req, res) {
  try {
    const { id } = req.params;
    const { member, amount } = req.body;

    // Validación de datos
    if (!member || !amount || amount <= 0) {
      return res.status(400).json({
        error: 'Datos inválidos',
        message: 'Se requiere dirección del miembro y monto válido mayor a cero',
        solution: 'Ingresa una dirección de Stellar válida y un monto positivo. Ejemplo: 100 XLM'
      });
    }

    // Llamar al servicio de Stellar
    const result = await stellarService.contribute(id, member, amount);

    res.status(200).json({
      success: true,
      message: 'Aporte realizado exitosamente',
      data: result
    });

  } catch (error) {
    console.error('Error en contribute:', error);

    let errorMessage = 'Error al realizar el aporte';
    let solution = 'Verifica que el ID del fondo sea correcto y que la dirección del miembro sea válida.';

    if (error.message.includes('Fondo no encontrado')) {
      errorMessage = 'El fondo no existe';
      solution = 'Verifica que el ID del fondo sea correcto. Puedes ver la lista de fondos disponibles en la página principal.';
    } else if (error.message.includes('cerrado')) {
      errorMessage = 'El fondo está cerrado';
      solution = 'No se pueden realizar aportes a un fondo cerrado. Intenta con otro fondo activo.';
    }

    res.status(500).json({
      error: errorMessage,
      message: error.message,
      solution: solution
    });
  }
}

/**
 * Solicita un gasto desde el fondo
 * @route POST /fundos/:id/solicitarGasto
 * @param {string} req.params.id - ID del fondo
 * @param {Object} req.body - { requester, amount, description }
 */
async function requestExpense(req, res) {
  try {
    const { id } = req.params;
    const { requester, amount, description } = req.body;

    // Validación de datos
    if (!requester || !amount || amount <= 0 || !description) {
      return res.status(400).json({
        error: 'Datos inválidos',
        message: 'Todos los campos son requeridos y el monto debe ser mayor a cero',
        solution: 'Completa todos los campos: tu dirección de Stellar, el monto que necesitas y una descripción detallada del gasto.'
      });
    }

    // Llamar al servicio de Stellar
    const result = await stellarService.requestExpense(id, requester, amount, description);

    res.status(200).json({
      success: true,
      message: 'Solicitud de gasto creada exitosamente',
      data: result
    });

  } catch (error) {
    console.error('Error en requestExpense:', error);

    let errorMessage = 'Error al crear la solicitud de gasto';
    let solution = 'Verifica que todos los datos sean correctos e intenta nuevamente.';

    if (error.message.includes('Fondo no encontrado')) {
      errorMessage = 'El fondo no existe';
      solution = 'Verifica que el ID del fondo sea correcto. Regresa a la lista de fondos y selecciona uno válido.';
    }

    res.status(500).json({
      error: errorMessage,
      message: error.message,
      solution: solution
    });
  }
}

/**
 * Aprueba una solicitud de gasto
 * @route POST /fundos/:id/aprobarGasto
 * @param {string} req.params.id - ID del fondo
 * @param {Object} req.body - { expenseId, approver }
 */
async function approveExpense(req, res) {
  try {
    const { id } = req.params;
    const { expenseId, approver } = req.body;

    // Validación de datos
    if (!expenseId || !approver) {
      return res.status(400).json({
        error: 'Datos inválidos',
        message: 'Se requiere el ID de la solicitud de gasto y tu dirección como aprobador',
        solution: 'Proporciona el ID de la solicitud que deseas aprobar y tu dirección de Stellar.'
      });
    }

    // Llamar al servicio de Stellar
    const result = await stellarService.approveExpense(id, expenseId, approver);

    res.status(200).json({
      success: true,
      message: 'Gasto aprobado exitosamente',
      data: result
    });

  } catch (error) {
    console.error('Error en approveExpense:', error);

    let errorMessage = 'Error al aprobar el gasto';
    let solution = 'Verifica que el ID de la solicitud sea correcto.';

    if (error.message.includes('no encontrado')) {
      errorMessage = 'Solicitud de gasto no encontrada';
      solution = 'El ID de la solicitud no existe. Verifica que hayas ingresado el ID correcto.';
    } else if (error.message.includes('ya fue aprobada')) {
      errorMessage = 'Esta solicitud ya fue aprobada anteriormente';
      solution = 'No es necesario aprobar nuevamente. La solicitud ya ha sido procesada.';
    } else if (error.message.includes('Fondos insuficientes')) {
      errorMessage = 'El fondo no tiene saldo suficiente';
      solution = 'El fondo necesita más aportes antes de aprobar este gasto. Solicita a los miembros que contribuyan más fondos.';
    }

    res.status(500).json({
      error: errorMessage,
      message: error.message,
      solution: solution
    });
  }
}

/**
 * Cierra un fondo grupal
 * @route POST /fundos/:id/cerrar
 * @param {string} req.params.id - ID del fondo
 * @param {Object} req.body - { closer }
 */
async function closeFund(req, res) {
  try {
    const { id } = req.params;
    const { closer } = req.body;

    // Validación de datos
    if (!closer) {
      return res.status(400).json({
        error: 'Datos inválidos',
        message: 'Se requiere tu dirección para cerrar el fondo',
        solution: 'Ingresa tu dirección de Stellar para confirmar que eres un miembro autorizado para cerrar este fondo.'
      });
    }

    // Llamar al servicio de Stellar
    const result = await stellarService.closeFund(id, closer);

    res.status(200).json({
      success: true,
      message: 'Fondo cerrado exitosamente',
      data: result
    });

  } catch (error) {
    console.error('Error en closeFund:', error);

    let errorMessage = 'Error al cerrar el fondo';
    let solution = 'Verifica que el ID del fondo sea correcto y que tengas permiso para cerrarlo.';

    if (error.message.includes('no encontrado')) {
      errorMessage = 'El fondo no existe';
      solution = 'El ID del fondo no es válido. Verifica que hayas seleccionado el fondo correcto.';
    } else if (error.message.includes('ya está cerrado')) {
      errorMessage = 'El fondo ya está cerrado';
      solution = 'Este fondo ya fue cerrado anteriormente. No se requiere ninguna acción adicional.';
    }

    res.status(500).json({
      error: errorMessage,
      message: error.message,
      solution: solution
    });
  }
}

/**
 * Obtiene información de un fondo
 * @route GET /fundos/:id
 * @param {string} req.params.id - ID del fondo
 */
async function getFund(req, res) {
  try {
    const { id } = req.params;

    // Llamar al servicio de Stellar
    const result = await stellarService.getFund(id);

    res.status(200).json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Error en getFund:', error);

    let errorMessage = 'Error al obtener información del fondo';
    let solution = 'Verifica que el ID del fondo sea correcto.';

    if (error.message.includes('no encontrado')) {
      errorMessage = 'El fondo no existe';
      solution = 'El fondo que buscas no existe o fue eliminado. Regresa a la lista de fondos para ver los fondos disponibles.';
    }

    res.status(404).json({
      error: errorMessage,
      message: error.message,
      solution: solution
    });
  }
}

/**
 * Obtiene todos los fondos
 * @route GET /fundos
 */
async function getAllFunds(req, res) {
  try {
    const fondoModel = require('../models/fondoModel');
    const fondos = await fondoModel.getAllFunds();

    res.status(200).json({
      success: true,
      data: fondos
    });

  } catch (error) {
    console.error('Error en getAllFunds:', error);

    let errorMessage = 'Error al obtener la lista de fondos';
    let solution = 'Intenta recargar la página. Si el problema persiste, verifica la conexión a la base de datos.';

    if (error.code === 'ECONNREFUSED' || error.code === 'ER_ACCESS_DENIED_ERROR') {
      errorMessage = 'Error de conexión a la base de datos';
      solution = 'Verifica que MySQL esté en ejecución y que las credenciales de conexión sean correctas.';
    }

    res.status(500).json({
      error: errorMessage,
      message: error.message,
      solution: solution
    });
  }
}

module.exports = {
  createFund,
  contribute,
  requestExpense,
  approveExpense,
  closeFund,
  getFund,
  getAllFunds,
};
