# ElectroStore-Neon — Documentación de la API

API REST de tienda de electrónica construida con Node.js 22+, Express 5, Prisma 7 y PostgreSQL (Neon). El frontend React consume `/api` y, en producción, Express sirve el build en el mismo origen.

## Arquitectura

```text
server/
  index.js            # entrada alternativa -> src/server.js
  src/
    app.js            # Express: middlewares, rutas, estáticos, Swagger
    server.js         # arranque HTTP (0.0.0.0, PORT)
    config/           # env, Prisma client, Swagger
    controllers/      # lógica por recurso
    routes/           # definición REST
    middlewares/      # auth (cookie + Bearer), roles, validación Zod, errores, rate limit
    schemas/          # esquemas Zod (crear / actualizar / query / params)
    utils/            # JWT, password, ApiError, asyncHandler
prisma/
  schema.prisma       # modelos y relaciones
  migrations/         # migración inicial
  seed.js             # datos demo idempotentes
postman/              # colección + environments Local y Render
docs/                 # esta documentación
```

## Autenticación y roles

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/admin/login` devuelven `{ ok, user, token }` y establecen la cookie HttpOnly `es_session`.
- Las rutas protegidas aceptan **cookie** o **`Authorization: Bearer <token>`**.
- Roles: `CUSTOMER` y `ADMIN`. `requireRole("ADMIN")` protege `/api/admin/**`.
- Un `CUSTOMER` puede crear reseñas y pedidos, pero recibe `403` en operaciones administrativas (por ejemplo `DELETE /api/admin/orders/:id`).
- El registro y la edición de perfil no permiten elevar privilegios (el rol siempre es `CUSTOMER`).

## Códigos de estado

| Código | Uso |
| --- | --- |
| 200 | Consulta o actualización correcta |
| 201 | Recurso creado |
| 204 | Eliminación correcta (sin cuerpo) |
| 400 | Validación Zod, JSON inválido, FK inexistente (`P2003`), longitud (`P2000`) |
| 401 | Sin token, token inválido o expirado |
| 403 | Rol insuficiente o recurso de otro usuario |
| 404 | Recurso inexistente (`P2025`) |
| 409 | Conflicto de unicidad (`P2002`) |
| 500 | Error inesperado |

Formato de error de validación:

```json
{
  "ok": false,
  "message": "Datos inválidos.",
  "errors": [{ "campo": "price", "mensaje": "El precio debe ser mayor a 0." }]
}
```

## Recursos

| Recurso | Rutas públicas | Rutas protegidas |
| --- | --- | --- |
| Productos | `GET /api/products` (filtros, paginación), `GET /api/products/featured`, `/offers`, `/:slug` | Admin: `GET/POST/PUT/PATCH/DELETE /api/admin/products[/:id]` |
| Categorías | `GET /api/categories`, `GET /api/categories/:slug` | Admin: `GET/POST/PUT/PATCH/DELETE /api/admin/categories[/:id]` |
| Marcas | `GET /api/brands`, `GET /api/brands/:slug` | Admin: `GET/POST/PUT/PATCH/DELETE /api/admin/brands[/:id]` |
| Clientes | — | Admin: `GET/POST/PUT /api/admin/customers[/:id]`, `PATCH /:id/toggle` |
| Pedidos | — | Cliente: `POST /api/orders`, `GET /api/orders/mine`, `GET /api/orders/:id`; Admin: `GET /api/admin/orders[/:id]`, `PATCH /:id/status`, `DELETE /:id` |
| Proveedores | No hay modelo en `schema.prisma`; validación lista en `proveedor.schema.js` | — |
| Reseñas | `GET /api/reviews?productId=`, `GET /api/reviews/:id` | `POST /api/reviews`, `PUT/PATCH /api/reviews/:id`, `DELETE /api/reviews/:id` (solo ADMIN para editar y eliminar) |
| Direcciones | — | `GET/POST/PUT/PATCH/DELETE /api/addresses[/:id]` |
| Carrito | — | `GET /api/cart`, `POST /items`, `PUT/PATCH /items/:itemId`, `DELETE /items/:itemId`, `DELETE /` |
| Detalles de pedido | `OrderItem` anidado en `Order` | Se gestionan dentro de pedidos |
| Inventario | — | Admin: `GET /api/admin/inventory`, `PATCH /:id/stock`, `GET /movements` |
| Promociones | `GET /api/promotions` | Admin: `GET/POST/PUT/PATCH/DELETE /api/admin/promotions[/:id]` |
| Contacto | `POST /api/contact` | — |

## Paginación y filtros

`GET /api/products` acepta `search`, `category`, `brand`, `minPrice`, `maxPrice`, `featured`, `offers`, `available`, `sort` (`newest`, `price_asc`, `price_desc`, `name`), `page` y `limit`. La respuesta incluye `items` (compatibilidad con el frontend), `data` y `meta`:

```json
{ "ok": true, "items": [], "data": [], "meta": { "page": 1, "limit": 12, "total": 0, "totalPages": 0 } }
```

## Swagger

Disponible en `/api-docs`. Usa **Authorize** con `Bearer <token>` o inicia sesión para reutilizar la cookie. Las rutas protegidas muestran candado.

## Postman

- `postman/ElectroStore-Neon.postman_collection.json`
- `postman/ElectroStore-Neon.postman_environment.json` (Local)
- `postman/ElectroStore-Neon-Render.postman_environment.json` (Render)

Para la evaluación ejecuta Proyecto-Final.postman_collection.json. Consulta la guía en ENTREGA.md.

## Base de datos

- `DATABASE_URL` en `.env` (no versionado).
- Migración pendiente de aplicar con autorización: `npm run prisma:deploy`.
- Datos demo idempotentes: `npm run prisma:seed` (5 clientes, categorías, marcas, productos, direcciones, pedidos y reseñas; no sobrescribe datos existentes).
