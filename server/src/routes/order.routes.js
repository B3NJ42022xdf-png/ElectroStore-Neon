import { Router } from "express";
import { requireAuth } from "../middlewares/auth.js";
import { createOrder, myOrders, myOrderDetail } from "../controllers/order.controller.js";
import { validar, validarParams } from "../middlewares/validar.js";
import { idParamsSchema } from "../schemas/common.js";
import { crearPedidoSchema } from "../schemas/pedido.schema.js";

const router = Router();
router.use(requireAuth);
router.post("/", validar(crearPedidoSchema), createOrder);
router.get("/mine", myOrders);
router.get("/:id", validarParams(idParamsSchema), myOrderDetail);
export default router;
