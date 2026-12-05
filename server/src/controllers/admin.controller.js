import fs from "fs";
import path from "path";
import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const configPath = path.resolve(process.cwd(), "server/data/store-config.json");

function readConfig() {
  try { return JSON.parse(fs.readFileSync(configPath, "utf8")); } catch { return { storeName: "ElectroStore-Neon", currency: "PEN", supportEmail: "soporte@electrostore.pe", phone: "+51 999 999 999", address: "Lima, Perú" }; }
}
function writeConfig(data) {
  fs.mkdirSync(path.dirname(configPath), { recursive: true });
  fs.writeFileSync(configPath, JSON.stringify(data, null, 2));
}

export const dashboard = asyncHandler(async (_req, res) => {
  const [products, customers, orders, revenueAgg, lowStock, recentOrders, categories, brands] = await Promise.all([
    prisma.product.count(),
    prisma.user.count({ where: { role: { name: "CUSTOMER" } } }),
    prisma.order.count(),
    prisma.order.aggregate({ _sum: { total: true }, where: { status: { not: "CANCELADO" } } }),
    prisma.product.findMany({ where: { isActive: true, stock: { lte: 5 } }, include: { category: true, brand: true }, orderBy: { stock: "asc" }, take: 10 }),
    prisma.order.findMany({ include: { user: { select: { firstName: true, lastName: true, email: true } } }, orderBy: { createdAt: "desc" }, take: 6 }),
    prisma.category.count(),
    prisma.brand.count(),
  ]);

  // sales last 7 days
  const since = new Date(); since.setDate(since.getDate() - 6); since.setHours(0,0,0,0);
  const orders7 = await prisma.order.findMany({ where: { createdAt: { gte: since }, status: { not: "CANCELADO" } }, select: { createdAt: true, total: true } });
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("es-PE", { weekday: "short", day: "2-digit" });
    const dayTotal = orders7.filter(o => o.createdAt.toISOString().slice(0,10) === key).reduce((s,o)=>s+Number(o.total),0);
    days.push({ key, label, total: dayTotal });
  }

  res.json({
    ok: true,
    stats: {
      products, customers, orders, categories, brands,
      revenue: Number(revenueAgg._sum.total || 0),
      lowStockCount: lowStock.length,
    },
    salesChart: days,
    lowStock,
    recentOrders,
  });
});

export const customers = asyncHandler(async (_req, res) => {
  const items = await prisma.user.findMany({
    where: { role: { name: "CUSTOMER" } },
    select: { id: true, firstName: true, lastName: true, email: true, phone: true, isActive: true, createdAt: true, lastLoginAt: true, _count: { select: { orders: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json({ ok: true, items });
});

export const toggleCustomerActive = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user) throw new ApiError(404, "Cliente no encontrado.");
  if (user.role.name === "ADMIN") throw new ApiError(400, "No puedes desactivar un administrador.");
  const updated = await prisma.user.update({ where: { id }, data: { isActive: !user.isActive }, select: { id: true, isActive: true } });
  res.json({ ok: true, item: updated });
});

export const inventory = asyncHandler(async (_req, res) => {
  const products = await prisma.product.findMany({
    include: { category: true, brand: true, images: { where: { isPrimary: true }, take: 1 } },
    orderBy: [{ stock: "asc" }, { name: "asc" }],
  });
  res.json({ ok: true, items: products });
});

export const updateStock = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const { stock, reason } = req.body;
  const nextStock = Number(stock);
  if (Number.isNaN(nextStock) || nextStock < 0) throw new ApiError(400, "Stock inválido.");
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new ApiError(404, "Producto no encontrado.");
  const diff = nextStock - product.stock;
  const [updated] = await prisma.$transaction([
    prisma.product.update({ where: { id }, data: { stock: nextStock } }),
    prisma.inventoryMovement.create({
      data: { productId: id, userId: req.user.id, type: "AJUSTE", quantity: diff, reason: reason || "Ajuste manual desde panel admin" },
    }),
  ]);
  res.json({ ok: true, item: updated });
});

export const inventoryMovements = asyncHandler(async (_req, res) => {
  const items = await prisma.inventoryMovement.findMany({
    include: { product: { select: { name: true, sku: true } }, user: { select: { firstName: true, lastName: true } } },
    orderBy: { createdAt: "desc" }, take: 100,
  });
  res.json({ ok: true, items });
});

