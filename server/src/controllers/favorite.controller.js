import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listFavorites = asyncHandler(async (req, res) => {
  const items = await prisma.favorite.findMany({
    where: { userId: req.user.id },
    include: { product: { include: { images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] }, brand: true, category: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json({ ok: true, items });
});

export const toggleFavorite = asyncHandler(async (req, res) => {
  const productId = Number(req.body.productId);
  if (!productId) throw new ApiError(400, "productId es obligatorio.");
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new ApiError(404, "Producto no encontrado.");
  const existing = await prisma.favorite.findUnique({ where: { userId_productId: { userId: req.user.id, productId } } });
  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    return res.json({ ok: true, liked: false });
  }
  await prisma.favorite.create({ data: { userId: req.user.id, productId } });
  res.json({ ok: true, liked: true });
});
