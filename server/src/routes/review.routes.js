import { Router } from "express";
import { requireAuth } from "../middlewares/auth.js";
import { createReview, listReviews, getReview, updateReview, deleteReview } from "../controllers/review.controller.js";
import { validar, validarParams } from "../middlewares/validar.js";
import { idParamsSchema } from "../schemas/common.js";
import { crearResenaSchema, actualizarResenaSchema } from "../schemas/resena.schema.js";

const router = Router();
router.get("/", listReviews);
router.post("/", requireAuth, validar(crearResenaSchema), createReview);
router.get("/:id", validarParams(idParamsSchema), getReview);
router.put("/:id", requireAuth, validarParams(idParamsSchema), validar(actualizarResenaSchema), updateReview);
router.patch("/:id", requireAuth, validarParams(idParamsSchema), validar(actualizarResenaSchema), updateReview);
router.delete("/:id", requireAuth, validarParams(idParamsSchema), deleteReview);
export default router;
