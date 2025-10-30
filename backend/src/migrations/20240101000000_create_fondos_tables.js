/**
 * Migración para crear las tablas principales del sistema de fondos grupales
 */

exports.up = function(knex) {
  return knex.schema
    // Tabla de fondos
    .createTable('fondos', function(table) {
      table.increments('id').primary();
      table.string('fund_id', 100).unique().notNullable();
      table.string('name', 255).notNullable();
      table.text('rules');
      table.decimal('total_balance', 20, 7).defaultTo(0);
      table.boolean('is_closed').defaultTo(false);
      table.string('transaction_hash', 255);
      table.timestamps(true, true);

      table.index('fund_id');
      table.index('is_closed');
    })

    // Tabla de miembros de fondos
    .createTable('fondo_members', function(table) {
      table.increments('id').primary();
      table.integer('fondo_id').unsigned().notNullable();
      table.string('member_address', 255).notNullable();
      table.timestamps(true, true);

      table.foreign('fondo_id').references('id').inTable('fondos').onDelete('CASCADE');
      table.unique(['fondo_id', 'member_address']);
      table.index('member_address');
    })

    // Tabla de aportes/contribuciones
    .createTable('contributions', function(table) {
      table.increments('id').primary();
      table.integer('fondo_id').unsigned().notNullable();
      table.string('member_address', 255).notNullable();
      table.decimal('amount', 20, 7).notNullable();
      table.string('transaction_hash', 255);
      table.timestamps(true, true);

      table.foreign('fondo_id').references('id').inTable('fondos').onDelete('CASCADE');
      table.index('fondo_id');
      table.index('member_address');
    })

    // Tabla de solicitudes de gastos
    .createTable('expense_requests', function(table) {
      table.increments('id').primary();
      table.string('expense_id', 100).unique().notNullable();
      table.integer('fondo_id').unsigned().notNullable();
      table.string('requester_address', 255).notNullable();
      table.decimal('amount', 20, 7).notNullable();
      table.text('description');
      table.boolean('approved').defaultTo(false);
      table.string('approver_address', 255);
      table.string('transaction_hash', 255);
      table.timestamps(true, true);

      table.foreign('fondo_id').references('id').inTable('fondos').onDelete('CASCADE');
      table.index('expense_id');
      table.index('fondo_id');
      table.index('approved');
    });
};

exports.down = function(knex) {
  return knex.schema
    .dropTableIfExists('expense_requests')
    .dropTableIfExists('contributions')
    .dropTableIfExists('fondo_members')
    .dropTableIfExists('fondos');
};
