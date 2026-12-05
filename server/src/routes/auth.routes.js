import { Router } from "express";
import { register, login, adminLogin, logout, me, updateProfile, changePassword, forgotPassword, resetPassword } from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/auth.js";
import { createRateLimiter } from "../middlewares/rateLimit.js";

const router = Router();
const loginLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 8, message: "Demasiados intentos de inicio de sesión. Intenta en 15 minutos." });
const forgotLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 5, message: "Demasiadas solicitudes. Intenta más tarde." });

router.post("/register", register);
router.post("/login", loginLimiter, login);
router.post("/admin/login", loginLimiter, adminLogin);
router.post("/logout", logout);
router.get("/me", requireAuth, me);
router.put("/profile", requireAuth, updateProfile);
router.put("/password", requireAuth, changePassword);
router.post("/forgot-password", forgotLimiter, forgotPassword);
router.post("/reset-password", resetPassword);

export default router;
