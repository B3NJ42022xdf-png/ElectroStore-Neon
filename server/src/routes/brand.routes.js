import { Router } from "express";
import { listBrands, getBrandBySlug } from "../controllers/brand.controller.js";
import { validarParams } from "../middlewares/validar.js";
import { z } from "zod";
import { textField } from "../schemas/common.js";

const router = Router();
const slugParamsSchema = z.object({ slug: textField("El identificador de la marca", { min: 1, max: 120 }) });
router.get("/", listBrands);
router.get("/:slug", validarParams(slugParamsSchema), getBrandBySlug);

export default router;
