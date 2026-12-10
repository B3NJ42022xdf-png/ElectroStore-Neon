import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listPublicPromotions = asyncHandler(async (_req, res) => {
  const now = new Date();
  const items = await prisma.promotion.findMany({
    where: { isActive: true, startsAt: { lte: now }, endsAt: { gte: now } },
    include: { product: { include: { images: { take: 1, orderBy: { isPrimary: "desc" } } } } },
    orderBy: { createdAt: "desc" },
  });
  res.json({ ok: true, items });
});

export const adminListPromotions = asyncHandler(async (_req, res) => {
  const items = await prisma.promotion.findMany({ include: { product: true }, orderBy: { createdAt: "desc" } });
  res.json({ ok: true, items });
});

export const createPromotion = asyncHandler(async (req, res) => {
  const { name, description, type, value, startsAt, endsAt, isActive, productId, bannerUrl } = req.body;
  if (!name || !value || !startsAt || !endsAt) throw new ApiError(400, "Faltan campos obligatorios.");
  const item = await prisma.promotion.create({
    data: { name, description, type: type || "PORCENTAJE", value: Number(value), startsAt: new Date(startsAt), endsAt: new Date(endsAt), isActive: isActive !== undefined ? Boolean(isActive) : true, productId: productId ? Number(productId) : null, bannerUrl },
  });
  res.status(201).json({ ok: true, item });
});

export const updatePromotion = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const { name, description, type, value, startsAt, endsAt, isActive, productId, bannerUrl } = req.body;
  const item = await prisma.promotion.update({
    where: { id },
    data: {
      ...(name !== undefined ? { name } : {}),
      ...(description !== undefined ? { description } : {}),
      ...(type !== undefined ? { type } : {}),
      ...(value !== undefined ? { value: Number(value) } : {}),
      ...(startsAt !== undefined ? { startsAt: new Date(startsAt) } : {}),
      ...(endsAt !== undefined ? { endsAt: new Date(endsAt) } : {}),
      ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
      ...(productId !== undefined ? { productId: productId ? Number(productId) : null } : {}),
      ...(bannerUrl !== undefined ? { bannerUrl } : {}),
    },
  });
  res.json({ ok: true, item });
});

export const deletePromotion = asyncHandler(async (req, res) => {
  await prisma.promotion.delete({ where: { id: Number(req.params.id) } });
  res.status(204).end();
});

export const adminGetPromotion = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const item = await prisma.promotion.findUnique({ where: { id }, include: { product: true } });
  if (!item) throw new ApiError(404, "Promoción no encontrada.");
  res.json({ ok: true, item });
});
