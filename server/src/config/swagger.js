import { env } from "./env.js";

const servers = [
  { url: "/", description: "Mismo origen (localhost o Render)" },
  { url: `http://localhost:${env.port}`, description: "Local" },
];

if (env.publicAppUrl && !env.publicAppUrl.includes("localhost")) {
  servers.push({ url: env.publicAppUrl, description: "Producción (Render)" });
}

const jsonError = {
  description: "Error de la solicitud",
  content: {
    "application/json": {
      schema: { $ref: "#/components/schemas/Error" },
    },
  },
};

const auth = [{ cookieAuth: [] }, { bearerAuth: [] }];

export const swaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: "ElectroStore-Neon API",
    version: "1.0.0",
    description:
      "API REST de ElectroStore-Neon, tienda virtual de productos electrónicos. " +
      "Documentación de autenticación, catálogo, carrito, favoritos, pedidos, perfil y panel de administración.\n\n" +
      "**Autenticación:** el inicio de sesión establece una cookie HttpOnly `es_session` (JWT) y además devuelve el `token` en el cuerpo. " +
      "Puedes autenticarte de dos formas: (1) ejecutando `POST /api/auth/login` o `/api/auth/admin/login`, la cookie se enviará automáticamente; " +
      "(2) pulsando **Authorize** e ingresando `Bearer <token>`. Las rutas protegidas muestran el candado.",
    contact: { name: "ElectroStore-Neon" },
  },
  servers,
  tags: [
    { name: "Health", description: "Estado del servicio" },
    { name: "Auth", description: "Registro, sesión y perfil del cliente" },
    { name: "Catálogo", description: "Productos, categorías y marcas públicas" },
    { name: "Carrito", description: "Carrito de compras (requiere sesión)" },
    { name: "Favoritos", description: "Productos favoritos (requiere sesión)" },
    { name: "Pedidos", description: "Historial y creación de pedidos" },
    { name: "Direcciones", description: "Direcciones del cliente" },
    { name: "Reseñas", description: "Reseñas de productos" },
    { name: "Promociones", description: "Promociones vigentes" },
    { name: "Admin", description: "Panel de administración (rol ADMIN)" },
    { name: "Contacto", description: "Formulario de contacto" },
    { name: "Legacy", description: "Endpoints heredados de /api/productos (solo lectura pública)" },
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: "apiKey",
        in: "cookie",
        name: env.sessionCookieName,
        description: "Cookie de sesi��n (JWT). Se obtiene al iniciar sesi��n.",
      },
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Token JWT devuelto por /api/auth/login, /api/auth/admin/login o /api/auth/register. Formato: Bearer <token>.",
      },
    },
    schemas: {
      Error: {
        type: "object",
        properties: {
          ok: { type: "boolean", example: false },
          message: { type: "string", example: "Mensaje de error." },
        },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          firstName: { type: "string", example: "Lucía" },
          lastName: { type: "string", example: "Fernández Ramos" },
          email: { type: "string", example: "lucia.fernandez@demo.electrostore.pe" },
          phone: { type: "string", nullable: true, example: "987654321" },
          avatarUrl: { type: "string", nullable: true },
          role: { type: "string", enum: ["CUSTOMER", "ADMIN"], example: "CUSTOMER" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      Image: {
        type: "object",
        properties: {
          id: { type: "integer" },
          url: { type: "string" },
          altText: { type: "string", nullable: true },
          isPrimary: { type: "boolean" },
          sortOrder: { type: "integer" },
        },
      },
      Specification: {
        type: "object",
        properties: {
          id: { type: "integer" },
          key: { type: "string", example: "RAM" },
          value: { type: "string", example: "16 GB" },
          sortOrder: { type: "integer" },
        },
      },
      Category: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          name: { type: "string", example: "Laptops" },
          slug: { type: "string", example: "laptops" },
          description: { type: "string", nullable: true },
          imageUrl: { type: "string", nullable: true },
          isActive: { type: "boolean", example: true },
        },
      },
      Brand: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          name: { type: "string", example: "ASUS" },
          slug: { type: "string", example: "asus" },
          logoUrl: { type: "string", nullable: true },
          isActive: { type: "boolean", example: true },
        },
      },
      Product: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          name: { type: "string", example: "Laptop ASUS Vivobook 15" },
          slug: { type: "string", example: "laptop-asus-vivobook-15" },
          description: { type: "string" },
          price: { type: "number", example: 2899 },
          discountPrice: { type: "number", nullable: true, example: 2599 },
          stock: { type: "integer", example: 12 },
          sku: { type: "string", example: "ASU-VIVO15" },
          isFeatured: { type: "boolean" },
          isActive: { type: "boolean" },
          category: { $ref: "#/components/schemas/Category" },
          brand: { $ref: "#/components/schemas/Brand" },
          images: { type: "array", items: { $ref: "#/components/schemas/Image" } },
          specifications: { type: "array", items: { $ref: "#/components/schemas/Specification" } },
        },
      },
      CartItem: {
        type: "object",
        properties: {
          id: { type: "integer" },
          productId: { type: "integer" },
          quantity: { type: "integer", example: 1 },
          product: { $ref: "#/components/schemas/Product" },
        },
      },
      Cart: {
        type: "object",
        properties: {
          id: { type: "integer" },
          userId: { type: "integer" },
          items: { type: "array", items: { $ref: "#/components/schemas/CartItem" } },
        },
      },
      Address: {
        type: "object",
        properties: {
          id: { type: "integer" },
          label: { type: "string", nullable: true, example: "Casa" },
          recipient: { type: "string", example: "Lucía Fernández Ramos" },
          phone: { type: "string", example: "987654321" },
          line1: { type: "string", example: "Av. Javier Prado 123" },
          line2: { type: "string", nullable: true },
          city: { type: "string", example: "Lima" },
          state: { type: "string", example: "Lima" },
          postalCode: { type: "string", nullable: true },
          country: { type: "string", example: "Perú" },
          reference: { type: "string", nullable: true },
          isDefault: { type: "boolean" },
        },
      },
      OrderItem: {
        type: "object",
        properties: {
          id: { type: "integer" },
          productId: { type: "integer" },
          productName: { type: "string" },
          unitPrice: { type: "number" },
          quantity: { type: "integer" },
          lineTotal: { type: "number" },
        },
      },
      Order: {
        type: "object",
        properties: {
          id: { type: "integer" },
          orderNumber: { type: "string", example: "ES-20260115-ABCDE" },
          status: {
            type: "string",
            enum: ["PENDIENTE", "PAGADO", "PREPARANDO", "ENVIADO", "ENTREGADO", "CANCELADO"],
          },
          paymentStatus: {
            type: "string",
            enum: ["PENDIENTE", "DEMO_CONFIRMADO", "FALLIDO", "REEMBOLSADO"],
          },
          subtotal: { type: "number" },
          discountTotal: { type: "number" },
          shippingTotal: { type: "number" },
          total: { type: "number" },
          currency: { type: "string", example: "PEN" },
          items: { type: "array", items: { $ref: "#/components/schemas/OrderItem" } },
          address: { $ref: "#/components/schemas/Address" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      Promotion: {
        type: "object",
        properties: {
          id: { type: "integer" },
          name: { type: "string" },
          description: { type: "string", nullable: true },
          type: { type: "string", enum: ["PORCENTAJE", "MONTO_FIJO"] },
          value: { type: "number" },
          startsAt: { type: "string", format: "date-time" },
          endsAt: { type: "string", format: "date-time" },
          isActive: { type: "boolean" },
          bannerUrl: { type: "string", nullable: true },
        },
      },
      RegisterInput: {
        type: "object",
        required: ["firstName", "lastName", "email", "password"],
        properties: {
          firstName: { type: "string", example: "Lucía" },
          lastName: { type: "string", example: "Fernández Ramos" },
          email: { type: "string", example: "nuevo.cliente@demo.electrostore.pe" },
          password: { type: "string", minLength: 8, example: "********" },
          phone: { type: "string", example: "987654321" },
        },
      },
      LoginInput: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", example: "lucia.fernandez@demo.electrostore.pe" },
          password: { type: "string", example: "********" },
        },
      },
      ProductInput: {
        type: "object",
        required: ["nombre", "descripcion", "precio", "stock", "categoria", "imagen"],
        properties: {
          nombre: { type: "string", example: "Laptop ASUS Vivobook 15" },
          descripcion: { type: "string", example: "Laptop versátil para estudio y trabajo." },
          precio: { type: "number", example: 2599.99 },
          stock: { type: "integer", example: 10 },
          categoria: { type: "string", example: "Laptops" },
          imagen: { type: "string", example: "https://example.com/laptop.jpg" },
        },
      },
      AdminProductInput: {
        type: "object",
        required: ["name", "description", "price", "sku", "categoryId", "brandId"],
        properties: {
          name: { type: "string", example: "Laptop ASUS Vivobook 15" },
          description: { type: "string", example: "Laptop versátil para estudio y trabajo." },
          price: { type: "number", example: 2899 },
          discountPrice: { type: "number", nullable: true, example: 2599 },
          stock: { type: "integer", example: 12 },
          sku: { type: "string", example: "ASU-VIVO15" },
          categoryId: { type: "integer", example: 1 },
          brandId: { type: "integer", example: 1 },
          isFeatured: { type: "boolean", example: true },
          isActive: { type: "boolean", example: true },
          images: {
            type: "array",
            items: {
              type: "object",
              properties: {
                url: { type: "string" },
                altText: { type: "string" },
                isPrimary: { type: "boolean" },
              },
            },
          },
          specifications: {
            type: "array",
            items: {
              type: "object",
              properties: { key: { type: "string" }, value: { type: "string" } },
            },
          },
        },
      },
    },
    responses: {
      Unauthorized: { description: "No autenticado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
      Forbidden: { description: "Sin permisos", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
      NotFound: { description: "No encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
      BadRequest: { description: "Solicitud inválida", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
    },
  },
  paths: {
    "/api/health": {
      get: {
        tags: ["Health"],
        summary: "Estado del servicio",
        responses: { 200: { description: "Servicio activo" } },
      },
    },

    "/api/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Registrar cliente",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/RegisterInput" } } } },
        responses: {
          201: { description: "Cliente registrado (establece cookie de sesión)" },
          409: jsonError,
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Iniciar sesión como cliente",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/LoginInput" } } } },
        responses: {
          200: { description: "Sesión iniciada (establece cookie de sesión)" },
          401: jsonError,
          429: jsonError,
        },
      },
    },
    "/api/auth/admin/login": {
      post: {
        tags: ["Auth"],
        summary: "Iniciar sesión como administrador",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/LoginInput" } } } },
        responses: {
          200: { description: "Sesión administrativa iniciada" },
          401: jsonError,
          403: jsonError,
          429: jsonError,
        },
      },
    },
    "/api/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Cerrar sesión",
        responses: { 200: { description: "Sesión cerrada" } },
      },
    },
    "/api/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Perfil de la sesión actual",
        security: auth,
        responses: {
          200: { description: "Usuario autenticado", content: { "application/json": { schema: { type: "object", properties: { ok: { type: "boolean" }, user: { $ref: "#/components/schemas/User" } } } } } },
          401: jsonError,
        },
      },
    },
    "/api/auth/profile": {
      put: {
        tags: ["Auth"],
        summary: "Actualizar perfil",
        security: auth,
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  firstName: { type: "string" },
                  lastName: { type: "string" },
                  phone: { type: "string" },
                  avatarUrl: { type: "string" },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Perfil actualizado" }, 401: jsonError },
      },
    },
    "/api/auth/password": {
      put: {
        tags: ["Auth"],
        summary: "Cambiar contraseña",
        security: auth,
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["currentPassword", "newPassword"],
                properties: {
                  currentPassword: { type: "string" },
                  newPassword: { type: "string", minLength: 8 },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Contraseña actualizada" }, 400: jsonError, 401: jsonError },
      },
    },
    "/api/auth/forgot-password": {
      post: {
        tags: ["Auth"],
        summary: "Solicitar recuperación de contraseña",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { type: "object", required: ["email"], properties: { email: { type: "string" } } } } },
        },
        responses: { 200: { description: "Solicitud registrada (no revela si el correo existe)" }, 429: jsonError },
      },
    },
    "/api/auth/reset-password": {
      post: {
        tags: ["Auth"],
        summary: "Restablecer contraseña con token",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["token", "password"],
                properties: { token: { type: "string" }, password: { type: "string", minLength: 8 } },
              },
            },
          },
        },
        responses: { 200: { description: "Contraseña restablecida" }, 400: jsonError },
      },
    },

    "/api/products": {
      get: {
        tags: ["Catálogo"],
        summary: "Listar productos con filtros",
        parameters: [
          { in: "query", name: "search", schema: { type: "string" } },
          { in: "query", name: "category", schema: { type: "string" }, description: "Slug de categoría" },
          { in: "query", name: "brand", schema: { type: "string" }, description: "Slug de marca" },
          { in: "query", name: "minPrice", schema: { type: "number" } },
          { in: "query", name: "maxPrice", schema: { type: "number" } },
          { in: "query", name: "featured", schema: { type: "boolean" } },
          { in: "query", name: "offers", schema: { type: "boolean" } },
          { in: "query", name: "sort", schema: { type: "string", enum: ["newest", "price_asc", "price_desc", "name"] } },
          { in: "query", name: "page", schema: { type: "integer", default: 1 } },
          { in: "query", name: "limit", schema: { type: "integer", default: 12 } },
        ],
        responses: {
          200: {
            description: "Lista paginada",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    ok: { type: "boolean" },
                    items: { type: "array", items: { $ref: "#/components/schemas/Product" } },
                    total: { type: "integer" },
                    page: { type: "integer" },
                    pages: { type: "integer" },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/api/products/featured": {
      get: {
        tags: ["Catálogo"],
        summary: "Productos destacados",
        responses: { 200: { description: "Lista de destacados" } },
      },
    },
    "/api/products/offers": {
      get: {
        tags: ["Catálogo"],
        summary: "Productos en oferta",
        responses: { 200: { description: "Lista de ofertas" } },
      },
    },
    "/api/products/{slug}": {
      get: {
        tags: ["Catálogo"],
        summary: "Detalle de producto por slug o id",
        parameters: [{ in: "path", name: "slug", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Producto con reseñas", content: { "application/json": { schema: { type: "object", properties: { ok: { type: "boolean" }, product: { $ref: "#/components/schemas/Product" } } } } } },
          404: jsonError,
        },
      },
    },
    "/api/categories": {
      get: { tags: ["Catálogo"], summary: "Listar categorías activas", responses: { 200: { description: "Categorías" } } },
    },
    "/api/brands": {
      get: { tags: ["Catálogo"], summary: "Listar marcas activas", responses: { 200: { description: "Marcas" } } },
    },

    "/api/cart": {
      get: {
        tags: ["Carrito"],
        summary: "Obtener carrito actual",
        security: auth,
        responses: {
          200: { description: "Carrito", content: { "application/json": { schema: { type: "object", properties: { ok: { type: "boolean" }, cart: { $ref: "#/components/schemas/Cart" } } } } } },
          401: jsonError,
        },
      },
      delete: { tags: ["Carrito"], summary: "Vaciar carrito", security: auth, responses: { 200: { description: "Carrito vaciado" }, 401: jsonError } },
    },
    "/api/cart/items": {
      post: {
        tags: ["Carrito"],
        summary: "Agregar producto al carrito",
        security: auth,
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["productId"],
                properties: { productId: { type: "integer", example: 1 }, quantity: { type: "integer", default: 1 } },
              },
            },
          },
        },
        responses: { 200: { description: "Carrito actualizado" }, 400: jsonError, 404: jsonError },
      },
    },
    "/api/cart/items/{itemId}": {
      put: {
        tags: ["Carrito"],
        summary: "Actualizar cantidad de un ítem",
        security: auth,
        parameters: [{ in: "path", name: "itemId", required: true, schema: { type: "integer" } }],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["quantity"], properties: { quantity: { type: "integer" } } } } } },
        responses: { 200: { description: "Carrito actualizado" }, 400: jsonError, 404: jsonError },
      },
      delete: {
        tags: ["Carrito"],
        summary: "Eliminar ítem del carrito",
        security: auth,
        parameters: [{ in: "path", name: "itemId", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Carrito actualizado" }, 404: jsonError },
      },
    },

    "/api/favorites": {
      get: { tags: ["Favoritos"], summary: "Listar favoritos", security: auth, responses: { 200: { description: "Favoritos" }, 401: jsonError } },
    },
    "/api/favorites/toggle": {
      post: {
        tags: ["Favoritos"],
        summary: "Agregar/quitar producto de favoritos",
        security: auth,
        requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["productId"], properties: { productId: { type: "integer" } } } } } },
        responses: { 200: { description: "Estado actualizado (liked true/false)" }, 404: jsonError },
      },
    },

    "/api/orders": {
      post: {
        tags: ["Pedidos"],
        summary: "Crear pedido desde el carrito (checkout demo)",
        security: auth,
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { addressId: { type: "integer", nullable: true }, notes: { type: "string", nullable: true } },
              },
            },
          },
        },
        responses: {
          201: { description: "Pedido creado", content: { "application/json": { schema: { type: "object", properties: { ok: { type: "boolean" }, order: { $ref: "#/components/schemas/Order" } } } } } },
          400: jsonError,
          401: jsonError,
        },
      },
    },
    "/api/orders/mine": {
      get: {
        tags: ["Pedidos"],
        summary: "Historial de pedidos del cliente",
        security: auth,
        responses: {
          200: { description: "Pedidos", content: { "application/json": { schema: { type: "object", properties: { ok: { type: "boolean" }, items: { type: "array", items: { $ref: "#/components/schemas/Order" } } } } } } },
          401: jsonError,
        },
      },
    },
    "/api/orders/{id}": {
      get: {
        tags: ["Pedidos"],
        summary: "Detalle de un pedido propio",
        security: auth,
        parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Pedido" }, 404: jsonError },
      },
    },

    "/api/addresses": {
      get: { tags: ["Direcciones"], summary: "Listar direcciones", security: auth, responses: { 200: { description: "Direcciones" }, 401: jsonError } },
      post: {
        tags: ["Direcciones"],
        summary: "Crear dirección",
        security: auth,
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/Address" } } } },
        responses: { 201: { description: "Dirección creada" }, 400: jsonError },
      },
    },
    "/api/addresses/{id}": {
      put: {
        tags: ["Direcciones"],
        summary: "Actualizar dirección",
        security: auth,
        parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
        requestBody: { content: { "application/json": { schema: { $ref: "#/components/schemas/Address" } } } },
        responses: { 200: { description: "Dirección actualizada" }, 404: jsonError },
      },
      delete: {
        tags: ["Direcciones"],
        summary: "Eliminar dirección",
        security: auth,
        parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Dirección eliminada" }, 404: jsonError },
      },
    },

    "/api/reviews": {
      post: {
        tags: ["Reseñas"],
        summary: "Crear reseña de un producto",
        security: auth,
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["productId", "rating"],
                properties: { productId: { type: "integer" }, rating: { type: "integer", minimum: 1, maximum: 5 }, comment: { type: "string" } },
              },
            },
          },
        },
        responses: { 201: { description: "Reseña registrada" }, 400: jsonError, 404: jsonError },
      },
    },

    "/api/promotions": {
      get: { tags: ["Promociones"], summary: "Promociones vigentes", responses: { 200: { description: "Promociones activas" } } },
    },

    "/api/contact": {
      post: {
        tags: ["Contacto"],
        summary: "Enviar mensaje de contacto",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "message"],
                properties: { name: { type: "string" }, email: { type: "string" }, subject: { type: "string" }, message: { type: "string" } },
              },
            },
          },
        },
        responses: { 200: { description: "Mensaje recibido" }, 400: jsonError },
      },
    },

    "/api/admin/dashboard": {
      get: { tags: ["Admin"], summary: "Indicadores del dashboard", security: auth, responses: { 200: { description: "Estadísticas" }, 401: jsonError, 403: jsonError } },
    },
    "/api/admin/products": {
      get: { tags: ["Admin"], summary: "Listar productos (admin)", security: auth, parameters: [{ in: "query", name: "search", schema: { type: "string" } }, { in: "query", name: "page", schema: { type: "integer" } }, { in: "query", name: "limit", schema: { type: "integer" } }], responses: { 200: { description: "Productos" } } },
      post: {
        tags: ["Admin"],
        summary: "Crear producto",
        security: auth,
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/AdminProductInput" } } } },
        responses: { 201: { description: "Producto creado" }, 400: jsonError },
      },
    },
    "/api/admin/products/{id}": {
      put: { tags: ["Admin"], summary: "Actualizar producto", security: auth, parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }], requestBody: { content: { "application/json": { schema: { $ref: "#/components/schemas/AdminProductInput" } } } }, responses: { 200: { description: "Producto actualizado" }, 404: jsonError } },
      delete: { tags: ["Admin"], summary: "Eliminar producto", security: auth, parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Producto eliminado" }, 400: jsonError } },
    },
    "/api/admin/categories": {
      get: { tags: ["Admin"], summary: "Listar categorías (admin)", security: auth, responses: { 200: { description: "Categorías" } } },
      post: { tags: ["Admin"], summary: "Crear categoría", security: auth, requestBody: { content: { "application/json": { schema: { $ref: "#/components/schemas/Category" } } } }, responses: { 201: { description: "Categoría creada" } } },
    },
    "/api/admin/categories/{id}": {
      put: { tags: ["Admin"], summary: "Actualizar categoría", security: auth, parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }], requestBody: { content: { "application/json": { schema: { $ref: "#/components/schemas/Category" } } } }, responses: { 200: { description: "Categoría actualizada" } } },
      delete: { tags: ["Admin"], summary: "Eliminar categoría", security: auth, parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Categoría eliminada" }, 400: jsonError } },
    },
    "/api/admin/brands": {
      get: { tags: ["Admin"], summary: "Listar marcas (admin)", security: auth, responses: { 200: { description: "Marcas" } } },
      post: { tags: ["Admin"], summary: "Crear marca", security: auth, requestBody: { content: { "application/json": { schema: { $ref: "#/components/schemas/Brand" } } } }, responses: { 201: { description: "Marca creada" } } },
    },
    "/api/admin/brands/{id}": {
      put: { tags: ["Admin"], summary: "Actualizar marca", security: auth, parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }], requestBody: { content: { "application/json": { schema: { $ref: "#/components/schemas/Brand" } } } }, responses: { 200: { description: "Marca actualizada" } } },
      delete: { tags: ["Admin"], summary: "Eliminar marca", security: auth, parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Marca eliminada" }, 400: jsonError } },
    },
    "/api/admin/customers": {
      get: { tags: ["Admin"], summary: "Listar clientes", security: auth, responses: { 200: { description: "Clientes" } } },
      post: {
        tags: ["Admin"],
        summary: "Crear cliente",
        security: auth,
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["firstName", "lastName", "email", "password"],
                properties: {
                  firstName: { type: "string" },
                  lastName: { type: "string" },
                  email: { type: "string" },
                  phone: { type: "string" },
                  password: { type: "string", minLength: 8 },
                  isActive: { type: "boolean" },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Cliente creado" }, 409: jsonError },
      },
    },
    "/api/admin/customers/{id}": {
      get: { tags: ["Admin"], summary: "Obtener cliente", security: auth, parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Cliente" }, 404: jsonError } },
      put: { tags: ["Admin"], summary: "Actualizar cliente", security: auth, parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }], requestBody: { content: { "application/json": { schema: { type: "object", properties: { firstName: { type: "string" }, lastName: { type: "string" }, email: { type: "string" }, phone: { type: "string" }, password: { type: "string" }, isActive: { type: "boolean" } } } } } }, responses: { 200: { description: "Cliente actualizado" }, 404: jsonError } },
    },
    "/api/admin/customers/{id}/toggle": {
      patch: { tags: ["Admin"], summary: "Activar/desactivar cliente", security: auth, parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Estado actualizado" }, 400: jsonError } },
    },
    "/api/admin/orders": {
      get: { tags: ["Admin"], summary: "Listar pedidos", security: auth, responses: { 200: { description: "Pedidos" } } },
    },
    "/api/admin/orders/{id}/status": {
      patch: {
        tags: ["Admin"],
        summary: "Actualizar estado de pedido",
        security: auth,
        parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["status"], properties: { status: { type: "string", enum: ["PENDIENTE", "PAGADO", "PREPARANDO", "ENVIADO", "ENTREGADO", "CANCELADO"] } } } } } },
        responses: { 200: { description: "Estado actualizado" }, 400: jsonError },
      },
    },
    "/api/admin/promotions": {
      get: { tags: ["Admin"], summary: "Listar promociones", security: auth, responses: { 200: { description: "Promociones" } } },
      post: { tags: ["Admin"], summary: "Crear promoción", security: auth, requestBody: { content: { "application/json": { schema: { $ref: "#/components/schemas/Promotion" } } } }, responses: { 201: { description: "Promoción creada" } } },
    },
    "/api/admin/promotions/{id}": {
      put: { tags: ["Admin"], summary: "Actualizar promoción", security: auth, parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }], requestBody: { content: { "application/json": { schema: { $ref: "#/components/schemas/Promotion" } } } }, responses: { 200: { description: "Promoción actualizada" } } },
      delete: { tags: ["Admin"], summary: "Eliminar promoción", security: auth, parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Promoción eliminada" } } },
    },
    "/api/admin/inventory": {
      get: { tags: ["Admin"], summary: "Inventario de productos", security: auth, responses: { 200: { description: "Inventario" } } },
    },
    "/api/admin/inventory/{id}/stock": {
      patch: {
        tags: ["Admin"],
        summary: "Ajustar stock de un producto",
        security: auth,
        parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["stock"], properties: { stock: { type: "integer" }, reason: { type: "string" } } } } } },
        responses: { 200: { description: "Stock actualizado" }, 400: jsonError },
      },
    },
    "/api/admin/inventory/movements": {
      get: { tags: ["Admin"], summary: "Movimientos de inventario", security: auth, responses: { 200: { description: "Movimientos" } } },
    },
    "/api/admin/reports": {
      get: { tags: ["Admin"], summary: "Reportes de ventas", security: auth, responses: { 200: { description: "Reporte" } } },
    },
    "/api/admin/config": {
      get: { tags: ["Admin"], summary: "Obtener configuración de tienda", security: auth, responses: { 200: { description: "Configuración" } } },
      put: { tags: ["Admin"], summary: "Actualizar configuración de tienda", security: auth, requestBody: { content: { "application/json": { schema: { type: "object" } } } }, responses: { 200: { description: "Configuración actualizada" } } },
    },

    "/api/productos": {
      get: { tags: ["Legacy"], summary: "Listar productos (legacy)", deprecated: true, responses: { 200: { description: "Lista de productos en formato legacy" } } },
      post: {
        tags: ["Legacy"],
        summary: "Crear producto (legacy, solo ADMIN)",
        deprecated: true,
        security: auth,
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/ProductInput" } } } },
        responses: { 201: { description: "Producto creado" }, 400: jsonError, 401: jsonError, 403: jsonError },
      },
    },
    "/api/productos/{id}": {
      get: { tags: ["Legacy"], summary: "Obtener producto por ID (legacy)", deprecated: true, parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Producto" }, 404: jsonError } },
      put: {
        tags: ["Legacy"],
        summary: "Actualizar producto (legacy, solo ADMIN)",
        deprecated: true,
        security: auth,
        parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/ProductInput" } } } },
        responses: { 200: { description: "Producto actualizado" }, 401: jsonError, 403: jsonError },
      },
      delete: {
        tags: ["Legacy"],
        summary: "Eliminar producto (legacy, solo ADMIN)",
        deprecated: true,
        security: auth,
        parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Producto eliminado" }, 401: jsonError, 403: jsonError },
      },
    },
  },
};

