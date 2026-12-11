import { Router } from "express";
import { requireAuth, requireRole } from "../middlewares/auth.js";
import { validar, validarParams } from "../middlewares/validar.js";
import { idParamsSchema } from "../schemas/common.js";
import { adminCrearClienteSchema, adminActualizarClienteSchema } from "../schemas/usuario.schema.js";
import { crearCategoriaSchema, actualizarCategoriaSchema } from "../schemas/categoria.schema.js";
import { crearMarcaSchema, actualizarMarcaSchema } from "../schemas/marca.schema.js";
import { productoCrearSchema, productoActualizarSchema } from "../schemas/producto.schema.js";
import { crearPromocionSchema, actualizarPromocionSchema } from "../schemas/promocion.schema.js";
import { actualizarEstadoPedidoSchema } from "../schemas/pedido.schema.js";
import { actualizarStockSchema } from "../schemas/inventario.schema.js";
import { actualizarConfigSchema } from "../schemas/configuracion.schema.js";
import { dashboard, customers, getCustomer, createCustomer, updateCustomer, toggleCustomerActive, inventory, updateStock, inventoryMovements, reports, getStoreConfig, updateStoreConfig } from "../controllers/admin.controller.js";
import { adminListProducts, adminGetProduct, adminCreateProduct, adminUpdateProduct, adminDeleteProduct } from "../controllers/product.controller.js";
import { adminListCategories, adminGetCategory, createCategory, updateCategory, deleteCategory } from "../controllers/category.controller.js";
import { adminListBrands, adminGetBrand, createBrand, updateBrand, deleteBrand } from "../controllers/brand.controller.js";
import { adminListPromotions, adminGetPromotion, createPromotion, updatePromotion, deletePromotion } from "../controllers/promotion.controller.js";
import { adminListOrders, adminGetOrder, adminUpdateOrderStatus, adminDeleteOrder } from "../controllers/order.controller.js";

const router = Router();
router.use(requireAuth, requireRole("ADMIN"));

router.get("/dashboard", dashboard);

router.get("/products", adminListProducts);
router.get("/products/:id", validarParams(idParamsSchema), adminGetProduct);
router.post("/products", validar(productoCrearSchema), adminCreateProduct);
router.put("/products/:id", validarParams(idParamsSchema), validar(productoActualizarSchema), adminUpdateProduct);
router.patch("/products/:id", validarParams(idParamsSchema), validar(productoActualizarSchema), adminUpdateProduct);
router.delete("/products/:id", validarParams(idParamsSchema), adminDeleteProduct);

router.get("/categories", adminListCategories);
router.get("/categories/:id", validarParams(idParamsSchema), adminGetCategory);
router.post("/categories", validar(crearCategoriaSchema), createCategory);
router.put("/categories/:id", validarParams(idParamsSchema), validar(actualizarCategoriaSchema), updateCategory);
router.patch("/categories/:id", validarParams(idParamsSchema), validar(actualizarCategoriaSchema), updateCategory);
router.delete("/categories/:id", validarParams(idParamsSchema), deleteCategory);

router.get("/brands", adminListBrands);
router.get("/brands/:id", validarParams(idParamsSchema), adminGetBrand);
router.post("/brands", validar(crearMarcaSchema), createBrand);
router.put("/brands/:id", validarParams(idParamsSchema), validar(actualizarMarcaSchema), updateBrand);
router.patch("/brands/:id", validarParams(idParamsSchema), validar(actualizarMarcaSchema), updateBrand);
router.delete("/brands/:id", validarParams(idParamsSchema), deleteBrand);

router.get("/customers", customers);
router.get("/customers/:id", validarParams(idParamsSchema), getCustomer);
router.post("/customers", validar(adminCrearClienteSchema), createCustomer);
router.put("/customers/:id", validarParams(idParamsSchema), validar(adminActualizarClienteSchema), updateCustomer);
router.patch("/customers/:id", validarParams(idParamsSchema), validar(adminActualizarClienteSchema), updateCustomer);
router.patch("/customers/:id/toggle", validarParams(idParamsSchema), toggleCustomerActive);

router.get("/orders", adminListOrders);
router.get("/orders/:id", validarParams(idParamsSchema), adminGetOrder);
router.patch("/orders/:id/status", validarParams(idParamsSchema), validar(actualizarEstadoPedidoSchema), adminUpdateOrderStatus);
router.delete("/orders/:id", validarParams(idParamsSchema), adminDeleteOrder);

router.get("/promotions", adminListPromotions);
router.get("/promotions/:id", validarParams(idParamsSchema), adminGetPromotion);
router.post("/promotions", validar(crearPromocionSchema), createPromotion);
router.put("/promotions/:id", validarParams(idParamsSchema), validar(actualizarPromocionSchema), updatePromotion);
router.patch("/promotions/:id", validarParams(idParamsSchema), validar(actualizarPromocionSchema), updatePromotion);
router.delete("/promotions/:id", validarParams(idParamsSchema), deletePromotion);

router.get("/inventory", inventory);
router.patch("/inventory/:id/stock", validarParams(idParamsSchema), validar(actualizarStockSchema), updateStock);
router.get("/inventory/movements", inventoryMovements);

router.get("/reports", reports);
router.get("/config", getStoreConfig);
router.put("/config", validar(actualizarConfigSchema), updateStoreConfig);
router.patch("/config", validar(actualizarConfigSchema), updateStoreConfig);

export default router;
