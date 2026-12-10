import { z } from "zod";
import {
  booleanField,
  dateField,
  numberField,
  optionalIdSchema,
  optionalTextField,
  optionalUrlField,
  requerirAlMenosUnCampo,
  textField,
} from "./common.js";

const promocionBase = z.object({
  name: textField("El nombre", { min: 2, max: 120 }),
  description: optionalTextField("La descripción", { max: 500 }),
  type: z
    .enum(["PORCENTAJE", "MONTO_FIJO"], {
      error: "El tipo debe ser PORCENTAJE o MONTO_FIJO.",
    })
    .optional(),
  value: numberField("El valor", { positive: true, max: 99999999.99 }),
  startsAt: dateField("La fecha de inicio"),
  endsAt: dateField("La fecha de fin"),
  isActive: booleanField("El estado activo", { required: false }),
  productId: optionalIdSchema,
  bannerUrl: optionalUrlField("La URL del banner"),
});

export const crearPromocionSchema = promocionBase
  .refine((data) => data.endsAt > data.startsAt, {
    message: "La fecha de fin debe ser posterior a la fecha de inicio.",
    path: ["endsAt"],
  })
  .refine((data) => (data.type ?? "PORCENTAJE") !== "PORCENTAJE" || data.value <= 100, {
    message: "El porcentaje no debe superar 100.",
    path: ["value"],
  });

export const actualizarPromocionSchema = requerirAlMenosUnCampo(
  promocionBase.partial()
);
