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
  const result = await prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({
      where: { userId: req.user.id },
      include: { items: { include: { product: true } } },
    });
    if (!cart || cart.items.length === 0) throw new ApiError(400, "Tu carrito está vacío.");
  
    let address = null;
    if (addressId) {
      address = await tx.address.findFirst({ where: { id: Number(addressId), userId: req.user.id } });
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
      const reserved = await tx.product.updateMany({
        where: { id: item.productId, isActive: true, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } },
      });
      if (!reserved.count) throw new ApiError(409, "Disponibilidad modificada. Revisa tu carrito.");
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

    const removed = await tx.cartItem.deleteMany({
      where: { cartId: cart.id, OR: cart.items.map(({id, quantity}) => ({id, quantity})) },
    });
    if (removed.count !== cart.items.length) throw new ApiError(409, "El carrito cambió. Vuelve a intentarlo.");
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
  if (!allowed.includes(status)) throw new ApiError(400, "Estado inválido");
  const order = await prisma.$transaction(async tx => {
    const current = await tx.order.findUnique({ where: { id }, include: { items: true } });
    if (!current) throw new ApiError(404, "Pedido no encontrado.");
    if (current.status !== status) {
      if (["CANCELADO", "ENTREGADO"].includes(current.status) ||
          (current.status === "ENVIADO" && status !== "ENTREGADO")) {
        throw new ApiError(409, "El pedido ya no admite ese cambio.");
      }
      const changed = await tx.order.updateMany({ where: { id, status: current.status }, data: { status } });
      if (!changed.count) throw new ApiError(409, "El pedido cambió. Actualiza la lista.");
      if (status === "CANCELADO") {
        for (const { productId, quantity } of current.items) {
          await tx.product.update({ where: { id: productId }, data: { stock: { increment: quantity } } });
          await tx.inventoryMovement.create({ data: {
            productId, quantity, userId: req.user.id, type: "DEVOLUCION",
            reason: "Cancelación de pedido " + current.orderNumber,
          } });
        }
      }
    }
    return tx.order.findUnique({ where: { id }, include: orderInclude });
  });
  res.json({ ok: true, order });
});

export const adminDeleteOrder = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) throw new ApiError(404, "Pedido no encontrado.");
  if (order.status !== "CANCELADO") throw new ApiError(409, "Solo se pueden eliminar pedidos cancelados.");
  await prisma.$transaction([
    prisma.orderItem.deleteMany({ where: { orderId: id } }),
    prisma.order.delete({ where: { id } }),
  ]);
  res.status(204).end();
});
