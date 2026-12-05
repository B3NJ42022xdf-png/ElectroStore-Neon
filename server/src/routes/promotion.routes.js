import { Router } from "express";
import { listPublicPromotions } from "../controllers/promotion.controller.js";
const router = Router();
router.get("/", listPublicPromotions);
export default router;
