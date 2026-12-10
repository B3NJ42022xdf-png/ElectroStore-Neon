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

const resenaBase = z.object({
  rating: ratingField,
  comment: optionalTextField("El comentario", { max: 1000 }),
});

export const crearResenaSchema = z.object({
  productId: idSchema,
  rating: ratingField,
  comment: optionalTextField("El comentario", { max: 1000 }),
});

export const actualizarResenaSchema = requerirAlMenosUnCampo(resenaBase.partial());

export const resenaQuerySchema = z.object({
  productId: idSchema.optional(),
});
