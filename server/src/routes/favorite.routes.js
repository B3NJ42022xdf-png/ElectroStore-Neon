import { Router } from "express";
import { requireAuth } from "../middlewares/auth.js";
import { listFavorites, toggleFavorite } from "../controllers/favorite.controller.js";
const router = Router();
router.use(requireAuth);
router.get("/", listFavorites);
router.post("/toggle", toggleFavorite);
export default router;