// ============================================================================
// Aumento de documentación: validación con Zod, seguridad y CRUD completo
// ============================================================================
const responseRef = (name) => ({ $ref: `#/components/responses/${name}` });
const schemaRef = (name) => ({ $ref: `#/components/schemas/${name}` });
const idParam = { in: "path", name: "id", required: true, schema: { type: "integer", minimum: 1 } };
const slugParam = { in: "path", name: "slug", required: true, schema: { type: "string" } };

swaggerSpec.components.schemas.ValidationError = {
  type: "object",
  properties: {
    ok: { type: "boolean", example: false },
    message: { type: "string", example: "Datos inválidos." },
    errors: {
      type: "array",
      items: {
        type: "object",
        properties: {
          campo: { type: "string", example: "price" },
          mensaje: { type: "string", example: "El precio debe ser mayor que cero." },
        },
      },
    },
  },
};

swaggerSpec.components.schemas.Error.example = { ok: false, message: "Mensaje de error." };

swaggerSpec.components.schemas.AdminProductInput.example = {
  name: "Laptop ASUS Vivobook 15",
  description: "Laptop versátil para estudio y trabajo.",
  price: 2899,
  discountPrice: 2599,
  stock: 12,
  sku: "ASU-VIVO15",
  categoryId: 1,
  brandId: 1,
  isFeatured: true,
  isActive: true,
  images: [{ url: "https://example.com/laptop.jpg", altText: "Laptop ASUS", isPrimary: true }],
  specifications: [{ key: "RAM", value: "16 GB" }, { key: "Almacenamiento", value: "512 GB SSD" }],
};

