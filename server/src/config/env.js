import "dotenv/config";

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 4000,
  appOrigin: process.env.APP_ORIGIN || "http://localhost:5180",
  publicAppUrl: process.env.PUBLIC_APP_URL || "http://localhost:5180",
  jwtSecret: process.env.JWT_SECRET || "dev-insecure-secret-change-me",
  sessionCookieName: process.env.SESSION_COOKIE_NAME || "es_session",
  sessionTtlDays: Number(process.env.SESSION_TTL_DAYS) || 7,
};
