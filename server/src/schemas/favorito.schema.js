import { z } from "zod";
import { idSchema } from "./common.js";

export const toggleFavoritoSchema = z.object({
  productId: idSchema,
});