swaggerSpec.components.responses.ValidationError = {
  description: "Datos inválidos (validación de esquema con Zod). El detalle indica el campo y el mensaje.",
  content: { "application/json": { schema: schemaRef("ValidationError") } },
};
swaggerSpec.components.responses.Conflict = {
  description: "Conflicto: el recurso ya existe o viola una restricción única.",
  content: { "application/json": { schema: schemaRef("Error") } },
};
swaggerSpec.components.responses.ServerError = {
  description: "Error interno del servidor.",
  content: { "application/json": { schema: schemaRef("Error") } },
};

// Nuevos endpoints (GET por ID, reseñas y detalle por slug)
const addOperation = (pathKey, method, operation) => {
  swaggerSpec.paths[pathKey] = swaggerSpec.paths[pathKey] || {};
  if (!swaggerSpec.paths[pathKey][method]) swaggerSpec.paths[pathKey][method] = operation;
};

addOperation("/api/admin/products/{id}", "get", {
  tags: ["Admin"],
  summary: "Obtener producto por ID (admin)",
  security: auth,
  parameters: [idParam],
  responses: { 200: { description: "Producto" }, 404: responseRef("NotFound") },
});

addOperation("/api/admin/categories/{id}", "get", {
  tags: ["Admin"],
  summary: "Obtener categoría por ID (admin)",
  security: auth,
  parameters: [idParam],
  responses: { 200: { description: "Categoría" }, 404: responseRef("NotFound") },
});

