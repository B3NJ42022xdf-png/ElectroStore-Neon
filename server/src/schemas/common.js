import { z } from "zod";

// Convierte strings numéricos en números; deja otros tipos para que Zod los valide.
function coerceNumber(value) {
  if (typeof value === "string" && value.trim() !== "") return Number(value);
  return value;
}

export const idSchema = z.preprocess(
  coerceNumber,
  z
    .number({ error: "El identificador debe ser numérico." })
    .int("El identificador debe ser un número entero.")
    .positive("El identificador debe ser mayor que cero.")
);

export const optionalIdSchema = z.preprocess(
  (value) => (value === "" || value === null ? null : coerceNumber(value)),
  z
    .number({ error: "El identificador debe ser numérico." })
    .int("El identificador debe ser un número entero.")
    .positive("El identificador debe ser mayor que cero.")
    .nullable()
    .optional()
);

export function textField(label, { min = 1, max = 255 } = {}) {
  return z
    .string({ error: `${label} es obligatorio.` })
    .trim()
    .min(1, `${label} es obligatorio.`)
    .min(min, `${label} debe tener al menos ${min} caracteres.`)
    .max(max, `${label} no debe superar ${max} caracteres.`);
}

export function optionalTextField(label, { min = 0, max = 255 } = {}) {
  return z
    .string({ error: `${label} debe ser un texto.` })
    .trim()
    .max(max, `${label} no debe superar ${max} caracteres.`)
    .refine((value) => min === 0 || value === "" || value.length >= min, {
      message: `${label} debe tener al menos ${min} caracteres.`,
    })
    .nullable()
    .optional();
}

export function emailField(label = "El correo") {
  return z
    .string({ error: `${label} es obligatorio.` })
    .trim()
    .min(1, `${label} es obligatorio.`)
    .max(150, `${label} no debe superar 150 caracteres.`)
    .email(`${label} debe tener un formato válido.`);
}

export function optionalEmailField(label = "El correo") {
  return z.preprocess(
    (value) => (value === "" ? null : value),
    z
      .string({ error: `${label} debe ser un texto.` })
      .trim()
      .max(150, `${label} no debe superar 150 caracteres.`)
      .email(`${label} debe tener un formato válido.`)
      .nullable()
      .optional()
  );
}

export function numberField(
  label,
  { positive = false, nonnegative = false, int = false, max } = {}
) {
  let schema = z.number({ error: `${label} debe ser un número.` });
  if (int) schema = schema.int(`${label} debe ser un número entero.`);
  if (positive) schema = schema.positive(`${label} debe ser mayor que cero.`);
  if (nonnegative) schema = schema.nonnegative(`${label} no puede ser negativo.`);
  if (max !== undefined) schema = schema.max(max, `${label} no debe superar ${max}.`);
  return z.preprocess(coerceNumber, schema);
}

export const priceField = (label = "El precio") =>
  numberField(label, { positive: true, max: 99999999.99 });

export const moneyField = (label = "El monto") =>
  numberField(label, { nonnegative: true, max: 99999999.99 });

export const optionalMoneyField = (label = "El monto") =>
  z.preprocess(
    (value) => (value === "" || value === null ? null : coerceNumber(value)),
    z
      .number({ error: `${label} debe ser un número.` })
      .nonnegative(`${label} no puede ser negativo.`)
      .max(99999999.99, `${label} no debe superar 99999999.99.`)
      .nullable()
      .optional()
  );

export const stockField = (label = "El stock") =>
  numberField(label, { int: true, nonnegative: true });

export const quantityField = (label = "La cantidad") =>
  numberField(label, { int: true, positive: true, max: 100000 });

export function booleanField(label, { required = true } = {}) {
  const schema = z.preprocess(
    (value) => {
      if (typeof value === "boolean") return value;
      if (value === "true" || value === "1" || value === 1) return true;
      if (value === "false" || value === "0" || value === 0) return false;
      return value;
    },
    z.boolean({ error: `${label} debe ser verdadero o falso.` })
  );
  return required ? schema : schema.optional();
}

export function dateField(label = "La fecha") {
  return z.coerce.date({ error: `${label} debe ser una fecha válida.` });
}

export function urlField(label = "La URL") {
  return z
    .string({ error: `${label} es obligatoria.` })
    .trim()
    .min(1, `${label} es obligatoria.`)
    .refine((value) => /^https?:\/\//i.test(value), {
      message: `${label} debe ser una URL válida (http o https).`,
    });
}

export function optionalUrlField(label = "La URL") {
  return z.preprocess(
    (value) => (value === "" ? null : value),
    urlField(label).nullable().optional()
  );
}

export function phoneField(label = "El teléfono") {
  return z
    .string({ error: `${label} es obligatorio.` })
    .trim()
    .min(6, `${label} debe tener al menos 6 caracteres.`)
    .max(20, `${label} no debe superar 20 caracteres.`)
    .regex(/^[0-9+\-()\s]+$/, `${label} solo admite números y los símbolos + - ( ).`);
}

export function optionalPhoneField(label = "El teléfono") {
  return z
    .string({ error: `${label} debe ser un texto.` })
    .trim()
    .max(20, `${label} no debe superar 20 caracteres.`)
    .regex(/^[0-9+\-()\s]*$/, `${label} solo admite números y los símbolos + - ( ).`)
    .nullable()
    .optional();
}

export const idParamsSchema = z.object({ id: idSchema });

export const itemIdParamsSchema = z.object({ itemId: idSchema });

/** Convierte los issues de Zod en [{ campo, mensaje }]. */
export function formatearErroresZod(error) {
  return error.issues.map((issue) => ({
    campo: issue.path.length ? issue.path.join(".") : "(cuerpo)",
    mensaje: issue.message,
  }));
}

/** Refina objetos parciales para exigir al menos un campo a actualizar. */
export function requerirAlMenosUnCampo(schema, message = "Debes enviar al menos un campo para actualizar.") {
  return schema.refine((value) => Object.keys(value).length > 0, {
    message,
    path: [],
  });
}
