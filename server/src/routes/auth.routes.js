import { Router } from "express";
import { register, login, adminLogin, logout, me, updateProfile, changePassword, forgotPassword, resetPassword } from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/auth.js";
import { createRateLimiter } from "../middlewares/rateLimit.js";
import { validar } from "../middlewares/validar.js";
import { registroSchema, loginSchema, actualizarPerfilSchema, cambiarPasswordSchema, recuperarPasswordSchema, resetPasswordSchema } from "../schemas/usuario.schema.js";

const router = Router();
const loginLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 8, message: "Demasiados intentos de inicio de sesión. Intenta en 15 minutos." });
const forgotLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 5, message: "Demasiadas solicitudes. Intenta más tarde." });

router.post("/register", validar(registroSchema), register);
router.post("/login", loginLimiter, validar(loginSchema), login);
router.post("/admin/login", loginLimiter, validar(loginSchema), adminLogin);
router.post("/logout", logout);
router.get("/me", requireAuth, me);
router.put("/profile", requireAuth, validar(actualizarPerfilSchema), updateProfile);
router.put("/password", requireAuth, validar(cambiarPasswordSchema), changePassword);
router.post("/forgot-password", forgotLimiter, validar(recuperarPasswordSchema), forgotPassword);
router.post("/reset-password", validar(resetPasswordSchema), resetPassword);

export default router;
