# ElectroStore-Neon

Tienda electrónica full stack desarrollada con React + Vite, Node.js + Express, Prisma ORM 7 y PostgreSQL (Neon).

## Stack

- **Frontend:** React 19, Vite, React Router DOM, Axios, Lucide React, CSS responsive.
- **Backend:** Node.js, Express, arquitectura MVC (`server/src/controllers`, `routes`, `middlewares`, `config`, `utils`).
- **Base de datos:** PostgreSQL (Neon) con Prisma ORM 7 y `@prisma/adapter-pg`.
- **Seguridad:** bcrypt, JWT en cookie HttpOnly, validación de entrada con Zod, control de roles, rate limit en login, CORS configurado.

## Estructura

```text
docs/                   # documentación de la API y estructura
prisma/                 # schema.prisma, seed.js, config Prisma 7
server/
  index.js              # entrada alternativa (delega en src/server.js)
  src/
    config/             # env, prisma client, swagger
    controllers/        # lógica MVC
    routes/             # rutas REST
    middlewares/        # auth (cookie + Bearer), roles, errores, rate limit, validación (Zod)
    schemas/            # esquemas Zod por entidad (incluye cliente y proveedor)
    utils/              # jwt, password, helpers
    app.js
    server.js
src/
  components/           # Navbar, Footer, ProductCard, ProtectedRoute
  context/              # AuthContext, ShopContext
  layouts/              # StoreLayout, AdminLayout
  pages/                # tienda pública + admin
  services/api.js
  utils/format.js
```

## Configuración

1. Instala dependencias (si hace falta):
   ```bash
   npm install
   ```
2. Crea/ajusta tu `.env` a partir de `.env.example`. **No se incluyen credenciales reales.**
3. Configura `DATABASE_URL` con tu cadena Neon PostgreSQL.
4. Variables importantes:
   - `PORT=4000`
   - `APP_ORIGIN=http://localhost:5180`
   - `PUBLIC_APP_URL=http://localhost:5180`
   - `JWT_SECRET=...`
   - `SESSION_COOKIE_NAME=es_session`

> El archivo `.env` existente no se sobrescribe automáticamente. Si `DATABASE_URL` es placeholder, el backend inicia pero las rutas de BD fallarán hasta configurar Neon.

## Prisma 7 / Neon

Generar cliente Prisma:
```bash
npm run prisma:generate
```

Crear/aplicar migraciones (requiere `DATABASE_URL` válida de Neon; **solicita autorización antes de ejecutar en una BD real**):
```bash
npm run prisma:migrate
```

Seed de datos de demostración (roles, categorías, marcas, productos). Para crear admin, define `ADMIN_EMAIL` y `ADMIN_PASSWORD`; para crear clientes demo nuevos, define `DEMO_CUSTOMER_PASSWORD`. Las credenciales no se guardan en el repositorio.
```bash
npm run prisma:seed
```

Abrir Prisma Studio:
```bash
npm run prisma:studio
```

## Validación de entrada (Zod)

Cada entidad cuenta con un esquema Zod en `server/src/schemas` (`common.js`, `usuario`, `direccion`, `categoria`, `marca`, `producto`, `carrito`, `favorito`, `pedido`, `promocion`, `resena`, `contacto`, `inventario`, `configuracion`). El middleware genérico `validar(schema, source)` en `server/src/middlewares/validar.js` valida `body`, `params` o `query` antes del controlador y normaliza tipos (números, booleanos, fechas e ids).

Si el payload no cumple el esquema, responde HTTP 400 con:

```json
{
  "ok": false,
  "message": "Datos inválidos.",
  "errors": [{ "campo": "price", "mensaje": "El precio debe ser mayor que cero." }]
}
```

Los validadores legacy de `/api/productos` (`validarProducto` / `validarProductoParcial`) se conservan por compatibilidad. Las reglas incluyen: precios y stock válidos, `discountPrice` menor que `price`, SKU con formato permitido, fechas de promoción coherentes (fin posterior al inicio, porcentaje ≤ 100), rating entre 1 y 5, y campos obligatorios por entidad.

## Ejecución

Frontend (puerto 5180):
```bash
npm run dev
```

Backend (puerto 4000):
```bash
npm run dev:server
```

Frontend + backend juntos:
```bash
npm run dev:all
```

Build frontend:
```bash
npm run build
```

