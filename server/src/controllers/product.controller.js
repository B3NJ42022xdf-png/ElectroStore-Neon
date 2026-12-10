import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const productInclude = {
  category: true,
  brand: true,
  images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
  specifications: { orderBy: { sortOrder: "asc" } },
};

function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export const listProducts = asyncHandler(async (req, res) => {
  const {
    search, category, brand, minPrice, maxPrice,
    featured, offers, available, sort = "newest", page = "1", limit = "12",
  } = req.query;

  const where = { isActive: true };
  if (search) {
    where.OR = [
      { name: { contains: String(search), mode: "insensitive" } },
      { description: { contains: String(search), mode: "insensitive" } },
      { brand: { name: { contains: String(search), mode: "insensitive" } } },
      { category: { name: { contains: String(search), mode: "insensitive" } } },
    ];
  }
  if (category) where.category = { slug: String(category) };
  if (brand) where.brand = { slug: String(brand) };
  if (featured === "true") where.isFeatured = true;
  if (offers === "true") where.discountPrice = { not: null };
  if (available === "true") where.stock = { gt: 0 };
  if (minPrice || maxPrice) {
    where.price = {};
    if (minPrice) where.price.gte = Number(minPrice);
    if (maxPrice) where.price.lte = Number(maxPrice);
  }

  const orderBy =
    sort === "price_asc" ? { price: "asc" } :
    sort === "price_desc" ? { price: "desc" } :
    sort === "name" ? { name: "asc" } :
    { createdAt: "desc" };

  const take = Math.min(Math.max(Number(limit) || 12, 1), 50);
  const currentPage = Math.max(Number(page) || 1, 1);
  const skip = (currentPage - 1) * take;

  const [items, total] = await Promise.all([
    prisma.product.findMany({ where, include: productInclude, orderBy, skip, take }),
    prisma.product.count({ where }),
  ]);

  res.json({
    ok: true,
    items,
    data: items,
    meta: { page: currentPage, limit: take, total, totalPages: Math.ceil(total / take) },
    total,
    page: currentPage,
    pages: Math.ceil(total / take),
  });
});

export const getProductBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const product = await prisma.product.findFirst({
    where: { OR: [{ slug }, { id: Number.isNaN(Number(slug)) ? -1 : Number(slug) }], isActive: true },
    include: { ...productInclude, reviews: { include: { user: { select: { firstName: true, lastName: true, avatarUrl: true } } }, orderBy: { createdAt: "desc" }, take: 20 } },
  });
  if (!product) throw new ApiError(404, "Producto no encontrado.");
  res.json({ ok: true, product });
});

export const getFeatured = asyncHandler(async (_req, res) => {
  const items = await prisma.product.findMany({
    where: { isActive: true, isFeatured: true },
    include: productInclude,
    take: 8,
    orderBy: { createdAt: "desc" },
  });
  res.json({ ok: true, items });
});

export const getOffers = asyncHandler(async (_req, res) => {
  const items = await prisma.product.findMany({
    where: { isActive: true, discountPrice: { not: null } },
    include: productInclude,
    take: 8,
    orderBy: { updatedAt: "desc" },
  });
  res.json({ ok: true, items });
});

// Admin
export const adminListProducts = asyncHandler(async (req, res) => {
  const { search, page = "1", limit = "20" } = req.query;
  const where = {};
  if (search) {
    where.OR = [
      { name: { contains: String(search), mode: "insensitive" } },
      { sku: { contains: String(search), mode: "insensitive" } },
    ];
  }
  const take = Math.min(Number(limit) || 20, 100);
  const currentPage = Math.max(Number(page) || 1, 1);
  const skip = (currentPage - 1) * take;
  const [items, total] = await Promise.all([
    prisma.product.findMany({ where, include: productInclude, orderBy: { createdAt: "desc" }, skip, take }),
    prisma.product.count({ where }),
  ]);
  res.json({
    ok: true,
    items,
    data: items,
    meta: { page: currentPage, limit: take, total, totalPages: Math.ceil(total / take) },
    total,
    page: currentPage,
    pages: Math.ceil(total / take),
  });
});

export const adminGetProduct = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const product = await prisma.product.findUnique({ where: { id }, include: productInclude });
  if (!product) throw new ApiError(404, "Producto no encontrado.");
  res.json({ ok: true, product });
});

export const adminCreateProduct = asyncHandler(async (req, res) => {
  const { name, description, price, discountPrice, stock, sku, categoryId, brandId, isFeatured, isActive, images, specifications } = req.body;
  if (!name || !description || price == null || !sku || !categoryId || !brandId) {
    throw new ApiError(400, "Faltan campos obligatorios del producto.");
  }
  const baseSlug = slugify(name);
  const slug = `${baseSlug}-${Date.now().toString(36)}`;
  const product = await prisma.product.create({
    data: {
      name: name.trim(),
      slug,
      description: description.trim(),
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : null,
      stock: Number(stock) || 0,
      sku: String(sku).trim(),
      categoryId: Number(categoryId),
      brandId: Number(brandId),
      isFeatured: Boolean(isFeatured),
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      images: images?.length ? { create: images.map((img, i) => ({ url: img.url, altText: img.altText || name, isPrimary: Boolean(img.isPrimary) || i === 0, sortOrder: i })) } : undefined,
      specifications: specifications?.length ? { create: specifications.map((s, i) => ({ key: s.key, value: s.value, sortOrder: i })) } : undefined,
    },
    include: productInclude,
  });
  res.status(201).json({ ok: true, product });
});

export const adminUpdateProduct = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const { name, description, price, discountPrice, stock, sku, categoryId, brandId, isFeatured, isActive, images, specifications } = req.body;
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, "Producto no encontrado.");

  const data = {};
  if (name !== undefined) { data.name = name.trim(); data.slug = `${slugify(name)}-${id}`; }
  if (description !== undefined) data.description = description.trim();
  if (price !== undefined) data.price = Number(price);
  if (discountPrice !== undefined) data.discountPrice = discountPrice === "" || discountPrice === null ? null : Number(discountPrice);
  if (stock !== undefined) data.stock = Number(stock);
  if (sku !== undefined) data.sku = String(sku).trim();
  if (categoryId !== undefined) data.categoryId = Number(categoryId);
  if (brandId !== undefined) data.brandId = Number(brandId);
  if (isFeatured !== undefined) data.isFeatured = Boolean(isFeatured);
  if (isActive !== undefined) data.isActive = Boolean(isActive);

  const tx = [prisma.product.update({ where: { id }, data })];
  if (Array.isArray(images)) {
    tx.push(prisma.productImage.deleteMany({ where: { productId: id } }));
    if (images.length) {
      tx.push(prisma.productImage.createMany({ data: images.map((img, i) => ({ productId: id, url: img.url, altText: img.altText || name || existing.name, isPrimary: Boolean(img.isPrimary) || i === 0, sortOrder: i })) }));
    }
  }
  if (Array.isArray(specifications)) {
    tx.push(prisma.productSpecification.deleteMany({ where: { productId: id } }));
    if (specifications.length) {
      tx.push(prisma.productSpecification.createMany({ data: specifications.map((s, i) => ({ productId: id, key: s.key, value: s.value, sortOrder: i })) }));
    }
  }
  await prisma.$transaction(tx);
  const product = await prisma.product.findUnique({ where: { id }, include: productInclude });
  res.json({ ok: true, product });
});

export const adminDeleteProduct = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  await prisma.product.delete({ where: { id } });
  res.status(204).end();
});
