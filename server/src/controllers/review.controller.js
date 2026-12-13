import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createReview = asyncHandler(async (req, res) => {
  const { productId, rating, comment } = req.body;
  const pid = Number(productId);
  const r = Number(rating);
  if (!pid || r < 1 || r > 5) throw new ApiError(400, "Calificación inválida.");
  const product = await prisma.product.findUnique({ where: { id: pid } });
  if (!product) throw new ApiError(400, "Producto no encontrado.");
  const review = await prisma.review.create({
    data: { userId: req.user.id, productId: pid, rating: r, comment: comment?.trim() || null },
  });
  res.status(201).json({ ok: true, review });
});

export const listReviews = asyncHandler(async (req, res) => {
  const { productId, q, page, limit } = req.validatedQuery;
  const where = {
    ...(productId && { productId }),
    ...(q && { comment: { contains: q, mode: "insensitive" } }),
  };
  const [items, total] = await prisma.$transaction([
    prisma.review.findMany({
      where, skip: (page - 1) * limit, take: limit,
      include: {
        user: { select: { firstName: true, lastName: true, avatarUrl: true } },
        product: { select: { id: true, name: true, slug: true } },
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    }),
    prisma.review.count({ where }),
  ], { isolationLevel: "RepeatableRead" });
  res.json({ ok: true, items, data: items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } });
});

export const getReview = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const review = await prisma.review.findUnique({
    where: { id },
    include: {
      user: { select: { firstName: true, lastName: true, avatarUrl: true } },
      product: { select: { id: true, name: true, slug: true } },
    },
  });
  if (!review) throw new ApiError(404, "Reseña no encontrada.");
  res.json({ ok: true, review });
});

export const updateReview = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review) throw new ApiError(404, "Reseña no encontrada.");
  const { rating, comment } = req.body;
  const data = {};
  if (rating !== undefined) data.rating = Number(rating);
  if (req.method === "PUT" || comment !== undefined) data.comment = comment?.trim() || null;
  const updated = await prisma.review.update({
    where: { id },
    data,
    include: { user: { select: { firstName: true, lastName: true, avatarUrl: true } } },
  });
  res.json({ ok: true, review: updated });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review) throw new ApiError(404, "Reseña no encontrada.");
  await prisma.review.delete({ where: { id } });
  res.status(204).end();
});
