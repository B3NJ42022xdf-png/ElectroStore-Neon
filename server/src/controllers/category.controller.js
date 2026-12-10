import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const slugify = (t) => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const listCategories = asyncHandler(async (_req, res) => {
  const items = await prisma.category.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, include: { _count: { select: { products: true } } } });
  res.json({ ok: true, items });
});

export const adminListCategories = asyncHandler(async (_req, res) => {
  const items = await prisma.category.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: true } } } });
  res.json({ ok: true, items });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, imageUrl, isActive } = req.body;
  if (!name) throw new ApiError(400, "El nombre es obligatorio.");
  const item = await prisma.category.create({ data: { name: name.trim(), slug: slugify(name), description, imageUrl, isActive: isActive !== undefined ? Boolean(isActive) : true } });
  res.status(201).json({ ok: true, item });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const { name, description, imageUrl, isActive } = req.body;
  const data = {};
  if (name !== undefined) { data.name = name.trim(); data.slug = slugify(name); }
  if (description !== undefined) data.description = description;
  if (imageUrl !== undefined) data.imageUrl = imageUrl;
  if (isActive !== undefined) data.isActive = Boolean(isActive);
  const item = await prisma.category.update({ where: { id }, data });
  res.json({ ok: true, item });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  await prisma.category.delete({ where: { id } });
  res.status(204).end();
});

export const adminGetCategory = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const item = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });
  if (!item) throw new ApiError(404, "Categoría no encontrada.");
  res.json({ ok: true, item });
});

export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const item = await prisma.category.findFirst({
    where: { slug: String(req.params.slug), isActive: true },
    include: { _count: { select: { products: true } } },
  });
  if (!item) throw new ApiError(404, "Categoría no encontrada.");
  res.json({ ok: true, item });
});
