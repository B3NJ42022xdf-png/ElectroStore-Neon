import { Router } from "express";
import { requireAuth } from "../middlewares/auth.js";
import { listFavorites, toggleFavorite } from "../controllers/favorite.controller.js";
import { validar } from "../middlewares/validar.js";
import { toggleFavoritoSchema } from "../schemas/favorito.schema.js";

const router = Router();
router.use(requireAuth);
router.get("/", listFavorites);
router.post("/toggle", validar(toggleFavoritoSchema), toggleFavorite);
export default router;
