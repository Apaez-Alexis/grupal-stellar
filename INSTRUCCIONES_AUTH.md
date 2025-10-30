# Stellar Pool - Sistema de Autenticación

## Características Implementadas

Se ha implementado un sistema completo de autenticación con:

- Registro de usuarios
- Login (inicio de sesión)
- Gestión de sesión en localStorage
- **IMPORTANTE: Las contraseñas NO están encriptadas** (ideal para desarrollo/pruebas)

## Archivos Creados

### Backend

1. **Migration**: `backend/src/migrations/20240101000001_create_users_table.js`
   - Crea la tabla `users` en la base de datos

2. **Modelo**: `backend/src/models/userModel.js`
   - Operaciones CRUD para usuarios
   - Verificación de credenciales (sin encriptación)

3. **Controlador**: `backend/src/controllers/authController.js`
   - `POST /auth/register` - Registrar nuevo usuario
   - `POST /auth/login` - Iniciar sesión
   - `GET /auth/me` - Obtener usuario actual
   - `GET /auth/users` - Listar todos los usuarios

4. **Rutas**: `backend/src/routes/auth.js`
   - Define las rutas de autenticación

5. **App actualizado**: `backend/src/app.js`
   - Añadido `app.use('/auth', authRoutes)`

### Frontend

1. **API de Auth**: `frontend/src/api/authApi.js`
   - Funciones para llamar a los endpoints de auth
   - Helpers para localStorage

2. **Componente Login**: `frontend/src/components/Login.jsx`
   - Formulario de inicio de sesión
   - Acepta email o username

3. **Componente Register**: `frontend/src/components/Register.jsx`
   - Formulario de registro
   - Validaciones en frontend

4. **App actualizado**: `frontend/src/App.jsx`
   - Rutas `/login` y `/register`
   - Redirección inicial a `/login`

5. **Estilos**: `frontend/src/index.css`
   - Estilos para componentes de auth

6. **Header actualizado**: `frontend/src/components/Header.jsx`
   - Menú de perfil con avatar de usuario
   - Opción de cerrar sesión
   - Responsive para móvil y desktop
   - Se oculta en páginas de autenticación

## Cómo Ejecutar el Proyecto

### 1. Configurar la Base de Datos

Asegúrate de tener MySQL corriendo y crea la base de datos:

```sql
CREATE DATABASE fondo_grupal_stellar;
```

### 2. Configurar Variables de Entorno

Crea o verifica el archivo `backend/.env`:

```env
# Base de datos
DB_HOST=localhost
DB_PORT=3306
DB_NAME=fondo_grupal_stellar
DB_USER=root
DB_PASSWORD=tu_password

# Servidor
PORT=5000
NODE_ENV=development

# Stellar (opcional para auth)
STELLAR_NETWORK=testnet
```

### 3. Ejecutar Migraciones

```bash
cd backend
npm install
npx knex migrate:latest
```

Esto creará las tablas `users`, `fondos`, `fondo_members`, etc.

### 4. Iniciar el Backend

```bash
cd backend
npm run dev
```

El servidor debería iniciar en `http://localhost:5000`

### 5. Iniciar el Frontend

En otra terminal:

```bash
cd frontend
npm install
npm start
```

La aplicación debería abrirse en `http://localhost:3000`

## Cómo Usar el Sistema de Autenticación

### Registro de Usuario

1. Abre `http://localhost:3000` (te redirigirá a `/login`)
2. Haz clic en "Regístrate"
3. Completa el formulario:
   - Email (requerido)
   - Usuario (requerido, mínimo 3 caracteres)
   - Nombre completo (opcional)
   - Contraseña (requerido, mínimo 4 caracteres)
   - Confirmar contraseña
4. Haz clic en "Crear Cuenta"
5. Si todo sale bien, serás redirigido a `/fondos`

### Iniciar Sesión

1. Ve a `http://localhost:3000/login`
2. Ingresa tu email o username
3. Ingresa tu contraseña
4. Haz clic en "Iniciar Sesión"
5. Serás redirigido a `/fondos`

### Verificar Sesión