addOperation("/api/admin/brands/{id}", "get", {
  tags: ["Admin"],
  summary: "Obtener marca por ID (admin)",
  security: auth,
  parameters: [idParam],
  responses: { 200: { description: "Marca" }, 404: responseRef("NotFound") },
});

addOperation("/api/admin/promotions/{id}", "get", {
  tags: ["Admin"],
  summary: "Obtener promoción por ID (admin)",
  security: auth,
  parameters: [idParam],
  responses: { 200: { description: "Promoción" }, 404: responseRef("NotFound") },
});

addOperation("/api/admin/orders/{id}", "get", {
  tags: ["Admin"],
  summary: "Obtener pedido por ID (admin)",
  security: auth,
  parameters: [idParam],
  responses: { 200: { description: "Pedido" }, 404: responseRef("NotFound") },
});

addOperation("/api/admin/orders/{id}", "delete", {
  tags: ["Admin"],
  summary: "Eliminar pedido (solo ADMIN)",
  description: "Elimina un pedido cancelado y sus detalles. Un usuario CUSTOMER recibe 403.",
  security: auth,
  parameters: [idParam],
  responses: {
    204: { description: "Pedido eliminado (sin contenido)" },
    401: responseRef("Unauthorized"),
    403: responseRef("Forbidden"),
    404: responseRef("NotFound"),
  },
});

addOperation("/api/addresses/{id}", "get", {
  tags: ["Direcciones"],
  summary: "Obtener dirección por ID",
  security: auth,
  parameters: [idParam],
  responses: { 200: { description: "Dirección" }, 401: responseRef("Unauthorized"), 404: responseRef("NotFound") },
});

addOperation("/api/categories/{slug}", "get", {
  tags: ["Catálogo"],
  summary: "Detalle de categoría por slug",
  parameters: [slugParam],
  responses: { 200: { description: "Categoría" }, 404: responseRef("NotFound") },
});

addOperation("/api/brands/{slug}", "get", {
  tags: ["Catálogo"],
  summary: "Detalle de marca por slug",
  parameters: [slugParam],
  responses: { 200: { description: "Marca" }, 404: responseRef("NotFound") },
});

addOperation("/api/reviews", "get", {
  tags: ["Reseñas"],
  summary: "Listar reseñas",
  parameters: [{ in: "query", name: "productId", schema: { type: "integer", minimum: 1 } }],
  responses: { 200: { description: "Reseñas" }, 400: responseRef("ValidationError") },
});

addOperation("/api/reviews", "post", {
  tags: ["Reseñas"],
  summary: "Crear la reseña del usuario para un producto",
  security: auth,
  requestBody: {
    required: true,
    content: {
      "application/json": {
        schema: {
          type: "object",
          required: ["productId", "rating"],
          properties: {
            productId: { type: "integer", example: 1 },
            rating: { type: "integer", minimum: 1, maximum: 5, example: 5 },
            comment: { type: "string", nullable: true, example: "Excelente rendimiento." },
          },
        },
      },
    },
  },
  responses: {
    201: { description: "Reseña registrada" },
    400: responseRef("ValidationError"),
    401: responseRef("Unauthorized"),
    404: responseRef("NotFound"),
  },
});

addOperation("/api/reviews/{id}", "get", {
  tags: ["Reseñas"],
  summary: "Obtener reseña por ID",
  parameters: [idParam],
  responses: { 200: { description: "Reseña" }, 404: responseRef("NotFound") },
});

addOperation("/api/reviews/{id}", "put", {
  tags: ["Reseñas"],
  summary: "Actualizar reseña (solo ADMIN)",
  security: auth,
  parameters: [idParam],
  requestBody: {
    required: true,
    content: {
      "application/json": {
        schema: {
          type: "object",
          properties: {
            rating: { type: "integer", minimum: 1, maximum: 5, example: 4 },
            comment: { type: "string", nullable: true, example: "Actualizo mi opinión." },
          },
        },
      },
    },
  },
  responses: {
    200: { description: "Reseña actualizada" },
    400: responseRef("ValidationError"),
    401: responseRef("Unauthorized"),
    403: responseRef("Forbidden"),
    404: responseRef("NotFound"),
  },
});

