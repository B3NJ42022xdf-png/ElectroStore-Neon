# ElectroStore-Neon

Tienda electrónica full stack desarrollada con React + Vite, Node.js + Express, Prisma ORM 7 y PostgreSQL (Neon).

## Stack

- **Frontend:** React 19, Vite, React Router DOM, Axios, Lucide React, CSS responsive.
- **Backend:** Node.js, Express, arquitectura MVC (`server/src/controllers`, `routes`, `middlewares`, `config`, `utils`).
- **Base de datos:** PostgreSQL (Neon) con Prisma ORM 7 y `@prisma/adapter-pg`.
- **Seguridad:** bcrypt, JWT en cookie HttpOnly, validación básica, control de roles, rate limit en login, CORS configurado.

## Estructura

```text
prisma/                 # schema.prisma, seed.js, config Prisma 7
server/
  src/
    config/             # env, prisma client
    controllers/        # lógica MVC
    routes/             # rutas REST
    middlewares/        # auth, roles, errores, rate limit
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

Seed de datos de demostración (roles, categorías, marcas, productos). Para crear admin, define `ADMIN_EMAIL` y `ADMIN_PASSWORD` en el entorno antes de ejecutar:
```bash
npm run prisma:seed
```

Abrir Prisma Studio:
```bash
npm run prisma:studio
```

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
- JWT en cookie HttpOnly (`SameSite=Lax`, `Secure` en producción).
- Rate limit en endpoints de login/recuperación.
- Validación de entrada en controladores.
- Control de acceso por roles (`CUSTOMER`, `ADMIN`).
- No se exponen credenciales en frontend.
- No hay credenciales admin predeterminadas en código; el seed solo crea admin si se pasan `ADMIN_EMAIL` y `ADMIN_PASSWORD`.
- No se implementan pagos reales: el checkout es de demostración.

## Notas

- **No se aplicaron migraciones a Neon** en este entorno porque se requiere autorización y una `DATABASE_URL` válida.
- Si la BD no está conectada, la UI puede cargar pero las operaciones de datos fallarán hasta configurar Neon y ejecutar Prisma.
- El seed incluye productos de demostración con imágenes de Unsplash (URLs externas).
- Precios en soles peruanos (S/).
