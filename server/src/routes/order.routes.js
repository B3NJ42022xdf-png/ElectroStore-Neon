import { Router } from "express";
import { requireAuth } from "../middlewares/auth.js";
import { createOrder, myOrders, myOrderDetail } from "../controllers/order.controller.js";
const router = Router();
router.use(requireAuth);
router.post("/", createOrder);
router.get("/mine", myOrders);
router.get("/:id", myOrderDetail);
export default router;
