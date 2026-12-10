import { z } from "zod";
import { idSchema, quantityField } from "./common.js";

export const agregarItemSchema = z.object({
  productId: idSchema,
  quantity: quantityField("La cantidad").optional(),
});

export const actualizarItemSchema = z.object({
  quantity: quantityField("La cantidad"),
});