El usuario se guarda en `localStorage` del navegador:
- Abre DevTools (F12)
- Ve a Application > Local Storage
- Busca la clave `user` con tus datos

### Cerrar Sesión

El sistema incluye un menú de perfil en el header con la opción de cerrar sesión:

1. **Desktop**: Haz clic en tu nombre de usuario en la esquina superior derecha
2. **Mobile**: Abre el menú hamburguesa y encontrarás tu perfil y la opción de cerrar sesión
3. Haz clic en "Cerrar Sesión" para salir de tu cuenta
4. Serás redirigido automáticamente a la página de login

**Características del menú de perfil:**
- Avatar con la inicial de tu usuario
- Muestra tu nombre de usuario y email
- Menú desplegable con opción de cerrar sesión
- Responsive para móvil y desktop
- Se oculta automáticamente en las páginas de login/registro

## Endpoints del Backend

### Registro
```bash
POST http://localhost:5000/auth/register
Content-Type: application/json

{
  "email": "usuario@ejemplo.com",
  "username": "usuario123",
  "password": "mipassword",
  "full_name": "Juan Pérez"
}
```

### Login
```bash
POST http://localhost:5000/auth/login
Content-Type: application/json

{
  "emailOrUsername": "usuario@ejemplo.com",
  "password": "mipassword"
}
```

### Obtener Usuario
```bash
GET http://localhost:5000/auth/me?userId=1
```

### Listar Usuarios
```bash
GET http://localhost:5000/auth/users
```

## Probar con cURL

### Registro:
```bash
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@test.com\",\"username\":\"testuser\",\"password\":\"1234\",\"full_name\":\"Test User\"}"
```

### Login:
```bash
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"emailOrUsername\":\"testuser\",\"password\":\"1234\"}"
```

## Estructura de la Base de Datos

### Tabla: users

| Campo      | Tipo         | Descripción                    |
|------------|--------------|--------------------------------|
| id         | INT (PK)     | ID auto-incremental            |
| email      | VARCHAR(255) | Email único del usuario        |
| username   | VARCHAR(100) | Nombre de usuario único        |
| password   | VARCHAR(255) | Contraseña SIN encriptar       |
| full_name  | VARCHAR(255) | Nombre completo (opcional)     |
| created_at | TIMESTAMP    | Fecha de creación              |
| updated_at | TIMESTAMP    | Fecha de actualización         |

## Advertencias de Seguridad

⚠️ **IMPORTANTE**: Este sistema NO encripta contraseñas.

- Las contraseñas se guardan en texto plano en la base de datos
- NO usar en producción
- Solo para desarrollo, pruebas o demostraciones
- Si necesitas encriptación, considera usar `bcrypt`:

```bash
npm install bcrypt
```

## Próximos Pasos

Para mejorar el sistema puedes:

1. Agregar encriptación de contraseñas con bcrypt
2. Implementar JWT para tokens de sesión
3. Agregar protección de rutas (middleware de autenticación)
4. Implementar "Olvidé mi contraseña"
5. Agregar verificación de email
6. Implementar roles de usuario (admin, user, etc.)

## Solución de Problemas

### Error: "Email o username ya está registrado"
- El email o username ya existe en la base de datos
- Usa otro email o username

### Error: "Credenciales inválidas"
- Verifica que el email/username y contraseña sean correctos
- Las contraseñas son sensibles a mayúsculas

### Error: "Error de conexión"
- Verifica que el backend esté corriendo
- Verifica que el URL sea correcto (http://localhost:5000)

### La migración no se ejecuta
- Verifica las credenciales de MySQL en `.env`
- Asegúrate de que la base de datos exista
- Ejecuta `npx knex migrate:status` para ver el estado

## Resumen

Has implementado exitosamente un sistema de autenticación completo con:

- ✅ Tabla de usuarios en MySQL
- ✅ API REST para registro y login
- ✅ Interfaz de usuario con React
- ✅ Manejo de sesión con localStorage
- ✅ Validaciones de formularios
- ✅ Estilos profesionales

¡El sistema está listo para usar!
