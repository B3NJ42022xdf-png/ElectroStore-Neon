import { Router } from "express";
import { getCart, addItem, updateItem, removeItem, clearCart } from "../controllers/cart.controller.js";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();
router.use(requireAuth);
router.get("/", getCart);
router.post("/items", addItem);
router.put("/items/:itemId", updateItem);
router.delete("/items/:itemId", removeItem);
router.delete("/", clearCart);
export default router;
