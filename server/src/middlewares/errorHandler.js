import { ApiError } from "../utils/apiError.js";

export function notFound(req, res, next) {
  next(new ApiError(404, `Ruta no encontrada: ${req.originalUrl}`));
}

export function errorHandler(err, req, res, _next) {
  const isPrisma = err?.code && typeof err.code === "string" && err.code.startsWith("P");
  let status = err instanceof ApiError ? err.statusCode : 500;
  let message = err.message || "Error interno del servidor";

  if (isPrisma) {
    if (err.code === "P2002") { status = 409; message = "Ya existe un registro con esos datos."; }
    else if (err.code === "P2025") { status = 404; message = "Registro no encontrado."; }
    else { status = 400; message = "Error de base de datos."; }
  }

  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    status = 401;
    message = "Sesión inválida o expirada.";
  }

  if (process.env.NODE_ENV !== "production" && status === 500) {
    console.error(err);
  }

  res.status(status).json({
    ok: false,
    message,
    ...(err.details ? { details: err.details } : {}),
  });
}
