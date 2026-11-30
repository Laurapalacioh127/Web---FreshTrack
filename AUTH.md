# Autenticación y autorización de FreshTrack

Este documento explica cómo se identifica a las personas en FreshTrack, qué puede hacer cada rol y cómo crear la primera cuenta de administrador.

## Resumen

| Tema | Cómo funciona |
|---|---|
| Registro e ingreso | `POST /api/auth/register` y `POST /api/auth/login` |
| Contraseñas | Se guardan como hash **scrypt** con sal aleatoria. Nunca se devuelven ni se guardan en texto plano |
| Sesión | Token **JWT** (HS256) que dura **1 hora** |
| Protección | Un **guard global** exige el token en todas las rutas, salvo las públicas |
| Roles | `user` y `admin`, con permisos distintos |
| Frontend | El token vive en una **cookie httpOnly**; solo lo lee el servidor de Next.js |

## Flujo de una sesión

```mermaid
sequenceDiagram
  participant B as Navegador
  participant N as Servidor Next.js
  participant A as API NestJS
  B->>N: Formulario de ingreso (Server Action)
  N->>A: POST /api/auth/login
  A-->>N: accessToken + datos del usuario
  N-->>B: Cookie httpOnly freshtrack_token
  B->>N: Pide una página
  N->>A: GET /api/... con Authorization: Bearer token
  A-->>N: Datos (o 401 / 403)
  N-->>B: Página renderizada
```

El navegador nunca ve el token: JavaScript del cliente no puede leer una cookie `httpOnly`.

## Backend

### Endpoints

| Ruta | Acceso | Descripción |
|---|---|---|
| `POST /api/auth/register` | Pública | Crea una cuenta con rol `user` y devuelve una sesión |
| `POST /api/auth/login` | Pública | Valida correo y contraseña y devuelve una sesión (responde `200`) |
| `GET /api/auth/me` | Con sesión | Devuelve `id`, `fullName`, `email` y `role` de quien tiene el token |
| `GET /api` | Pública | Ruta de saludo (comprobación de que el servidor está vivo) |

**Registro:** recibe `fullName`, `email` y `password` (de 8 a 128 caracteres). El correo se guarda en minúsculas y no puede repetirse (`409`). La cuenta siempre se crea como `user`: **no existe un endpoint que conceda el rol de administrador**.

**Respuesta de una sesión:**

```json
{
  "accessToken": "…",
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "user": { "id": 1, "fullName": "…", "email": "…", "role": "user" }
}
```

### El token JWT

- Algoritmo **HS256**, emisor `freshtrack`, audiencia `freshtrack-api`, duración **1 hora**.
- Se firma con la variable de entorno `JWT_SECRET`. El servidor **no arranca** si falta o tiene menos de 32 bytes.
- Para generar un secreto:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

- El token solo contiene el id del usuario (`sub`). En cada petición el guard vuelve a buscar al usuario en la base de datos, así que si la cuenta ya no existe, el token deja de servir (`401`).

### El guard global

El `AuthGuard` está registrado como guard global de la aplicación (`APP_GUARD`), por lo que **todos los controladores quedan protegidos** automáticamente:

1. Lee `Authorization: Bearer <token>`. Sin token → `401`.
2. Verifica la firma, la caducidad, el emisor y la audiencia. Token inválido o vencido → `401`.
3. Carga al usuario desde la base de datos y lo deja disponible como `request.user`.
4. Si la ruta tiene `@Roles('admin')` y el usuario no es administrador → `403`.

Dos decoradores controlan esto:

- `@Public()`: la ruta no exige token (registro, login y saludo).
- `@Roles('admin')`: la ruta exige ese rol.
- `@CurrentUser()`: entrega el usuario autenticado al método del controlador.

Por eso ninguna ruta recibe `userId`, `donorId`, `authorId` ni `adminId` por la URL o el cuerpo: la identidad siempre sale del token.

### Qué puede hacer cada rol

| Ruta | User | Admin |
|---|:---:|:---:|
| `GET /catalog` | ✅ | ✅ |
| `POST /catalog` | ❌ `403` | ✅ |
| `/inventory` (crear, listar, ver, editar, eliminar) | ✅ solo el propio | ✅ solo el propio |
| `GET /recipes` (aprobadas) | ✅ | ✅ |
| `GET /recipes/mine` | ✅ | ✅ |
| `POST /recipes` | ✅ | ✅ |
| `GET /recipes/pending` | ❌ `403` | ✅ |
| `PATCH /recipes/:id/moderation` | ❌ `403` | ✅ |
| `POST /donations` | ✅ | ✅ |
| `GET /donations` | ✅ solo las propias | ✅ todas |
| `PATCH /donations/:id/status` | ❌ `403` | ✅ |

Además del rol, cada servicio aplica reglas de negocio: una persona solo ve y modifica **su** inventario, una receta solo se modera una vez (`409` si ya fue revisada) y una donación solo se revisa si sigue pendiente.

