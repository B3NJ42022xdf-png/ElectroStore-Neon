import { app } from "./app.js";
import { env, validateEnv } from "./config/env.js";
import { prisma } from "./config/prisma.js";

async function start() {
  try {
    validateEnv();
  } catch (err) {
    console.error(`❌ ${err.message}`);
    process.exit(1);
  }

  try {
    if (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("TU_CADENA")) {
      await prisma.$connect();
      console.log("✅ Conectado a la base de datos");
    } else {
      console.warn("⚠️  DATABASE_URL no configurada. El servidor iniciará sin conexión a BD.");
    }
  } catch (err) {
    console.warn("⚠️  No se pudo conectar a la base de datos:", err.message);
    console.warn("   El servidor iniciará, pero las rutas que usan BD fallarán hasta configurar Neon.");
  }

  app.listen(env.port, "0.0.0.0", () => {
    console.log(`🚀 API ElectroStore-Neon en http://localhost:${env.port}`);
  });
}

start();