addOperation("/api/reviews/{id}", "patch", {
  tags: ["Reseñas"],
  summary: "Actualizar parcialmente una reseña (solo ADMIN)",
  security: auth,
  parameters: [idParam],
  requestBody: {
    required: true,
    content: {
      "application/json": {
        schema: {
          type: "object",
          properties: {
            rating: { type: "integer", minimum: 1, maximum: 5, example: 3 },
            comment: { type: "string", nullable: true },
          },
        },
      },
    },
  },
  responses: {
    200: { description: "Reseña actualizada" },
    400: responseRef("ValidationError"),
    401: responseRef("Unauthorized"),
    403: responseRef("Forbidden"),
    404: responseRef("NotFound"),
  },
});

addOperation("/api/reviews/{id}", "delete", {
  tags: ["Reseñas"],
  summary: "Eliminar reseña (solo ADMIN)",
  security: auth,
  parameters: [idParam],
  responses: {
    204: { description: "Reseña eliminada (sin contenido)" },
    401: responseRef("Unauthorized"),
    403: responseRef("Forbidden"),
    404: responseRef("NotFound"),
  },
});

// Documenta PATCH reutilizando la operación PUT en recursos que lo admiten
for (const [pathKey, methods] of Object.entries(swaggerSpec.paths)) {
  const clonePatch =
    (pathKey.startsWith("/api/admin") || pathKey.startsWith("/api/addresses")) &&
    methods.put &&
    !methods.patch;
  if (clonePatch) {
    methods.patch = {
      ...JSON.parse(JSON.stringify(methods.put)),
      summary: `${methods.put.summary || "Actualizar"} (parcial)`,
    };
  }
}

// Reglas transversales: seguridad, 401/403/404, 409 y validación 400 + 500
for (const [pathKey, methods] of Object.entries(swaggerSpec.paths)) {
  const isAdmin = pathKey.startsWith("/api/admin");
  const isLegacy = pathKey.startsWith("/api/productos");
  for (const [method, operation] of Object.entries(methods)) {
    if (typeof operation !== "object" || operation === null) continue;
    operation.responses = operation.responses || {};

    if (isAdmin) {
      operation.security = auth;
    }
    const hasAuth =
      Array.isArray(operation.security) && operation.security.length > 0;
    if (hasAuth && !operation.responses["401"]) {
      operation.responses["401"] = responseRef("Unauthorized");
    }
    if (isAdmin && !operation.responses["403"]) {
      operation.responses["403"] = responseRef("Forbidden");
    }

    if (["put", "patch", "delete"].includes(method) && !isLegacy) {
      const hasIdParam = (operation.parameters || []).some(
        (p) => p.in === "path" && (p.name === "id" || p.name === "itemId")
      );
      if (hasIdParam && !operation.responses["404"]) {
        operation.responses["404"] = responseRef("NotFound");
      }
    }

    if (!isLegacy && operation.requestBody && ["post", "put", "patch"].includes(method)) {
      operation.responses["400"] = responseRef("ValidationError");
      operation.responses["500"] = responseRef("ServerError");
    }
  }
}

// Respuesta 400 por validación de query en el catálogo público
const publicProductList = swaggerSpec.paths["/api/products"]?.get;
if (publicProductList) {
  publicProductList.responses["400"] = responseRef("ValidationError");
}

// DELETE sin cuerpo (204) en recursos administrativos, direcciones y reseñas
for (const [pathKey, methods] of Object.entries(swaggerSpec.paths)) {
  const deleteOp = methods.delete;
  if (!deleteOp || typeof deleteOp !== "object") continue;
  const usesNoContent =
    pathKey.startsWith("/api/admin") ||
    pathKey.startsWith("/api/addresses") ||
    pathKey.startsWith("/api/reviews");
  if (usesNoContent) {
    delete deleteOp.responses["200"];
    deleteOp.responses["204"] = { description: "Eliminado correctamente (sin contenido)" };
  }
}

// Conflictos por restricciones únicas
const addConflict = (pathKey, method) => {
  const operation = swaggerSpec.paths[pathKey]?.[method];
  if (operation) operation.responses["409"] = responseRef("Conflict");
};
addConflict("/api/auth/register", "post");
addConflict("/api/admin/customers", "post");
addConflict("/api/admin/customers/{id}", "put");
addConflict("/api/admin/products", "post");
addConflict("/api/admin/products/{id}", "put");
addConflict("/api/admin/categories", "post");
addConflict("/api/admin/categories/{id}", "put");
addConflict("/api/admin/brands", "post");
addConflict("/api/admin/brands/{id}", "put");

// =====================================================================
// Completar documentación para evaluación: tablas, ejemplos y respuestas
// =====================================================================

const schemas = swaggerSpec.components.schemas;
const reusableResponses = swaggerSpec.components.responses;

// 1) Tablas/modelos que faltaban en la especificación
schemas.ValidationError = {
  type: "object",
  description: "Respuesta de error de validación (Zod).",
  properties: {
    ok: { type: "boolean", example: false },
    message: { type: "string", example: "Datos inválidos." },
    errors: {
      type: "array",
      items: {
        type: "object",
        properties: {
          field: { type: "string", example: "email" },
          message: { type: "string", example: "El correo no es válido." },
        },
      },
    },
  },
};

schemas.Role = {
  type: "object",
  description: "Tabla Role: roles del sistema (ADMIN, CUSTOMER).",
  properties: {
    id: { type: "integer", example: 1 },
    name: { type: "string", example: "CUSTOMER" },
    description: { type: "string", nullable: true, example: "Cliente de la tienda" },
    createdAt: { type: "string", format: "date-time" },
    updatedAt: { type: "string", format: "date-time" },
  },
};

schemas.PasswordResetToken = {
  type: "object",
  description: "Tabla PasswordResetToken: tokens de recuperación (solo se guarda el hash).",
  properties: {
    id: { type: "integer", example: 1 },
    userId: { type: "integer", example: 3 },
    tokenHash: { type: "string", writeOnly: true, description: "Hash SHA-256; el token en claro nunca se almacena." },
    expiresAt: { type: "string", format: "date-time" },
    usedAt: { type: "string", format: "date-time", nullable: true },
    createdAt: { type: "string", format: "date-time" },
  },
};

schemas.ProductImage = {
  type: "object",
  description: "Tabla ProductImage: galería de imágenes de un producto.",
  properties: {
    id: { type: "integer", example: 1 },
    productId: { type: "integer", example: 1 },
    url: { type: "string", example: "https://example.com/laptop.jpg" },
    altText: { type: "string", nullable: true, example: "Laptop ASUS Vivobook 15" },
    isPrimary: { type: "boolean", example: true },
    sortOrder: { type: "integer", example: 0 },
  },
};

schemas.ProductSpecification = {
  type: "object",
  description: "Tabla ProductSpecification: especificaciones clave-valor.",
  properties: {
    id: { type: "integer", example: 1 },
    productId: { type: "integer", example: 1 },
    key: { type: "string", example: "RAM" },
    value: { type: "string", example: "16 GB" },
    sortOrder: { type: "integer", example: 0 },
  },
};

schemas.Favorite = {
  type: "object",
  description: "Tabla Favorite: productos favoritos por usuario.",
  properties: {
    id: { type: "integer", example: 1 },
    userId: { type: "integer", example: 3 },
    productId: { type: "integer", example: 1 },
    product: { $ref: "#/components/schemas/Product" },
    createdAt: { type: "string", format: "date-time" },
  },
};

schemas.Review = {
  type: "object",
  description: "Tabla Review: reseñas de productos.",
  properties: {
    id: { type: "integer", example: 1 },
    userId: { type: "integer", example: 3 },
    productId: { type: "integer", example: 1 },
    rating: { type: "integer", minimum: 1, maximum: 5, example: 5 },
    comment: { type: "string", nullable: true, example: "Excelente relación calidad-precio." },
    isApproved: { type: "boolean", example: true },
    user: { $ref: "#/components/schemas/User" },
    product: { $ref: "#/components/schemas/Product" },
    createdAt: { type: "string", format: "date-time" },
    updatedAt: { type: "string", format: "date-time" },
  },
};

schemas.InventoryMovement = {
  type: "object",
  description: "Tabla InventoryMovement: entradas, salidas y ajustes de stock.",
  properties: {
    id: { type: "integer", example: 1 },
    productId: { type: "integer", example: 1 },
    userId: { type: "integer", nullable: true, example: 1 },
    type: { type: "string", enum: ["ENTRADA", "SALIDA", "AJUSTE", "VENTA", "DEVOLUCION"], example: "AJUSTE" },
    quantity: { type: "integer", example: -2 },
    reason: { type: "string", nullable: true, example: "Ajuste manual desde panel admin" },
    product: { $ref: "#/components/schemas/Product" },
    user: { $ref: "#/components/schemas/User" },
    createdAt: { type: "string", format: "date-time" },
  },
};

