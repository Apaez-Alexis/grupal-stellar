const { db } = require('../config/database');

/**
 * Modelo para gestión de fondos en la base de datos
 */

/**
 * Crea un nuevo fondo en la base de datos
 */
async function createFund(fundData) {
  const trx = await db.transaction();

  try {
    // Insertar el fondo
    const [fondoId] = await trx('fondos').insert({
      fund_id: fundData.fundId,
      name: fundData.name,
      rules: fundData.rules,
      total_balance: 0,
      is_closed: false,
      transaction_hash: fundData.transactionHash,
    });

    // Insertar los miembros
    if (fundData.members && fundData.members.length > 0) {
      const memberInserts = fundData.members.map(member => ({
        fondo_id: fondoId,
        member_address: member,
      }));
      await trx('fondo_members').insert(memberInserts);
    }

    await trx.commit();

    return {
      id: fondoId,
      ...fundData,
    };
  } catch (error) {
    await trx.rollback();
    throw error;
  }
}

/**
 * Obtiene un fondo por su ID
 */
async function getFundById(fundId) {
  const fondo = await db('fondos')
    .where('fund_id', fundId)
    .orWhere('id', fundId)
    .first();

  if (!fondo) {
    return null;
  }

  // Obtener los miembros del fondo
  const members = await db('fondo_members')
    .where('fondo_id', fondo.id)
    .select('member_address');

  return {
    fundId: fondo.fund_id,
    name: fondo.name,
    rules: fondo.rules,
    totalBalance: parseFloat(fondo.total_balance),
    isClosed: Boolean(fondo.is_closed),
    transactionHash: fondo.transaction_hash,
    members: members.map(m => m.member_address),
    createdAt: fondo.created_at,
    updatedAt: fondo.updated_at,
  };
}

/**
 * Obtiene todos los fondos
 */
async function getAllFunds() {
  const fondos = await db('fondos')
    .select('*')
    .orderBy('created_at', 'desc');

  const fondosWithMembers = await Promise.all(
    fondos.map(async (fondo) => {
      const members = await db('fondo_members')
        .where('fondo_id', fondo.id)
        .select('member_address');

      return {
        fundId: fondo.fund_id,
        name: fondo.name,
        rules: fondo.rules,
        totalBalance: parseFloat(fondo.total_balance),
        isClosed: Boolean(fondo.is_closed),
        members: members.map(m => m.member_address),
        createdAt: fondo.created_at,
      };
    })
  );

  return fondosWithMembers;
}

/**
 * Registra una contribución
 */
async function addContribution(fundId, contributionData) {
  const trx = await db.transaction();

  try {
    // Obtener el fondo
    const fondo = await trx('fondos')
      .where('fund_id', fundId)
      .orWhere('id', fundId)
      .first();

    if (!fondo) {
      throw new Error('Fondo no encontrado');
    }

    // Insertar la contribución
    const [contributionId] = await trx('contributions').insert({
      fondo_id: fondo.id,
      member_address: contributionData.member,
      amount: contributionData.amount,
      transaction_hash: contributionData.transactionHash,
    });

    // Actualizar el balance total del fondo
    await trx('fondos')
      .where('id', fondo.id)
      .increment('total_balance', contributionData.amount);

    await trx.commit();

    return {
      id: contributionId,
      fundId: fondo.fund_id,
      ...contributionData,
    };
  } catch (error) {
    await trx.rollback();
    throw error;
  }
}

/**
 * Crea una solicitud de gasto
 */
async function createExpenseRequest(fundId, expenseData) {
  const trx = await db.transaction();

  try {
    // Obtener el fondo
    const fondo = await trx('fondos')
      .where('fund_id', fundId)
      .orWhere('id', fundId)
      .first();

    if (!fondo) {
      throw new Error('Fondo no encontrado');
    }

    // Insertar la solicitud de gasto
    const [expenseId] = await trx('expense_requests').insert({
      expense_id: expenseData.expenseId,
      fondo_id: fondo.id,
      requester_address: expenseData.requester,
      amount: expenseData.amount,
      description: expenseData.description,
      approved: false,
      transaction_hash: expenseData.transactionHash,
    });

    await trx.commit();

    return {
      id: expenseId,
      fundId: fondo.fund_id,
      ...expenseData,
    };
  } catch (error) {
    await trx.rollback();
    throw error;
  }
}

