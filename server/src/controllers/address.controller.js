import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listAddresses = asyncHandler(async (req, res) => {
  const items = await prisma.address.findMany({ where: { userId: req.user.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] });
  res.json({ ok: true, items });
});

export const getAddress = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const item = await prisma.address.findFirst({ where: { id, userId: req.user.id } });
  if (!item) throw new ApiError(404, "Dirección no encontrada.");
  res.json({ ok: true, item });
});

export const createAddress = asyncHandler(async (req, res) => {
  const { label, recipient, phone, line1, line2, city, state, postalCode, country, reference, isDefault } = req.body;
  if (!recipient || !phone || !line1 || !city || !state) throw new ApiError(400, "Completa los campos obligatorios de la dirección.");
  if (isDefault) await prisma.address.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } });
  const item = await prisma.address.create({
    data: { userId: req.user.id, label, recipient, phone, line1, line2, city, state, postalCode, country: country || "Perú", reference, isDefault: Boolean(isDefault) },
  });
  res.status(201).json({ ok: true, item });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.address.findFirst({ where: { id, userId: req.user.id } });
  if (!existing) throw new ApiError(404, "Dirección no encontrada.");
  const { label, recipient, phone, line1, line2, city, state, postalCode, country, reference, isDefault } = req.body;
  if (isDefault) await prisma.address.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } });
  const item = await prisma.address.update({
    where: { id },
    data: { label, recipient, phone, line1, line2, city, state, postalCode, country, reference, isDefault: isDefault !== undefined ? Boolean(isDefault) : existing.isDefault },
  });
  res.json({ ok: true, item });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.address.findFirst({ where: { id, userId: req.user.id } });
  if (!existing) throw new ApiError(404, "Dirección no encontrada.");
  await prisma.address.delete({ where: { id } });
  res.status(204).end();
});