schemas.StoreConfig = {
  type: "object",
  description: "Configuración de la tienda almacenada en server/data/store-config.json (no es una tabla de la base de datos).",
  properties: {
    storeName: { type: "string", example: "ElectroStore-Neon" },
    currency: { type: "string", example: "PEN" },
    supportEmail: { type: "string", example: "soporte@electrostore.pe" },
    phone: { type: "string", example: "+51 999 999 999" },
    address: { type: "string", example: "Lima, Perú" },
  },
};

// 2) Nombres de tabla reales para las relaciones de Product
if (schemas.Product?.properties?.images?.items) {
  schemas.Product.properties.images.items.$ref = "#/components/schemas/ProductImage";
}
if (schemas.Product?.properties?.specifications?.items) {
  schemas.Product.properties.specifications.items.$ref = "#/components/schemas/ProductSpecification";
}
delete schemas.Image;
delete schemas.Specification;

// 3) Respuestas reutilizables que faltaban (evita $ref roto)
reusableResponses.ValidationError = {
  description: "Datos inválidos (validación).",
  content: {
    "application/json": {
      schema: { $ref: "#/components/schemas/ValidationError" },
      example: {
        ok: false,
        message: "Datos inválidos.",
        errors: [{ field: "email", message: "El correo no es válido." }],
      },
    },
  },
};
reusableResponses.ServerError = {
  description: "Error interno del servidor.",
  content: {
    "application/json": {
      schema: { $ref: "#/components/schemas/Error" },
      example: { ok: false, message: "Error interno del servidor." },
    },
  },
};
reusableResponses.Conflict = {
  description: "Conflicto: el recurso ya existe.",
  content: {
    "application/json": {
      schema: { $ref: "#/components/schemas/Error" },
      example: { ok: false, message: "El recurso ya existe." },
    },
  },
};

for (const [name, example] of Object.entries({
  Unauthorized: { ok: false, message: "No autenticado." },
  Forbidden: { ok: false, message: "Sin permisos." },
  NotFound: { ok: false, message: "No encontrado." },
  BadRequest: { ok: false, message: "Solicitud inválida." },
})) {
  const media = reusableResponses[name]?.content?.["application/json"];
  if (media && media.example === undefined) media.example = example;
}

// 4) Ejemplos base de las entidades
const userExample = {
  id: 3,
  firstName: "Lucía",
  lastName: "Fernández Ramos",
  email: "lucia.fernandez@demo.electrostore.pe",
  phone: "987654321",
  avatarUrl: null,
  role: "CUSTOMER",
  createdAt: "2026-01-15T10:30:00.000Z",
};
const adminUserExample = {
  id: 1,
  firstName: "Admin",
  lastName: "ElectroStore",
  email: "admin.demo@electrostore.pe",
  phone: null,
  avatarUrl: null,
  role: "ADMIN",
  createdAt: "2026-01-01T09:00:00.000Z",
};
const categoryExample = {
  id: 1,
  name: "Laptops",
  slug: "laptops",
  description: "Equipos portátiles",
  imageUrl: null,
  isActive: true,
  _count: { products: 4 },
};
const brandExample = {
  id: 1,
  name: "ASUS",
  slug: "asus",
  logoUrl: null,
  isActive: true,
  _count: { products: 3 },
};
const productExample = {
  id: 1,
  name: "Laptop ASUS Vivobook 15",
  slug: "laptop-asus-vivobook-15",
  description: "Laptop versátil para estudio y trabajo.",
  price: 2899,
  discountPrice: 2599,
  stock: 12,
  sku: "ASU-VIVO15",
  isFeatured: true,
  isActive: true,
  category: { id: 1, name: "Laptops", slug: "laptops", description: "Equipos portátiles", imageUrl: null, isActive: true },
  brand: { id: 1, name: "ASUS", slug: "asus", logoUrl: null, isActive: true },
  images: [{ id: 1, productId: 1, url: "https://example.com/laptop.jpg", altText: "Laptop ASUS Vivobook 15", isPrimary: true, sortOrder: 0 }],
  specifications: [{ id: 1, productId: 1, key: "RAM", value: "16 GB", sortOrder: 0 }],
};
const cartExample = {
  id: 1,
  userId: 3,
  items: [{ id: 1, productId: 1, quantity: 1, product: productExample }],
};
const favoriteExample = {
  id: 1,
  userId: 3,
  productId: 1,
  product: productExample,
  createdAt: "2026-01-15T10:32:00.000Z",
};
const addressExample = {
  id: 1,
  label: "Casa",
  recipient: "Lucía Fernández Ramos",
  phone: "987654321",
  line1: "Av. Javier Prado 123",
  line2: null,
  city: "Lima",
  state: "Lima",
  postalCode: "15046",
  country: "Perú",
  reference: "Frente al parque",
  isDefault: true,
};
const reviewExample = {
  id: 1,
  userId: 3,
  productId: 1,
  rating: 5,
  comment: "Excelente relación calidad-precio.",
  isApproved: true,
  user: { firstName: "Lucía", lastName: "Fernández Ramos", avatarUrl: null },
  product: { id: 1, name: "Laptop ASUS Vivobook 15", slug: "laptop-asus-vivobook-15" },
  createdAt: "2026-01-15T10:33:00.000Z",
  updatedAt: "2026-01-15T10:33:00.000Z",
};
const promotionExample = {
  id: 1,
  name: "Semana Tecnológica",
  description: "Descuento especial en laptops.",
  type: "PORCENTAJE",
  value: 10,
  startsAt: "2026-01-10T00:00:00.000Z",
  endsAt: "2026-01-20T23:59:59.000Z",
  isActive: true,
  productId: 1,
  bannerUrl: "https://example.com/promo.jpg",
  product: productExample,
};
const orderItemExample = {
  id: 1,
  productId: 1,
  productName: "Laptop ASUS Vivobook 15",
  unitPrice: 2599,
  quantity: 1,
  lineTotal: 2599,
};
const orderExample = {
  id: 1,
  orderNumber: "ES-20260115-ABCDE",
  status: "PENDIENTE",
  paymentStatus: "DEMO_CONFIRMADO",
  subtotal: 2599,
  discountTotal: 0,
  shippingTotal: 0,
  total: 2599,
  currency: "PEN",
  items: [orderItemExample],
  address: addressExample,
  createdAt: "2026-01-15T10:35:00.000Z",
};
const movementExample = {
  id: 1,
  productId: 1,
  userId: 1,
  type: "AJUSTE",
  quantity: -2,
  reason: "Ajuste manual desde panel admin",
  product: { name: "Laptop ASUS Vivobook 15", sku: "ASU-VIVO15" },
  user: { firstName: "Admin", lastName: "ElectroStore" },
  createdAt: "2026-01-15T10:40:00.000Z",
};
const configExample = {
  storeName: "ElectroStore-Neon",
  currency: "PEN",
  supportEmail: "soporte@electrostore.pe",
  phone: "+51 999 999 999",
  address: "Lima, Perú",
};
const legacyProductExample = {
  id: 1,
  nombre: "Laptop ASUS Vivobook 15",
  descripcion: "Laptop versátil para estudio y trabajo.",
  precio: 2899,
  stock: 12,
  categoria: "Laptops",
  categoriaId: 1,
  imagen: "https://example.com/laptop.jpg",
  sku: "ASU-VIVO15",
  slug: "laptop-asus-vivobook-15",
  brand: "ASUS",
  createdAt: "2026-01-15T10:30:00.000Z",
  updatedAt: "2026-01-15T10:30:00.000Z",
};

const okResponse = (extra = {}) => ({ ok: true, ...extra });

