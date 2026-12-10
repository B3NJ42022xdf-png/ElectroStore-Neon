import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { validar } from "../middlewares/validar.js";
import { contactoSchema } from "../schemas/contacto.schema.js";

const router = Router();

router.post("/", validar(contactoSchema), asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  // Demo: log contact message. In production integrate email/provider.
  console.log("📩 Contacto:", { name, email, subject, message, at: new Date().toISOString() });
  res.json({ ok: true, message: "Mensaje recibido. Te responderemos pronto." });
}));

export default router;
