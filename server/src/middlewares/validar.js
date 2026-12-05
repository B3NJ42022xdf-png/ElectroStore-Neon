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
