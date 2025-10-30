# Stellar Pool

Sistema de gestión de fondos grupales utilizando Soroban de Stellar.

## Requisitos Previos

- Node.js v16+
- Rust y Cargo
- PostgreSQL 12+
- Soroban CLI

## Instalación

### Smart Contract

```bash
cd smart-contract
cargo build --target wasm32-unknown-unknown --release
```

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Configurar variables de entorno en .env
npx knex migrate:latest
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm start
```

## Configuración

### Base de Datos

Crear base de datos PostgreSQL:

```sql
CREATE DATABASE fondo_grupal;
```

Configurar credenciales en `backend/.env`.

### Stellar

Configurar red de Stellar (testnet/mainnet) y credenciales en `backend/.env`.

## Uso

1. Iniciar backend: `cd backend && npm run dev`
2. Iniciar frontend: `cd frontend && npm start`
3. Acceder a http://localhost:3000

## Estructura

- `/smart-contract`: Contrato Soroban en Rust
- `/backend`: API REST con Node.js/Express
- `/frontend`: Aplicación React

## Endpoints API

- `POST /fundos` - Crear fondo
- `POST /fundos/:id/aportar` - Realizar aporte
- `POST /fundos/:id/solicitarGasto` - Solicitar gasto
- `POST /fundos/:id/aprobarGasto` - Aprobar gasto
- `POST /fundos/:id/cerrar` - Cerrar fondo
