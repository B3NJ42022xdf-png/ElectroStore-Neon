import { z } from "zod";
import { optionalIdSchema, optionalTextField } from "./common.js";

export const crearPedidoSchema = z.object({
  addressId: optionalIdSchema,
  notes: optionalTextField("Las notas", { max: 1000 }),
});

export const actualizarEstadoPedidoSchema = z.object({
  status: z.enum(
    ["PENDIENTE", "PAGADO", "PREPARANDO", "ENVIADO", "ENTREGADO", "CANCELADO"],
    { error: "El estado del pedido no es válido." }
  ),
});