Lint:
```bash
npm run lint
```

## Funcionalidades implementadas

### Tienda pública
- Inicio con hero, banners, categorías, destacados y ofertas.
- Navbar con logo, buscador, enlaces y accesos a carrito/favoritos/perfil.
- Catálogo con filtros por categoría, marca y rango de precio; ordenamiento y búsqueda.
- Detalle de producto con galería, especificaciones, stock y acciones.
- Carrito funcional (requiere sesión), resumen y checkout de **demostración** (sin pagos reales).
- Favoritos y comparador de productos.
- Registro, login, logout, recuperación/restablecimiento de contraseña por token.
- Perfil con edición de datos, avatar por URL, cambio de contraseña, direcciones.
- Historial/seguimiento básico de pedidos.
- Formulario de contacto.
- Footer profesional.

### Panel admin (`/admin`)
- Login administrativo separado.
- Dashboard con indicadores reales de BD, gráfico de ventas 7 días, stock bajo, pedidos recientes.
- CRUD productos, categorías, marcas.
- Gestión de imágenes por URL y especificaciones en productos.
- Inventario con ajuste de stock y movimientos.
- Gestión de clientes (activar/desactivar).
- Gestión de pedidos y estados.
- Promociones y descuentos.
- Reportes de ventas.
- Configuración de tienda (archivo local `server/data/store-config.json`).
- Rutas protegidas por rol ADMIN en frontend y backend.

## Seguridad

- Contraseñas hasheadas con bcrypt.
- JWT en cookie HttpOnly (`SameSite=Lax`, `Secure` en producción) **y** soporte de `Authorization: Bearer <token>` (el login devuelve `token`).
- Rate limit en endpoints de login/recuperación.
- Validación de entrada con Zod en `server/src/schemas` y middleware `validar` (HTTP 400 con detalle por campo).
- Errores Prisma mapeados: `P2002`→409, `P2025`→404, `P2003`/`P2000`→400 con mensaje claro.
- Control de acceso por roles (`CUSTOMER`, `ADMIN`). Un `CUSTOMER` recibe 403 al intentar acciones de administración (p. ej. `DELETE /api/admin/orders/:id`) y solo accede a sus propios recursos.
- `DELETE` responde `204 No Content` en recursos administrativos, direcciones y reseñas.
- No se exponen credenciales en frontend.
- No hay credenciales admin predeterminadas en código; el seed solo crea admin si se pasan `ADMIN_EMAIL` y `ADMIN_PASSWORD`.
- No se implementan pagos reales: el checkout es de demostración.

## Credenciales de demostración

El seed crea **5 clientes ficticios** (visibles en la tabla `User` de Neon), cada uno con dirección y pedidos de ejemplo:

| Cliente | Correo | Estado |
| --- | --- | --- |
| Lucía Fernández Ramos | `lucia.fernandez@demo.electrostore.pe` | Activa |
| Carlos Mendoza Torres | `carlos.mendoza@demo.electrostore.pe` | Activa |
| María Quispe Huamán | `maria.quispe@demo.electrostore.pe` | Inactiva |
| Jorge Salazar Rojas | `jorge.salazar@demo.electrostore.pe` | Activa |
| Ana Castillo Vega | `ana.castillo@demo.electrostore.pe` | Activa |

Las contraseñas demo **no se publican en el repositorio**; se entregan al evaluador por separado. El administrador **no** se crea con credenciales por defecto: define `ADMIN_EMAIL` y `ADMIN_PASSWORD` antes de ejecutar el seed. El seed es idempotente (usa `upsert` por email/SKU y no duplica pedidos demo).

## Documentación de la API (Swagger)

Con el backend en marcha, abre:

```text
http://localhost:4000/api-docs
```

Incluye todos los endpoints (auth, catálogo, carrito, favoritos, pedidos, direcciones, reseñas, promociones y admin), autenticación por cookie `es_session` **y Bearer Token** (botón **Authorize**), y los endpoints legacy `/api/productos` marcados como *deprecated* (sus escrituras requieren rol ADMIN). Los endpoints de escritura documentan la respuesta `ValidationError` (HTTP 400 con detalle por campo), los conflictos `409`, `401/403/404` y `500`; además se documentan los `GET` por ID de admin, el detalle de categoría/marca por slug, el CRUD de reseñas y `DELETE /api/admin/orders/:id` (solo ADMIN, 204). En Swagger UI puedes iniciar sesión para reutilizar la cookie o pegar el `token` en **Authorize** como `Bearer <token>`.