## Frontend

### Portales

La aplicación tiene dos portales: `/login/user` y `/login/admin`.

- Desde el portal de usuario se puede **crear una cuenta** o iniciar sesión.
- Desde el portal de administración solo se puede **iniciar sesión**. Si alguien intenta registrarse ahí, la app responde que las cuentas de administrador las asigna el equipo.
- Si una cuenta que **no** es administradora intenta entrar por el portal de administración, recibe el mensaje de que no tiene acceso.

### La cookie de sesión

Al iniciar sesión, una Server Action guarda el token en la cookie `freshtrack_token` con estas opciones:

| Opción | Valor | Para qué |
|---|---|---|
| `httpOnly` | `true` | El JavaScript del navegador no puede leerla |
| `sameSite` | `lax` | Reduce el riesgo de peticiones desde otros sitios |
| `secure` | `true` en producción | Solo viaja por HTTPS |
| `maxAge` | 1 hora | Igual que la duración del JWT |

Cerrar sesión borra la cookie y lleva a la pantalla inicial.

### Cómo se protegen las pantallas

Todo el acceso a la API pasa por `apiFetch` (`frontend/src/lib/api.ts`), que solo corre en el servidor:

- Si **no hay cookie**, redirige a la pantalla de inicio sin llamar al backend.
- Si hay cookie, envía `Authorization: Bearer <token>`.
- Si el backend responde **401** (sesión vencida), redirige a la pantalla de inicio.

Los layouts de `/user` y `/admin` llaman a `requireRole`, que pregunta a `GET /auth/me` quién es la persona. Si entra a una zona que no es de su rol, se la redirige a la suya. **El backend sigue siendo quien decide**: aunque alguien manipulara el frontend, las rutas de administrador responden `403`.

## Crear la primera cuenta de administrador

Por seguridad, ninguna ruta concede el rol de administrador. Se hace en dos pasos:

**1. Registrar una cuenta normal.** Desde el portal de usuario de la aplicación (o con `POST /api/auth/register`). Elige una contraseña propia de al menos 8 caracteres y **no la publiques en el repositorio**.

**2. Promoverla en la base de datos.**

- En la base **local** (Docker), desde la carpeta `backend`:

```bash
docker compose exec postgres psql -U postgres -d freshtrack -c "UPDATE users SET role = 'admin' WHERE email = 'correo-del-admin@ejemplo.com';"
```

- En la base **desplegada** (Neon): abre el *SQL Editor* de tu proyecto y ejecuta:

```sql
UPDATE users SET role = 'admin' WHERE email = 'correo-del-admin@ejemplo.com';
```

Debe indicar que se actualizó **1 fila**. Si dice 0, el correo no coincide con el que se registró (se guarda en minúsculas).

**3.** Inicia sesión desde el portal de administración con esa cuenta.

> Los usuarios que crea `backend/scripts/seed.sql` no tienen contraseña, por lo que no pueden iniciar sesión. Tampoco se puede registrar de nuevo un correo existente para apropiarse de su cuenta.

## Variables de entorno relacionadas

| Dónde | Variable | Uso |
|---|---|---|
| Backend | `JWT_SECRET` | Firma y verifica los tokens (mínimo 32 bytes) |
| Backend | `NODE_ENV=production` | En el servidor desplegado, activa SSL para la base de datos |
| Frontend | `API_URL` | Dirección de la API; el servidor de Next.js la usa para todas las llamadas |

Ningún `.env` se sube a Git; en Render y Vercel las variables se configuran en el panel de cada servicio.

## Probar la autenticación

**Con Postman.** Importa las colecciones de `backend/src/common/postman/` (`auth`, `donations` y `Recipes`) y la de inventario en `backend/postman/`. Las de auth comprueban registro, login, perfil, falta de token, contraseña incorrecta y el rechazo del campo `role`. En las peticiones protegidas se usa *Authorization → Bearer Token* con el `accessToken` recibido, sin escribir la palabra `Bearer`.

**Con pruebas automáticas.**

```bash
cd backend
npm test
npm run test:auth
```

Las pruebas de auth envían peticiones HTTP a un servidor Nest con el guard, la validación, el hash y el JWT reales; los repositorios se simulan con mocks.

## Límites conocidos

Esta implementación es suficiente para el alcance del curso, pero **no incluye**:

- Renovación de sesión (*refresh token*) ni revocación: cerrar sesión borra la cookie, pero un token ya emitido sigue siendo válido hasta que venza (1 hora).
- Recuperación de contraseña ni verificación del correo.
- Límite de intentos de inicio de sesión.
- Migraciones de base de datos: `synchronize` está desactivado, y los cambios en las tablas se aplican manualmente (por ejemplo, la columna `users.password_hash`).

Antes de exponer la aplicación como un servicio público real, estos puntos deberían resolverse.