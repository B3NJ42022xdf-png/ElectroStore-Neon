import { z } from "zod";
import {
  idSchema,
  numberField,
  optionalTextField,
  requerirAlMenosUnCampo,
} from "./common.js";

const ratingField = numberField("La calificación", {
  int: true,
  positive: true,
  max: 5,
});

export const resenaBase = z.object({
  rating: ratingField,
  comment: optionalTextField("El comentario", { max: 1000 }),
});

export const crearResenaSchema = z.object({
  productId: idSchema.pipe(z.number().max(2147483647)),
  rating: ratingField,
  comment: optionalTextField("El comentario", { max: 1000 }),
});

export const actualizarResenaSchema = requerirAlMenosUnCampo(resenaBase.partial());

export const resenaQuerySchema = z.object({
  productId: idSchema.pipe(z.number().max(2147483647)).optional(),
  q: z.string().trim().min(1).max(120).optional(),
  page: z.coerce.number().int().min(1).max(40000000).default(1),
  limit: z.coerce.number().int().positive().max(50).default(10),
});
