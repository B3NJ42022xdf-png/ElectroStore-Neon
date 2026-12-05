import { Router } from "express";
import { requireAuth, requireRole } from "../middlewares/auth.js";
import { dashboard, customers, getCustomer, createCustomer, updateCustomer, toggleCustomerActive, inventory, updateStock, inventoryMovements, reports, getStoreConfig, updateStoreConfig } from "../controllers/admin.controller.js";
import { adminListProducts, adminCreateProduct, adminUpdateProduct, adminDeleteProduct } from "../controllers/product.controller.js";
import { adminListCategories, createCategory, updateCategory, deleteCategory } from "../controllers/category.controller.js";
import { adminListBrands, createBrand, updateBrand, deleteBrand } from "../controllers/brand.controller.js";
import { adminListPromotions, createPromotion, updatePromotion, deletePromotion } from "../controllers/promotion.controller.js";
import { adminListOrders, adminUpdateOrderStatus } from "../controllers/order.controller.js";

const router = Router();
router.use(requireAuth, requireRole("ADMIN"));

router.get("/dashboard", dashboard);

router.get("/products", adminListProducts);
router.post("/products", adminCreateProduct);
router.put("/products/:id", adminUpdateProduct);
router.delete("/products/:id", adminDeleteProduct);

router.get("/categories", adminListCategories);
router.post("/categories", createCategory);
router.put("/categories/:id", updateCategory);
router.delete("/categories/:id", deleteCategory);

router.get("/brands", adminListBrands);
router.post("/brands", createBrand);
router.put("/brands/:id", updateBrand);
router.delete("/brands/:id", deleteBrand);

router.get("/customers", customers);
router.get("/customers/:id", getCustomer);
router.post("/customers", createCustomer);
router.put("/customers/:id", updateCustomer);
router.patch("/customers/:id/toggle", toggleCustomerActive);

router.get("/orders", adminListOrders);
router.patch("/orders/:id/status", adminUpdateOrderStatus);

router.get("/promotions", adminListPromotions);
router.post("/promotions", createPromotion);
router.put("/promotions/:id", updatePromotion);
router.delete("/promotions/:id", deletePromotion);

router.get("/inventory", inventory);
router.patch("/inventory/:id/stock", updateStock);
router.get("/inventory/movements", inventoryMovements);

router.get("/reports", reports);
router.get("/config", getStoreConfig);
router.put("/config", updateStoreConfig);

export default router;
