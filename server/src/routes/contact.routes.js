import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";

const router = Router();

router.post("/", asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !message) throw new ApiError(400, "Nombre, correo y mensaje son obligatorios.");
  // Demo: log contact message. In production integrate email/provider.
  console.log("📩 Contacto:", { name, email, subject, message, at: new Date().toISOString() });
  res.json({ ok: true, message: "Mensaje recibido. Te responderemos pronto." });
}));

export default router;
