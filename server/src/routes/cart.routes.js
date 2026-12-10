import { Router } from "express";
import { getCart, addItem, updateItem, removeItem, clearCart } from "../controllers/cart.controller.js";
import { requireAuth } from "../middlewares/auth.js";
import { validar, validarParams } from "../middlewares/validar.js";
import { itemIdParamsSchema } from "../schemas/common.js";
import { agregarItemSchema, actualizarItemSchema } from "../schemas/carrito.schema.js";

const router = Router();
router.use(requireAuth);
router.get("/", getCart);
router.post("/items", validar(agregarItemSchema), addItem);
router.put("/items/:itemId", validarParams(itemIdParamsSchema), validar(actualizarItemSchema), updateItem);
router.delete("/items/:itemId", validarParams(itemIdParamsSchema), removeItem);
router.delete("/", clearCart);
export default router;