// 5) Ejemplos para respuestas correctas (incluye endpoints sin schema previo)
const successExamples = {
  "GET /api/health": okResponse({ name: "ElectroStore-Neon API" }),
  "POST /api/auth/register": okResponse({ user: userExample, token: "<jwt>" }),
  "POST /api/auth/login": okResponse({ user: userExample, token: "<jwt>" }),
  "POST /api/auth/admin/login": okResponse({ user: adminUserExample, token: "<jwt>" }),
  "POST /api/auth/logout": okResponse({ message: "Sesión cerrada." }),
  "PUT /api/auth/profile": okResponse({ user: userExample }),
  "PUT /api/auth/password": okResponse({ message: "Contraseña actualizada." }),
  "POST /api/auth/forgot-password": okResponse({
    message: "Si el correo existe, recibirás instrucciones para restablecer tu contraseña.",
  }),
  "POST /api/auth/reset-password": okResponse({ message: "Contraseña restablecida correctamente." }),
  "GET /api/products/featured": okResponse({ items: [productExample] }),
  "GET /api/products/offers": okResponse({ items: [productExample] }),
  "GET /api/categories": okResponse({ items: [categoryExample] }),
  "GET /api/categories/{slug}": okResponse({ item: categoryExample }),
  "GET /api/brands": okResponse({ items: [brandExample] }),
  "GET /api/brands/{slug}": okResponse({ item: brandExample }),
  "DELETE /api/cart": okResponse({ cart: cartExample }),
  "POST /api/cart/items": okResponse({ cart: cartExample }),
  "PUT /api/cart/items/{itemId}": okResponse({ cart: cartExample }),
  "DELETE /api/cart/items/{itemId}": okResponse({ cart: cartExample }),
  "GET /api/favorites": okResponse({ items: [favoriteExample] }),
  "POST /api/favorites/toggle": okResponse({ liked: true }),
  "GET /api/orders/{id}": okResponse({ order: orderExample }),
  "GET /api/addresses": okResponse({ items: [addressExample] }),
  "POST /api/addresses": okResponse({ item: addressExample }),
  "GET /api/addresses/{id}": okResponse({ item: addressExample }),
  "PUT /api/addresses/{id}": okResponse({ item: addressExample }),
  "PATCH /api/addresses/{id}": okResponse({ item: addressExample }),
  "GET /api/reviews": okResponse({ items: [reviewExample] }),
  "POST /api/reviews": okResponse({ review: reviewExample }),
  "GET /api/reviews/{id}": okResponse({ review: reviewExample }),
  "PUT /api/reviews/{id}": okResponse({ review: reviewExample }),
  "PATCH /api/reviews/{id}": okResponse({ review: reviewExample }),
  "GET /api/promotions": okResponse({ items: [promotionExample] }),
  "POST /api/contact": okResponse({ message: "Mensaje recibido. Te responderemos pronto." }),
  "GET /api/admin/dashboard": okResponse({
    stats: {
      products: 14,
      customers: 5,
      orders: 6,
      categories: 12,
      brands: 10,
      revenue: 12345.6,
      lowStockCount: 2,
    },
    salesChart: [{ key: "2026-01-15", label: "jue 15", total: 2599 }],
    lowStock: [productExample],
    recentOrders: [
      {
        id: 1,
        orderNumber: "ES-20260115-ABCDE",
        status: "PENDIENTE",
        total: 2599,
        createdAt: "2026-01-15T10:35:00.000Z",
        user: { firstName: "Lucía", lastName: "Fernández Ramos", email: "lucia.fernandez@demo.electrostore.pe" },
      },
    ],
  }),
  "GET /api/admin/products": okResponse({
    items: [productExample],
    data: [productExample],
    meta: { page: 1, limit: 20, total: 14, totalPages: 1 },
    total: 14,
    page: 1,
    pages: 1,
  }),
  "POST /api/admin/products": okResponse({ product: productExample }),
  "GET /api/admin/products/{id}": okResponse({ product: productExample }),
  "PUT /api/admin/products/{id}": okResponse({ product: productExample }),
  "PATCH /api/admin/products/{id}": okResponse({ product: productExample }),
  "GET /api/admin/categories": okResponse({ items: [categoryExample] }),
  "POST /api/admin/categories": okResponse({ item: categoryExample }),
  "GET /api/admin/categories/{id}": okResponse({ item: categoryExample }),
  "PUT /api/admin/categories/{id}": okResponse({ item: categoryExample }),
  "PATCH /api/admin/categories/{id}": okResponse({ item: categoryExample }),
  "GET /api/admin/brands": okResponse({ items: [brandExample] }),
  "POST /api/admin/brands": okResponse({ item: brandExample }),
  "GET /api/admin/brands/{id}": okResponse({ item: brandExample }),
  "PUT /api/admin/brands/{id}": okResponse({ item: brandExample }),
  "PATCH /api/admin/brands/{id}": okResponse({ item: brandExample }),
  "GET /api/admin/customers": okResponse({
    items: [
      {
        id: 3,
        firstName: "Lucía",
        lastName: "Fernández Ramos",
        email: "lucia.fernandez@demo.electrostore.pe",
        phone: "987654321",
        isActive: true,
        createdAt: "2026-01-15T10:30:00.000Z",
        lastLoginAt: "2026-01-15T10:31:00.000Z",
        _count: { orders: 2 },
      },
    ],
  }),
  "POST /api/admin/customers": okResponse({
    item: {
      id: 3,
      firstName: "Lucía",
      lastName: "Fernández Ramos",
      email: "lucia.fernandez@demo.electrostore.pe",
      phone: "987654321",
      isActive: true,
      createdAt: "2026-01-15T10:30:00.000Z",
      lastLoginAt: null,
      _count: { orders: 0 },
    },
  }),
  "GET /api/admin/customers/{id}": okResponse({
    item: {
      id: 3,
      firstName: "Lucía",
      lastName: "Fernández Ramos",
      email: "lucia.fernandez@demo.electrostore.pe",
      phone: "987654321",
      isActive: true,
      createdAt: "2026-01-15T10:30:00.000Z",
      lastLoginAt: "2026-01-15T10:31:00.000Z",
      role: { name: "CUSTOMER" },
      _count: { orders: 2 },
    },
  }),
  "PUT /api/admin/customers/{id}": okResponse({
    item: {
      id: 3,
      firstName: "Lucía",
      lastName: "Fernández Ramos",
      email: "lucia.fernandez@demo.electrostore.pe",
      phone: "987654321",
      isActive: true,
      createdAt: "2026-01-15T10:30:00.000Z",
      lastLoginAt: "2026-01-15T10:31:00.000Z",
      _count: { orders: 2 },
    },
  }),
  "PATCH /api/admin/customers/{id}": okResponse({
    item: {
      id: 3,
      firstName: "Lucía",
      lastName: "Fernández Ramos",
      email: "lucia.fernandez@demo.electrostore.pe",
      phone: "987654321",
      isActive: true,
      createdAt: "2026-01-15T10:30:00.000Z",
      lastLoginAt: "2026-01-15T10:31:00.000Z",
      _count: { orders: 2 },
    },
  }),
  "PATCH /api/admin/customers/{id}/toggle": okResponse({ item: { id: 3, isActive: false } }),
  "GET /api/admin/orders": okResponse({ items: [orderExample] }),
  "GET /api/admin/orders/{id}": okResponse({ order: orderExample }),
  "PATCH /api/admin/orders/{id}/status": okResponse({ order: orderExample }),
  "GET /api/admin/promotions": okResponse({ items: [promotionExample] }),
  "POST /api/admin/promotions": okResponse({ item: promotionExample }),
  "GET /api/admin/promotions/{id}": okResponse({ item: promotionExample }),
  "PUT /api/admin/promotions/{id}": okResponse({ item: promotionExample }),
  "PATCH /api/admin/promotions/{id}": okResponse({ item: promotionExample }),
  "GET /api/admin/inventory": okResponse({ items: [productExample] }),
  "PATCH /api/admin/inventory/{id}/stock": okResponse({ item: productExample }),
  "GET /api/admin/inventory/movements": okResponse({ items: [movementExample] }),
  "GET /api/admin/reports": okResponse({
    report: {
      totalRevenue: 12345.6,
      totalOrders: 6,
      ordersByStatus: [{ status: "PENDIENTE", _count: { _all: 2 }, _sum: { total: 5198 } }],
      topProducts: [{ productId: 1, productName: "Laptop ASUS Vivobook 15", _sum: { quantity: 3, lineTotal: 7797 } }],
      monthlySales: [{ month: "2026-01", total: 12345.6 }],
    },
  }),
  "GET /api/admin/config": okResponse({ config: configExample }),
  "PUT /api/admin/config": okResponse({ config: configExample }),
  "PATCH /api/admin/config": okResponse({ config: configExample }),
  "GET /api/productos": [legacyProductExample],
  "POST /api/productos": legacyProductExample,
  "GET /api/productos/{id}": legacyProductExample,
  "PUT /api/productos/{id}": legacyProductExample,
  "DELETE /api/productos/{id}": okResponse({ message: "Producto eliminado correctamente." }),
};

for (const [key, example] of Object.entries(successExamples)) {
  const separator = key.indexOf(" ");
  const method = key.slice(0, separator).toLowerCase();
  const pathKey = key.slice(separator + 1);
  const operation = swaggerSpec.paths[pathKey]?.[method];
  if (!operation?.responses) continue;
  const successCode = Object.keys(operation.responses).find(
    (code) => Number(code) >= 200 && Number(code) < 300 && code !== "204"
  );
  if (!successCode) continue;
  const response = operation.responses[successCode];
  if (!response || response.$ref) continue;
  response.content = response.content || {};
  response.content["application/json"] = response.content["application/json"] || {};
  if (response.content["application/json"].example === undefined) {
    response.content["application/json"].example = example;
  }
}

