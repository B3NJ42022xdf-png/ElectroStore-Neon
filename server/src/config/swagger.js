import path from "path";
import { fileURLToPath } from "url";
import swaggerJsdoc from "swagger-jsdoc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "ElectroStore-Neon API",
      version: "1.0.0",
      description: "API REST para gestión de productos (SENATI / ElectroStore-Neon)",
    },
    servers: [
      { url: "http://localhost:4000", description: "Local" },
    ],
    components: {
      schemas: {
        ProductoInput: {
          type: "object",
          required: ["nombre", "descripcion", "precio", "stock", "categoria", "imagen"],
          properties: {
            nombre: { type: "string", example: "Laptop ASUS Vivobook 15" },
            descripcion: { type: "string", example: "Laptop versátil para estudio y trabajo." },
            precio: { type: "number", example: 2599.99 },
            stock: { type: "integer", example: 10 },
            categoria: { type: "string", example: "Laptops", description: "Nombre o ID de categoría existente" },
            imagen: { type: "string", example: "https://example.com/laptop.jpg" },
          },
        },
        Producto: {
          type: "object",
          properties: {
            id: { type: "integer" },
            nombre: { type: "string" },
            descripcion: { type: "string" },
            precio: { type: "number" },
            stock: { type: "integer" },
            categoria: { type: "string" },
            imagen: { type: "string" },
          },
        },
      },
    },
  },
  apis: [path.resolve(__dirname, "../routes/productos.routes.js")],
};

export const swaggerSpec = swaggerJsdoc(options);
