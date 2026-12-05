import { Router } from "express";
import { listProducts, getProductBySlug, getFeatured, getOffers } from "../controllers/product.controller.js";

const router = Router();
router.get("/", listProducts);
router.get("/featured", getFeatured);
router.get("/offers", getOffers);
router.get("/:slug", getProductBySlug);

export default router;
