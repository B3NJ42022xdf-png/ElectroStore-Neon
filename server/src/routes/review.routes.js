import { Router } from "express";
import { requireAuth, requireRole } from "../middlewares/auth.js";
import { createReview, listReviews, getReview, updateReview, deleteReview } from "../controllers/review.controller.js";
import { validarQuery, validar, validarParams } from "../middlewares/validar.js";
import { idParamsSchema } from "../schemas/common.js";
import { resenaQuerySchema, resenaBase, crearResenaSchema, actualizarResenaSchema } from "../schemas/resena.schema.js";

const router = Router();
router.get("/", validarQuery(resenaQuerySchema), listReviews);
router.post("/", requireAuth, validar(crearResenaSchema), createReview);
router.get("/:id", validarParams(idParamsSchema), getReview);
router.put("/:id", requireAuth, requireRole("ADMIN"), validarParams(idParamsSchema), validar(resenaBase), updateReview);
router.patch("/:id", requireAuth, requireRole("ADMIN"), validarParams(idParamsSchema), validar(actualizarResenaSchema), updateReview);
router.delete("/:id", requireAuth, requireRole("ADMIN"), validarParams(idParamsSchema), deleteReview);
export default router;
