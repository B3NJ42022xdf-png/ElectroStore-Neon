// Mirror de `prisma7.config.ts`. En esta versión de Prisma 7.10 el CLI carga
// por defecto `prisma7.config.ts`; este archivo se mantiene idéntico para
// compatibilidad (por ejemplo, usando `--config prisma.config.ts`).
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node --env-file-if-exists=.env --experimental-strip-types prisma/seed.js",
  },
  datasource: {
    url: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL,
  },
});