## Pruebas con Postman

Importa en Postman:

- `postman/ElectroStore-Neon.postman_collection.json`
- `postman/ElectroStore-Neon.postman_environment.json` (Local)
- `postman/ElectroStore-Neon-Render.postman_environment.json` (Render; reemplaza `baseUrl` por tu URL)

Selecciona el environment **ElectroStore-Neon - Local** y verifica `baseUrl` (`http://localhost:4000`). Ejecuta primero **Login admin** y **Login cliente**: los scripts guardan `tokenAdmin` y `tokenUsuario` como variables de colección y las peticiones protegidas envían `Authorization: Bearer {{tokenAdmin|tokenUsuario}}` (la cookie también queda en el cookie jar).

La carpeta **Casos SENATI (9)** agrupa las pruebas mínimas del proyecto, ejecutables con **Postman Runner** en orden:

1. Login admin OK (200, guarda `tokenAdmin`).
2. Login cliente OK (200, guarda `tokenUsuario`).
3. Login con contraseña incorrecta (401).
4. Crear producto sin token (401).
5. Crear producto con datos inválidos (400 + arreglo `errors`).
6. Crear reseña como usuario permitido (201).
7. Eliminar pedido como usuario sin permiso (403).
8. Obtener recurso inexistente (404).
9. Listar productos paginado con relaciones (200, valida `data`/`items` y `meta`).
10. Eliminar pedido como admin (204).

La carpeta **Validaciones SENATI (5)** verifica 5 negativas de `POST /api/admin/products` (todas 400): nombre demasiado corto, precio negativo, stock negativo, clave foránea inexistente y campo obligatorio ausente.

La carpeta **Validación de productos (5 negativas + 1 positiva)** conserva una batería previa con caso positivo (201) y limpieza. Todo requiere una base de datos migrada y sembrada; no se ejecutan migraciones ni seed automáticamente desde Postman.

## Despliegue en Render

El archivo `render.yaml` define un **único servicio web** (Node): Express sirve la API y el build de React en el mismo origen, por lo que la cookie `SameSite=Lax`/`Secure` funciona sin CORS cruzado.

1. Crea un **Web Service** conectado a tu repositorio de GitHub (Blueprint opcional con `render.yaml`).
2. Build: `npm ci && npm run build` · Start: `npm run start` · Health check: `/api/health`.
3. Define variables: `DATABASE_URL` (Neon con `sslmode=require`), `JWT_SECRET`, `APP_ORIGIN` y `PUBLIC_APP_URL` (URL pública del servicio), y opcionalmente `ADMIN_EMAIL`/`ADMIN_PASSWORD`.
4. **Plan Free:** `preDeployCommand` no está disponible en instancias gratuitas (requiere plan pago), por eso no se usa. Ejecuta las migraciones manualmente y con tu autorización antes del primer deploy: `DATABASE_URL=... npm run prisma:deploy`. Si prefieres migraciones automáticas por deploy, cambia el `buildCommand` a `npm ci && npm run build && npm run prisma:deploy`. `autoDeploy` está desactivado para que ningún push despliegue por sí solo.

## Notas

- **Neon está conectado** (`prisma migrate status` carga la configuración y detecta la base `neondb`), pero la migración `20260404000000_init` **aún no se aplica** porque se requiere autorización explícita. La base está vacía hasta ejecutar `npm run prisma:deploy` y `npm run prisma:seed`.
- El modelo `Proveedor` **no existe** en `schema.prisma`: `server/src/schemas/proveedor.schema.js` deja la validación lista para cuando se agregue el modelo, sin crear tablas ni rutas ficticias. Los "detalles de pedido" corresponden a `OrderItem` dentro de `Order`.
- No se ejecutaron migraciones, seed, `git push` ni despliegues sin autorización.
- El seed incluye productos de demostración con imágenes de Unsplash (URLs externas), 5 clientes, direcciones y 6 pedidos demo.
- Precios en soles peruanos (S/).
- Los endpoints legacy `/api/productos` se conservan por compatibilidad; la API recomendada es `/api/products`.
- Los listados paginados devuelven `items` (compatibilidad con el frontend), además de `data` y `meta { page, limit, total, totalPages }`.
