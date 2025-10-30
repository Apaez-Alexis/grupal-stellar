/**
 * Migración para crear la tabla de usuarios
 * Nota: Las contraseñas se guardan SIN encriptación (solo para desarrollo/pruebas)
 */

exports.up = function(knex) {
  return knex.schema.createTable('users', function(table) {
    table.increments('id').primary();
    table.string('email', 255).unique().notNullable();
    table.string('username', 100).unique().notNullable();
    table.string('password', 255).notNullable(); // SIN encriptación
    table.string('full_name', 255);
    table.timestamps(true, true);

    table.index('email');
    table.index('username');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('users');
};