export const reports = asyncHandler(async (_req, res) => {
  const [totalRevenue, ordersByStatus, topProducts, monthly] = await Promise.all([
    prisma.order.aggregate({ _sum: { total: true }, _count: true, where: { status: { not: "CANCELADO" } } }),
    prisma.order.groupBy({ by: ["status"], _count: { _all: true }, _sum: { total: true } }),
    prisma.orderItem.groupBy({ by: ["productId", "productName"], _sum: { quantity: true, lineTotal: true }, orderBy: { _sum: { quantity: "desc" } }, take: 5 }),
    prisma.order.findMany({ where: { status: { not: "CANCELADO" } }, select: { createdAt: true, total: true } }),
  ]);

  const monthMap = {};
  for (const o of monthly) {
    const k = o.createdAt.toISOString().slice(0, 7);
    monthMap[k] = (monthMap[k] || 0) + Number(o.total);
  }
  const monthlySales = Object.entries(monthMap).sort(([a],[b])=>a.localeCompare(b)).slice(-6).map(([month, total]) => ({ month, total }));

  res.json({
    ok: true,
    report: {
      totalRevenue: Number(totalRevenue._sum.total || 0),
      totalOrders: totalRevenue._count,
      ordersByStatus,
      topProducts,
      monthlySales,
    },
  });
});

export const getStoreConfig = asyncHandler(async (_req, res) => {
  res.json({ ok: true, config: readConfig() });
});

export const updateStoreConfig = asyncHandler(async (req, res) => {
  const current = readConfig();
  const next = { ...current, ...req.body };
  writeConfig(next);
  res.json({ ok: true, config: next });
});


export const getCustomer = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) throw new ApiError(400, "ID inválido.");
  const item = await prisma.user.findFirst({
    where: { id, role: { name: "CUSTOMER" } },
    select: { id:true, firstName:true, lastName:true, email:true, phone:true, isActive:true, createdAt:true, lastLoginAt:true, role:{select:{name:true}}, _count:{select:{orders:true}} },
  });
  if (!item) throw new ApiError(404, "Cliente no encontrado.");
  res.json({ ok: true, item });
});

export const createCustomer = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, phone, password, isActive } = req.body;
  if (!firstName || !lastName || !email || !password) throw new ApiError(400, "Nombre, apellido, correo y contraseña son obligatorios.");
  if (password.length < 8) throw new ApiError(400, "La contraseña debe tener al menos 8 caracteres.");
  const emailNorm = String(email).toLowerCase().trim();
  const exists = await prisma.user.findUnique({ where: { email: emailNorm } });
  if (exists) throw new ApiError(409, "El correo ya está registrado.");
  const role = await prisma.role.upsert({ where: { name: "CUSTOMER" }, update: {}, create: { name: "CUSTOMER", description: "Cliente" } });
  const bcrypt = await import("bcryptjs");
  const passwordHash = await bcrypt.default.hash(password, 12);
  const item = await prisma.user.create({
    data: { firstName: String(firstName).trim(), lastName: String(lastName).trim(), email: emailNorm, phone: phone ? String(phone).trim() : null, passwordHash, isActive: isActive !== undefined ? Boolean(isActive) : true, roleId: role.id, cart: { create: {} } },
    select: { id:true, firstName:true, lastName:true, email:true, phone:true, isActive:true, createdAt:true, lastLoginAt:true, _count:{select:{orders:true}} },
  });
  res.status(201).json({ ok: true, item });
});

export const updateCustomer = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) throw new ApiError(400, "ID inválido.");
  const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!existing || existing.role.name !== "CUSTOMER") throw new ApiError(404, "Cliente no encontrado.");
  const { firstName, lastName, email, phone, password, isActive } = req.body;
  const data = {};
  if (firstName !== undefined) data.firstName = String(firstName).trim();
  if (lastName !== undefined) data.lastName = String(lastName).trim();
  if (phone !== undefined) data.phone = String(phone).trim() || null;
  if (isActive !== undefined) data.isActive = Boolean(isActive);
  if (email !== undefined) {
    const emailNorm = String(email).toLowerCase().trim();
    const other = await prisma.user.findUnique({ where: { email: emailNorm } });
    if (other && other.id !== id) throw new ApiError(409, "El correo ya está registrado por otro usuario.");
    data.email = emailNorm;
  }
  if (password) {
    if (String(password).length < 8) throw new ApiError(400, "La contraseña debe tener al menos 8 caracteres.");
    const bcrypt = await import("bcryptjs");
    data.passwordHash = await bcrypt.default.hash(String(password), 12);
  }
  const item = await prisma.user.update({
    where: { id },
    data,
    select: { id:true, firstName:true, lastName:true, email:true, phone:true, isActive:true, createdAt:true, lastLoginAt:true, _count:{select:{orders:true}} },
  });
  res.json({ ok: true, item });
});
