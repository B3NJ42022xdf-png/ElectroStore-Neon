import { z } from "zod";
import { optionalTextField, stockField } from "./common.js";

export const actualizarStockSchema = z.object({
  stock: stockField("El stock"),
  reason: optionalTextField("El motivo", { max: 200 }),
});