// 6) Respuestas de error con contenido, ejemplo y 500 en todas las operaciones
const errorExamples = {
  400: { ok: false, message: "Datos inválidos." },
  401: { ok: false, message: "No autenticado." },
  403: { ok: false, message: "Sin permisos." },
  404: { ok: false, message: "No encontrado." },
  409: { ok: false, message: "El recurso ya existe." },
  429: { ok: false, message: "Demasiadas solicitudes. Intenta más tarde." },
  500: { ok: false, message: "Error interno del servidor." },
};
const validationExample = {
  ok: false,
  message: "Datos inválidos.",
  errors: [{ field: "email", message: "El correo no es válido." }],
};

for (const methods of Object.values(swaggerSpec.paths)) {
  for (const [method, operation] of Object.entries(methods)) {
    if (!["get", "post", "put", "patch", "delete"].includes(method)) continue;
    if (!operation || typeof operation !== "object") continue;
    operation.responses = operation.responses || {};
    if (!operation.responses["500"]) {
      operation.responses["500"] = {
        description: "Error interno del servidor.",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Error" },
            example: errorExamples[500],
          },
        },
      };
    }
    for (const [code, response] of Object.entries(operation.responses)) {
      if (!response || typeof response !== "object" || response.$ref) continue;
      if (code === "204") {
        delete response.content;
        continue;
      }
      const isError = Number(code) >= 400;
      if (!response.content && isError) {
        response.content = {
          "application/json": {
            schema: {
              $ref:
                code === "400"
                  ? "#/components/schemas/ValidationError"
                  : "#/components/schemas/Error",
            },
            example: code === "400" ? validationExample : errorExamples[code] || { ok: false, message: "Error." },
          },
        };
      }
      const media = response.content?.["application/json"];
      if (!media) continue;
      if (media.example === undefined) {
        if (isError) {
          const usesValidationSchema = String(media.schema?.$ref || "").includes("ValidationError");
          media.example = code === "400"
            ? (usesValidationSchema ? validationExample : errorExamples[400])
            : errorExamples[code] || { ok: false, message: "Error." };
        } else if (media.schema) {
          media.example = buildExample(media.schema, "response");
        }
      }
    }
  }
}

// 7) Ejemplos de request bodies y completar ejemplos desde schemas
function resolveSchemaRef(ref) {
  return ref
    .replace(/^#\//, "")
    .split("/")
    .reduce((node, key) => (node ? node[key] : undefined), swaggerSpec);
}

function buildExample(schema, mode = "response") {
  if (!schema || typeof schema !== "object") return undefined;
  if (schema.example !== undefined) return schema.example;
  if (schema.default !== undefined) return schema.default;
  if (schema.$ref) return buildExample(resolveSchemaRef(schema.$ref), mode);
  if (Array.isArray(schema.enum) && schema.enum.length) return schema.enum[0];
  if (Array.isArray(schema.allOf)) {
    return Object.assign(
      {},
      ...schema.allOf
        .map((part) => buildExample(part, mode))
        .filter((value) => value !== undefined)
    );
  }
  if (Array.isArray(schema.oneOf)) return buildExample(schema.oneOf[0], mode);
  if (Array.isArray(schema.anyOf)) return buildExample(schema.anyOf[0], mode);
  if (schema.type === "array") {
    const item = buildExample(schema.items || {}, mode);
    return item === undefined ? [] : [item];
  }
  if (schema.type === "object" || schema.properties) {
    const result = {};
    for (const [key, property] of Object.entries(schema.properties || {})) {
      if (mode === "response" && property.writeOnly) continue;
      if (mode === "request" && property.readOnly) continue;
      const value = buildExample(property, mode);
      if (value !== undefined) result[key] = value;
    }
    return result;
  }
  if (schema.type === "string") {
    if (schema.format === "date-time") return "2026-01-15T10:30:00.000Z";
    if (schema.format === "date") return "2026-01-15";
    if (schema.format === "email") return "usuario@demo.electrostore.pe";
    if (schema.format === "uri" || schema.format === "url") return "https://example.com/recurso";
    return "texto";
  }
  if (schema.type === "integer" || schema.type === "number") {
    return schema.minimum !== undefined ? schema.minimum : 1;
  }
  if (schema.type === "boolean") return true;
  return undefined;
}

for (const methods of Object.values(swaggerSpec.paths)) {
  for (const [method, operation] of Object.entries(methods)) {
    if (!["post", "put", "patch"].includes(method)) continue;
    if (!operation?.requestBody?.content) continue;
    for (const media of Object.values(operation.requestBody.content)) {
      if (media.example === undefined && media.schema) {
        const example = buildExample(media.schema, "request");
        if (example !== undefined) media.example = example;
      }
    }
  }
}

// 8) Completar ejemplos de respuestas correctas que ya tenían schema
for (const methods of Object.values(swaggerSpec.paths)) {
  for (const [method, operation] of Object.entries(methods)) {
    if (!["get", "post", "put", "patch", "delete"].includes(method)) continue;
    for (const response of Object.values(operation?.responses || {})) {
      if (!response || typeof response !== "object" || response.$ref) continue;
      const media = response.content?.["application/json"];
      if (media && media.example === undefined && media.schema) {
        media.example = buildExample(media.schema, "response");
      }
    }
  }
}

// 9) Contexto de tablas y alcance de la documentación
swaggerSpec.info.description +=
  "\n\n**Tablas de la base de datos (17):** Role, User, PasswordResetToken, Category, Brand, Product, ProductImage, ProductSpecification, Cart, CartItem, Favorite, Address, Order, OrderItem, Promotion, Review, InventoryMovement. " +
  "Cada una tiene su esquema al final de esta página. La configuración de la tienda (`/api/admin/config`) se guarda en un archivo JSON y no representa una tabla de la base de datos.";

// Contrato del recurso evaluado en el proyecto final
const reviews = swaggerSpec.paths["/api/reviews"];
const detail = swaggerSpec.paths["/api/reviews/{id}"];
reviews.get.parameters = [
  ["page", {type:"integer",minimum:1,maximum:40000000,default:1}],
  ["limit", {type:"integer",minimum:1,maximum:50,default:10}],
  ["productId", {type:"integer",minimum:1}],
  ["q", {type:"string",minLength:1,maxLength:120}],
].map(([name,schema])=>({name,schema,in:"query",description: name==="q" ? "Texto del comentario" : name}));
const sample = {id:7,productId:1,rating:5,comment:"Excelente sonido",user:{firstName:"Ana",lastName:"Pérez"},product:{id:1,name:"Audífonos",slug:"audifonos"}};
reviews.get.responses[200] = {description:"Listado público",content:{"application/json":{example:{ok:true,data:[sample],items:[sample],meta:{page:1,limit:10,total:1,totalPages:1}}}}};
reviews.get.description = "Público. Filtra por producto y texto del comentario.";
detail.get.description = "Público. Incluye producto y autor.";
reviews.post.description = "Cliente o ADMIN. Una reseña por producto y usuario.";
reviews.post.security = auth;
delete reviews.post.responses[404];
reviews.post.responses[409] = {description:"El usuario ya reseñó el producto."};
reviews.post.responses[400] = {description:"Datos inválidos o producto inexistente."};
reviews.post.requestBody.content["application/json"].example = {productId:1,rating:5,comment:"Excelente sonido"};
for (const method of ["put","patch","delete"]) {
  const op = detail[method];
  op.security = auth;
  op.description = "Solo ADMIN.";
  op.responses[403] = responseRef("Forbidden");
}
detail.put.requestBody.content["application/json"].schema.required = ["rating"];
detail.put.requestBody.content["application/json"].example = {rating:4,comment:"Buen sonido"};
detail.patch.requestBody.content["application/json"].example = {rating:5};
detail.delete.responses = {...detail.delete.responses,204:{description:"Reseña eliminada"}};
delete detail.delete.responses[200];
swaggerSpec.paths["/api/admin/orders/{id}"].delete.responses[409] = {description:"Solo se eliminan pedidos cancelados."};
swaggerSpec.paths["/api/admin/orders/{id}/status"].patch.responses[409] = {description:"Transición no permitida o actualización concurrente."};

for (const op of [detail.get,detail.delete]) op.responses[400]=responseRef("ValidationError");
for (const [path, operations] of Object.entries(swaggerSpec.paths)) {
  for (const [verb, op] of Object.entries(operations)) {
    const admin = path.startsWith("/api/admin/") || (path.startsWith("/api/productos") && verb !== "get");
    if (admin) {
      op.security = auth;
      op.responses[403] ??= responseRef("Forbidden");
      op.description = "Solo ADMIN. " + (op.description || "");
    } else if (!op.description) {
      op.description = op.security?.length ? "Requiere una sesión activa." : "Acceso público.";
    }
  }
}
