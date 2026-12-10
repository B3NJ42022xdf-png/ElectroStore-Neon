import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const slugify = (t) => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const listBrands = asyncHandler(async (_req, res) => {
  const items = await prisma.brand.findMany({ where: { isActive: true }, orderBy: { name: "asc" } });
  res.json({ ok: true, items });
});

export const adminListBrands = asyncHandler(async (_req, res) => {
  const items = await prisma.brand.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: true } } } });
  res.json({ ok: true, items });
});

export const createBrand = asyncHandler(async (req, res) => {
  const { name, logoUrl, isActive } = req.body;
  if (!name) throw new ApiError(400, "El nombre es obligatorio.");
  const item = await prisma.brand.create({ data: { name: name.trim(), slug: slugify(name), logoUrl, isActive: isActive !== undefined ? Boolean(isActive) : true } });
  res.status(201).json({ ok: true, item });
});

export const updateBrand = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const { name, logoUrl, isActive } = req.body;
  const data = {};
  if (name !== undefined) { data.name = name.trim(); data.slug = slugify(name); }
  if (logoUrl !== undefined) data.logoUrl = logoUrl;
  if (isActive !== undefined) data.isActive = Boolean(isActive);
  const item = await prisma.brand.update({ where: { id }, data });
  res.json({ ok: true, item });
});

export const deleteBrand = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  await prisma.brand.delete({ where: { id } });
  res.status(204).end();
});

export const adminGetBrand = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const item = await prisma.brand.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });
  if (!item) throw new ApiError(404, "Marca no encontrada.");
  res.json({ ok: true, item });
});

export const getBrandBySlug = asyncHandler(async (req, res) => {
  const item = await prisma.brand.findFirst({
    where: { slug: String(req.params.slug), isActive: true },
    include: { _count: { select: { products: true } } },
  });
  if (!item) throw new ApiError(404, "Marca no encontrada.");
  res.json({ ok: true, item });
});