/**
 * Aprueba una solicitud de gasto
 */
async function approveExpense(fundId, expenseId, approverData) {
  const trx = await db.transaction();

  try {
    // Obtener el fondo
    const fondo = await trx('fondos')
      .where('fund_id', fundId)
      .orWhere('id', fundId)
      .first();

    if (!fondo) {
      throw new Error('Fondo no encontrado');
    }

    // Obtener la solicitud de gasto
    const expense = await trx('expense_requests')
      .where('expense_id', expenseId)
      .where('fondo_id', fondo.id)
      .first();

    if (!expense) {
      throw new Error('Solicitud de gasto no encontrada');
    }

    if (expense.approved) {
      throw new Error('La solicitud ya fue aprobada');
    }

    // Verificar que hay fondos suficientes
    if (parseFloat(fondo.total_balance) < parseFloat(expense.amount)) {
      throw new Error('Fondos insuficientes');
    }

    // Aprobar el gasto
    await trx('expense_requests')
      .where('id', expense.id)
      .update({
        approved: true,
        approver_address: approverData.approver,
        transaction_hash: approverData.transactionHash,
      });

    // Actualizar el balance del fondo
    await trx('fondos')
      .where('id', fondo.id)
      .decrement('total_balance', expense.amount);

    await trx.commit();

    return {
      expenseId: expense.expense_id,
      fundId: fondo.fund_id,
      approved: true,
      ...approverData,
    };
  } catch (error) {
    await trx.rollback();
    throw error;
  }
}

/**
 * Cierra un fondo
 */
async function closeFund(fundId, closerData) {
  const fondo = await db('fondos')
    .where('fund_id', fundId)
    .orWhere('id', fundId)
    .first();

  if (!fondo) {
    throw new Error('Fondo no encontrado');
  }

  if (fondo.is_closed) {
    throw new Error('El fondo ya está cerrado');
  }

  await db('fondos')
    .where('id', fondo.id)
    .update({
      is_closed: true,
      transaction_hash: closerData.transactionHash,
    });

  return {
    fundId: fondo.fund_id,
    isClosed: true,
    ...closerData,
  };
}

/**
 * Obtiene las contribuciones de un fondo
 */
async function getContributionsByFund(fundId) {
  const fondo = await db('fondos')
    .where('fund_id', fundId)
    .orWhere('id', fundId)
    .first();

  if (!fondo) {
    return [];
  }

  const contributions = await db('contributions')
    .where('fondo_id', fondo.id)
    .orderBy('created_at', 'desc');

  return contributions.map(c => ({
    id: c.id,
    memberAddress: c.member_address,
    amount: parseFloat(c.amount),
    transactionHash: c.transaction_hash,
    createdAt: c.created_at,
  }));
}

/**
 * Obtiene las solicitudes de gasto de un fondo
 */
async function getExpensesByFund(fundId) {
  const fondo = await db('fondos')
    .where('fund_id', fundId)
    .orWhere('id', fundId)
    .first();

  if (!fondo) {
    return [];
  }

  const expenses = await db('expense_requests')
    .where('fondo_id', fondo.id)
    .orderBy('created_at', 'desc');

  return expenses.map(e => ({
    expenseId: e.expense_id,
    requesterAddress: e.requester_address,
    amount: parseFloat(e.amount),
    description: e.description,
    approved: Boolean(e.approved),
    approverAddress: e.approver_address,
    transactionHash: e.transaction_hash,
    createdAt: e.created_at,
  }));
}

module.exports = {
  createFund,
  getFundById,
  getAllFunds,
  addContribution,
  createExpenseRequest,
  approveExpense,
  closeFund,
  getContributionsByFund,
  getExpensesByFund,
};
