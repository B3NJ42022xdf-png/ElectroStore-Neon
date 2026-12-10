import { Router } from "express";
import { listCategories, getCategoryBySlug } from "../controllers/category.controller.js";
import { validarParams } from "../middlewares/validar.js";
import { z } from "zod";
import { textField } from "../schemas/common.js";

const router = Router();
const slugParamsSchema = z.object({ slug: textField("El identificador de la categoría", { min: 1, max: 120 }) });
router.get("/", listCategories);
router.get("/:slug", validarParams(slugParamsSchema), getCategoryBySlug);

export default router;
