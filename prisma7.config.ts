// Prisma 7.10 carga por defecto `prisma7.config.ts`.
// Mantenemos este archivo como configuración principal y `prisma.config.ts` en sincronía.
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
