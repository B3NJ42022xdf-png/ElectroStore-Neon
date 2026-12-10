import { z } from "zod";
import {
  optionalEmailField,
  optionalTextField,
  requerirAlMenosUnCampo,
} from "./common.js";

const configuracionBase = z.object({
  storeName: optionalTextField("El nombre de la tienda", { min: 2, max: 80 }),
  currency: z
    .string({ error: "La moneda debe ser un código ISO de 3 letras." })
    .trim()
    .regex(/^[A-Z]{3}$/, "La moneda debe ser un código ISO de 3 letras (ej. PEN).")
    .optional(),
  supportEmail: optionalEmailField("El correo de soporte"),
  phone: optionalTextField("El teléfono", { max: 30 }),
  address: optionalTextField("La dirección", { max: 200 }),
});

export const actualizarConfigSchema = requerirAlMenosUnCampo(configuracionBase);
