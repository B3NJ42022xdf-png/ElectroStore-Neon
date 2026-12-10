import { formatearErroresZod } from "../schemas/common.js";
import { validarProductoSchema } from "../schemas/producto.schema.js";

export function validarProducto(req, res, next) {
  const result = validarProductoSchema(req.body, { partial: false });
  if (!result.ok) {
    return res.status(400).json({
      ok: false,
      message: "Datos inválidos del producto.",
      errors: result.errors,
    });
  }
  req.productoValidado = result.value;
  next();
}

export function validarProductoParcial(req, res, next) {
  const result = validarProductoSchema(req.body, { partial: true });
  if (!result.ok) {
    return res.status(400).json({
      ok: false,
      message: "Datos inválidos del producto.",
      errors: result.errors,
    });
  }
  req.productoValidado = result.value;
  next();
}

/**
 * Middleware genérico de validación con Zod.
 * Responde 400 con { ok:false, message, errors:[{campo,mensaje}] } si el
 * payload no cumple el schema. Fuente: "body" | "params" | "query".
 */
export function validar(schema, source = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return res.status(400).json({
        ok: false,
        message: "Datos inválidos.",
        errors: formatearErroresZod(result.error),
      });
    }
    if (source === "body") {
      req.body = result.data;
    } else if (source === "params") {
      req.params = { ...req.params, ...result.data };
    } else {
      req.validatedQuery = result.data;
    }
    next();
  };
}

export const validarBody = (schema) => validar(schema, "body");
export const validarParams = (schema) => validar(schema, "params");
export const validarQuery = (schema) => validar(schema, "query");
