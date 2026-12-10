import { Router } from "express";
import { listProducts, getProductBySlug, getFeatured, getOffers } from "../controllers/product.controller.js";
import { validarParams, validarQuery } from "../middlewares/validar.js";
import { listarProductosQuerySchema, productoSlugParamsSchema } from "../schemas/producto.schema.js";

const router = Router();
router.get("/", validarQuery(listarProductosQuerySchema), listProducts);
router.get("/featured", getFeatured);
router.get("/offers", getOffers);
router.get("/:slug", validarParams(productoSlugParamsSchema), getProductBySlug);

export default router;
