# ElectroStore-Neon · Guía de entrega

El recurso evaluado es la reseña. Así un cliente puede crear contenido sin administrar el catálogo comercial. Los ejemplos de productos de la clase se adaptaron a esta entidad.

## Comparación con las clases

| Material | Evidencia en el proyecto |
| --- | --- |
| Backend Developer | Express en server/src/app.js, estado en GET /api/health y Swagger en /api-docs. Los ejercicios personales /yo y /edad son prácticas independientes. |
| CRUD y validaciones | server/src/routes/review.routes.js, controllers/review.controller.js y schemas/resena.schema.js dentro de server/src. Zod exige calificación entera de 1 a 5. PUT reemplaza la calificación y comentario. PATCH exige al menos un cambio. |
| Autenticación JWT | Registro de CUSTOMER, bcrypt, login, JWT con expiración, Bearer o cookie y middleware de roles. El servidor consulta el rol actual del usuario. |
| Proyecto final | Seis criterios indicados abajo. La comprobación local no sustituye a la evidencia de Render. |

## Rúbrica de 20 puntos

| Criterio | Peso | Cómo comprobarlo |
| --- | ---: | --- |
| CRUD, filtros y paginación | 4 | GET /api/reviews?productId=1&q=sonido&page=1&limit=5 devuelve data, items y meta. Límite de 1 a 50. Una página sin resultados devuelve 200 con data vacío. |
| Relación | 3 | Product 1:N Review y User 1:N Review. prisma/migrations/20260404000000_init/migration.sql incluye ambas claves. GET trae producto y autor. POST con producto inexistente devuelve 400. |
| JWT y roles | 4 | Aplicar la matriz inferior. Una segunda reseña del mismo cliente para el mismo producto devuelve 409. |
| Swagger | 3 | Abrir /api-docs, sección Reseñas. Revisar los parámetros, ejemplos, respuestas y permisos. El test local verifica presencia de rutas y métodos, no la exactitud de cada ejemplo. |
| Postman | 4 | La colección final incluye los nueve casos mínimos. Pendiente ejecutar Runner en Render y guardar captura. |
| Despliegue y repositorio | 2 | README, .env.example y render.yaml incluidos. Pendientes los enlaces públicos y la verificación de la base desplegada. |

## Permisos de /api/reviews

| Operación válida | Sin sesión | CUSTOMER | ADMIN |
| --- | ---: | ---: | ---: |
| GET lista o detalle existente | 200 | 200 | 200 |
| POST | 401 | 201 | 201 |
| PUT o PATCH por id | 401 | 403 | 200 |
| DELETE por id | 401 | 403 | 204 |

## Puesta en marcha

1. Usa Node.js 22.18 o una versión posterior compatible. Copia .env.example a .env. Configura DATABASE_URL con la conexión agrupada a una base de pruebas y DATABASE_URL_UNPOOLED con la directa de esa misma base. Configura JWT_SECRET y credenciales de prueba para ADMIN_EMAIL y ADMIN_PASSWORD. Mantén los secretos fuera de Git.
2. Ejecuta npm ci --include=dev, npm test y npm run build. Las pruebas usan Express en memoria, JWT y bcrypt reales y Prisma simulado. No ejecutan los scripts de Postman ni acceden a Neon.
3. En una base de pruebas nueva, ejecuta npm run prisma:deploy y npm run prisma:seed. El seed crea el administrador si no existe. Inicia npm run dev:all. Abre http://localhost:4000/api-docs y registra un cliente de prueba nuevo con POST /api/auth/register. Usa un correo distinto al del administrador.
4. Para Render, conecta el repositorio con render.yaml. El build ejecuta migraciones pendientes. Usa la misma base de pruebas ya preparada o inicializa la nueva con el seed. Define APP_ORIGIN y PUBLIC_APP_URL con el origen HTTPS del servicio. Usa un JWT_SECRET distinto del local. Verifica /api/health y /api-docs.

## Runner y Blackboard

1. Importa postman/Proyecto-Final.postman_collection.json y los dos archivos postman_environment.json de postman/. Usa Local primero. En Render sustituye el marcador de baseUrl por la URL del servicio sin barra final ni /api.
2. Define customerEmail, customerPassword, adminEmail y adminPassword solo en los valores privados del entorno. El cliente de pruebas no debe haber reseñado el primer producto activo. Debe existir al menos un producto.
3. Ejecuta la colección final completa en orden con las cookies desactivadas. Las solicitudes usan Bearer. Se guardan tokenUsuario y tokenAdmin automáticamente. La colección obtiene un producto, crea una reseña, verifica los permisos, la actualiza y elimina únicamente la reseña creada. Si se interrumpe después de crearla, comprueba runReviewId antes de repetir. El limitador admite ocho intentos de login por IP cada 15 minutos.
4. En Render, guarda una captura del Runner con los resultados y las respuestas 201 y 400. Entrega en Blackboard los enlaces de GitHub, el commit del CRUD y la URL pública de /api-docs. Comparte las cuentas de prueba por el canal privado indicado en clase. No publiques tokens, contraseñas ni .env.

La colección general ElectroStore-Neon contiene operaciones administrativas para uso manual. Para la evaluación utiliza únicamente la colección Proyecto-Final.

## Verificación con Neon

Newman ejecutó las 17 solicitudes con la API local conectada a Neon. Todas pasaron. El informe está en docs/Pruebas-Neon.txt. Falta repetir la colección en Render.
