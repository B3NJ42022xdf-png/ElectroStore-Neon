import { ApiError } from "../utils/apiError.js";

export function notFound(req, res, next) {
  next(new ApiError(404, `Ruta no encontrada: ${req.originalUrl}`));
}

export function errorHandler(err, req, res, _next) {
  const isPrisma = err?.code && typeof err.code === "string" && err.code.startsWith("P");
  let status = err instanceof ApiError ? err.statusCode : 500;
  let message = err.message || "Error interno del servidor";

  if (isPrisma) {
    if (err.code === "P2002") {
      status = 409;
      const target = Array.isArray(err.meta?.target) ? err.meta.target.join(", ") : err.meta?.target;
      message = target
        ? `Ya existe un registro con esos datos (${target}).`
        : "Ya existe un registro con esos datos.";
    } else if (err.code === "P2025") {
      status = 404;
      message = "Registro no encontrado.";
    } else if (err.code === "P2003") {
      status = 400;
      message = "La relación indicada no existe o el registro tiene datos relacionados.";
    } else if (err.code === "P2000") {
      status = 400;
      message = "Uno de los valores excede la longitud permitida.";
    } else {
      status = 400;
      message = "Error de base de datos.";
    }
  }

  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    status = 401;
    message = "Sesión inválida o expirada.";
  }

  if (err.type === "entity.parse.failed") {
    status = 400;
    message = "El cuerpo de la solicitud no es un JSON válido.";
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
