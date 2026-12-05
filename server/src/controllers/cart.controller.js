import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const cartInclude = {
  items: {
    include: {
      product: {
        include: { images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] }, brand: true, category: true },
      },
    },
    orderBy: { createdAt: "desc" },
  },
};

async function getOrCreateCart(userId) {
  let cart = await prisma.cart.findUnique({ where: { userId }, include: cartInclude });
  if (!cart) cart = await prisma.cart.create({ data: { userId }, include: cartInclude });
  return cart;
}

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user.id);
  res.json({ ok: true, cart });
});

export const addItem = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const pid = Number(productId);
  const qty = Math.max(1, Number(quantity) || 1);
  const product = await prisma.product.findUnique({ where: { id: pid } });
  if (!product || !product.isActive) throw new ApiError(404, "Producto no disponible.");
  if (product.stock < qty) throw new ApiError(400, "Stock insuficiente.");

  const cart = await getOrCreateCart(req.user.id);
  const existing = await prisma.cartItem.findUnique({ where: { cartId_productId: { cartId: cart.id, productId: pid } } });
  if (existing) {
    const nextQty = Math.min(existing.quantity + qty, product.stock);
    await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: nextQty } });
  } else {
    await prisma.cartItem.create({ data: { cartId: cart.id, productId: pid, quantity: qty } });
  }
  const updated = await getOrCreateCart(req.user.id);
  res.json({ ok: true, cart: updated });
});

export const updateItem = asyncHandler(async (req, res) => {
  const itemId = Number(req.params.itemId);
  const qty = Number(req.body.quantity);
  if (!qty || qty < 1) throw new ApiError(400, "Cantidad inválida.");
  const item = await prisma.cartItem.findUnique({ where: { id: itemId }, include: { cart: true, product: true } });
  if (!item || item.cart.userId !== req.user.id) throw new ApiError(404, "Ítem no encontrado.");
  if (qty > item.product.stock) throw new ApiError(400, "Stock insuficiente.");
  await prisma.cartItem.update({ where: { id: itemId }, data: { quantity: qty } });
  const cart = await getOrCreateCart(req.user.id);
  res.json({ ok: true, cart });
});

export const removeItem = asyncHandler(async (req, res) => {
  const itemId = Number(req.params.itemId);
  const item = await prisma.cartItem.findUnique({ where: { id: itemId }, include: { cart: true } });
  if (!item || item.cart.userId !== req.user.id) throw new ApiError(404, "Ítem no encontrado.");
  await prisma.cartItem.delete({ where: { id: itemId } });
  const cart = await getOrCreateCart(req.user.id);
  res.json({ ok: true, cart });
});

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user.id);
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  res.json({ ok: true, cart: await getOrCreateCart(req.user.id) });
});
