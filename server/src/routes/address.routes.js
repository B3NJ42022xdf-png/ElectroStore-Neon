import { Router } from "express";
import { requireAuth } from "../middlewares/auth.js";
import { listAddresses, getAddress, createAddress, updateAddress, deleteAddress } from "../controllers/address.controller.js";
import { validar, validarParams } from "../middlewares/validar.js";
import { idParamsSchema } from "../schemas/common.js";
import { crearDireccionSchema, actualizarDireccionSchema } from "../schemas/direccion.schema.js";

const router = Router();
router.use(requireAuth);
router.get("/", listAddresses);
router.post("/", validar(crearDireccionSchema), createAddress);
router.get("/:id", validarParams(idParamsSchema), getAddress);
router.put("/:id", validarParams(idParamsSchema), validar(actualizarDireccionSchema), updateAddress);
router.patch("/:id", validarParams(idParamsSchema), validar(actualizarDireccionSchema), updateAddress);
router.delete("/:id", validarParams(idParamsSchema), deleteAddress);
export default router;
