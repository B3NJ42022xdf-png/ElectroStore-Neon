import "dotenv/config";

const nodeEnv = process.env.NODE_ENV || "development";
const isProduction = nodeEnv === "production";
const jwtSecret = process.env.JWT_SECRET || "dev-insecure-secret-change-me";

export const env = {
  nodeEnv,
  isProduction,
  port: Number(process.env.PORT) || 4000,
  appOrigin: process.env.APP_ORIGIN || "http://localhost:5180",
  publicAppUrl: process.env.PUBLIC_APP_URL || "http://localhost:5180",
  jwtSecret,
  sessionCookieName: process.env.SESSION_COOKIE_NAME || "es_session",
  sessionTtlDays: Number(process.env.SESSION_TTL_DAYS) || 7,
  serveStatic: process.env.SERVE_STATIC === "true" || isProduction,
};

export function validateEnv() {
  const problems = [];
  if (isProduction && jwtSecret === "dev-insecure-secret-change-me") {
    problems.push("JWT_SECRET debe configurarse con un valor seguro en producción.");
  }
  if (isProduction && !process.env.DATABASE_URL) {
    problems.push("DATABASE_URL es obligatoria en producción.");
  }
  if (problems.length) {
    throw new Error(`Configuración de entorno inválida:\n- ${problems.join("\n- ")}`);
  }
}
