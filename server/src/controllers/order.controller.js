import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function orderNumber() {
  const d = new Date();
  const ymd = d.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `ES-${ymd}-${rand}`;
}

const orderInclude = {
  items: { include: { product: { include: { images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 } } } } },
  address: true,
  user: { select: { id: true, firstName: true, lastName: true, email: true } },
};

export const createOrder = asyncHandler(async (req, res) => {
  const { addressId, notes } = req.body;
  const cart = await prisma.cart.findUnique({
    where: { userId: req.user.id },
    include: { items: { include: { product: true } } },
  });
  if (!cart || cart.items.length === 0) throw new ApiError(400, "Tu carrito está vacío.");

  let address = null;
  if (addressId) {
    address = await prisma.address.findFirst({ where: { id: Number(addressId), userId: req.user.id } });
    if (!address) throw new ApiError(400, "Dirección inválida.");
  }

  for (const item of cart.items) {
    if (!item.product.isActive) throw new ApiError(400, `El producto "${item.product.name}" no está disponible.`);
    if (item.product.stock < item.quantity) throw new ApiError(400, `Stock insuficiente para "${item.product.name}".`);
  }

  const subtotal = cart.items.reduce((sum, item) => {
    const unit = Number(item.product.discountPrice ?? item.product.price);
    return sum + unit * item.quantity;
  }, 0);
  const shippingTotal = subtotal >= 500 ? 0 : 19.9;
  const total = subtotal + shippingTotal;

  const result = await prisma.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        userId: req.user.id,
        addressId: address?.id || null,
        orderNumber: orderNumber(),
        status: "PENDIENTE",
        paymentStatus: "DEMO_CONFIRMADO",
        subtotal,
        discountTotal: 0,
        shippingTotal,
        total,
        currency: "PEN",
        notes: notes?.trim() || null,
        shippingAddress: address ? {
          recipient: address.recipient, phone: address.phone, line1: address.line1, line2: address.line2,
          city: address.city, state: address.state, postalCode: address.postalCode, country: address.country, reference: address.reference,
        } : null,
        items: {
          create: cart.items.map((item) => {
            const unit = Number(item.product.discountPrice ?? item.product.price);
            return {
              productId: item.productId,
              productName: item.product.name,
              unitPrice: unit,
              quantity: item.quantity,
              lineTotal: unit * item.quantity,
            };
          }),
        },
      },
    });

    for (const item of cart.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
      await tx.inventoryMovement.create({
        data: {
          productId: item.productId,
          userId: req.user.id,
          type: "VENTA",
          quantity: -item.quantity,
          reason: `Venta pedido ${order.orderNumber}`,
        },
      });
    }

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    return order;
  });

  const order = await prisma.order.findUnique({ where: { id: result.id }, include: orderInclude });
  res.status(201).json({ ok: true, order, message: "Pedido de demostración creado correctamente." });
});

export const myOrders = asyncHandler(async (req, res) => {
  const items = await prisma.order.findMany({ where: { userId: req.user.id }, include: orderInclude, orderBy: { createdAt: "desc" } });
  res.json({ ok: true, items });
});

export const myOrderDetail = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const order = await prisma.order.findFirst({ where: { id, userId: req.user.id }, include: orderInclude });
  if (!order) throw new ApiError(404, "Pedido no encontrado.");
  res.json({ ok: true, order });
});

// Admin
export const adminListOrders = asyncHandler(async (_req, res) => {
  const items = await prisma.order.findMany({ include: orderInclude, orderBy: { createdAt: "desc" }, take: 100 });
  res.json({ ok: true, items });
});

export const adminGetOrder = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const order = await prisma.order.findUnique({ where: { id }, include: orderInclude });
  if (!order) throw new ApiError(404, "Pedido no encontrado.");
  res.json({ ok: true, order });
});

export const adminUpdateOrderStatus = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;
  const allowed = ["PENDIENTE", "PAGADO", "PREPARANDO", "ENVIADO", "ENTREGADO", "CANCELADO"];
  if (!allowed.includes(status)) throw new ApiError(400, "Estado invǭlido.");
  const order = await prisma.order.update({ where: { id }, data: { status }, include: orderInclude });
  res.json({ ok: true, order });
});

export const adminDeleteOrder = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) throw new ApiError(404, "Pedido no encontrado.");
  await prisma.$transaction([
    prisma.orderItem.deleteMany({ where: { orderId: id } }),
    prisma.order.delete({ where: { id } }),
  ]);
  res.status(204).end();
});
