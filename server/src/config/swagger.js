import { env } from "./env.js";

const servers = [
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
          password: { type: "string", minLength: 8, example: "Cliente123*" },
          phone: { type: "string", example: "987654321" },
        },
      },
      LoginInput: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", example: "lucia.fernandez@demo.electrostore.pe" },
          password: { type: "string", example: "Cliente123*" },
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
        summary: "Crear/actualizar reseña de un producto",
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
  description: "Elimina el pedido y sus detalles. Un usuario CUSTOMER recibe 403.",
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
  summary: "Crear o actualizar la reseña del usuario para un producto",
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
  summary: "Actualizar reseña (autor o ADMIN)",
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
  summary: "Actualizar parcialmente una reseña (autor o ADMIN)",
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
  summary: "Eliminar reseña (autor o ADMIN)",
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
