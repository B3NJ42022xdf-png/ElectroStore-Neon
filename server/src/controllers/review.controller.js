import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createReview = asyncHandler(async (req, res) => {
  const { productId, rating, comment } = req.body;
  const pid = Number(productId);
  const r = Number(rating);
  if (!pid || r < 1 || r > 5) throw new ApiError(400, "Calificación inválida.");
  const product = await prisma.product.findUnique({ where: { id: pid } });
  if (!product) throw new ApiError(404, "Producto no encontrado.");
  const review = await prisma.review.upsert({
    where: { userId_productId: { userId: req.user.id, productId: pid } },
    update: { rating: r, comment: comment?.trim() || null },
    create: { userId: req.user.id, productId: pid, rating: r, comment: comment?.trim() || null },
  });
  res.status(201).json({ ok: true, review });
});
