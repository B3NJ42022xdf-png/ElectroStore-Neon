import { prisma } from "../config/prisma.js";

const productoInclude = {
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

async function resolverCategoria(categoria) {
  if (categoria === undefined || categoria === null || categoria === "") return null;
  if (!Number.isNaN(Number(categoria))) {
    const byId = await prisma.category.findUnique({ where: { id: Number(categoria) } });
    return byId;
  }
  const nombre = String(categoria).trim();
  const slug = slugify(nombre);
  return prisma.category.findFirst({
    where: { OR: [{ name: { equals: nombre, mode: "insensitive" } }, { slug }] },
  });
}

async function resolverMarcaPorDefecto() {
  const existing = await prisma.brand.findFirst({ orderBy: { id: "asc" } });
  if (existing) return existing;
  return prisma.brand.create({ data: { name: "Genérico", slug: "generico", isActive: true } });
}

function mapProducto(producto) {
  return {
    id: producto.id,
    nombre: producto.name,
    descripcion: producto.description,
    precio: Number(producto.price),
    stock: producto.stock,
    categoria: producto.category?.name || null,
    categoriaId: producto.categoryId,
    imagen: producto.images?.[0]?.url || null,
    sku: producto.sku,
    slug: producto.slug,
    brand: producto.brand?.name || null,
    createdAt: producto.createdAt,
    updatedAt: producto.updatedAt,
  };
}

export async function listarProductos(req, res) {
  try {
    const productos = await prisma.product.findMany({
      include: productoInclude,
      orderBy: { createdAt: "desc" },
    });
    return res.status(200).json(productos.map(mapProducto));
  } catch (error) {
    return res.status(500).json({ ok: false, message: "Error al listar productos.", error: error.message });
  }
}

export async function obtenerProductoPorId(req, res) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ ok: false, message: "El id debe ser numérico." });

    const producto = await prisma.product.findUnique({ where: { id }, include: productoInclude });
    if (!producto) return res.status(404).json({ ok: false, message: "Producto no encontrado." });

    return res.status(200).json(mapProducto(producto));
  } catch (error) {
    return res.status(500).json({ ok: false, message: "Error al obtener el producto.", error: error.message });
  }
}

export async function crearProducto(req, res) {
  try {
    const { nombre, descripcion, precio, stock, categoria, imagen } = req.productoValidado;
    const category = await resolverCategoria(categoria);
    if (!category) {
      return res.status(400).json({ ok: false, message: "La categoría indicada no existe." });
    }

    const brand = await resolverMarcaPorDefecto();
    const baseSlug = slugify(nombre) || "producto";
    const slug = `${baseSlug}-${Date.now().toString(36)}`;
    const sku = `PRD-${Date.now().toString(36).toUpperCase()}`;

    const producto = await prisma.product.create({
      data: {
        name: nombre,
        description: descripcion,
        price: precio,
        stock,
        slug,
        sku,
        categoryId: category.id,
        brandId: brand.id,
        isActive: true,
        images: {
          create: [{ url: imagen, altText: nombre, isPrimary: true, sortOrder: 0 }],
        },
      },
      include: productoInclude,
    });

    return res.status(201).json(mapProducto(producto));
  } catch (error) {
    if (error?.code === "P2002") {
      return res.status(400).json({ ok: false, message: "Ya existe un producto con datos duplicados (slug/SKU)." });
    }
    return res.status(500).json({ ok: false, message: "Error al crear el producto.", error: error.message });
  }
}

export async function actualizarProducto(req, res) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ ok: false, message: "El id debe ser numérico." });

    const existente = await prisma.product.findUnique({ where: { id }, include: { images: true } });
    if (!existente) return res.status(404).json({ ok: false, message: "Producto no encontrado." });

    const { nombre, descripcion, precio, stock, categoria, imagen } = req.productoValidado;
    const category = await resolverCategoria(categoria);
    if (!category) {
      return res.status(400).json({ ok: false, message: "La categoría indicada no existe." });
    }

    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          name: nombre,
          description: descripcion,
          price: precio,
          stock,
          categoryId: category.id,
          slug: `${slugify(nombre) || "producto"}-${id}`,
        },
      });

      const primary = existente.images.find((img) => img.isPrimary) || existente.images[0];
      if (primary) {
        await tx.productImage.update({ where: { id: primary.id }, data: { url: imagen, altText: nombre, isPrimary: true } });
      } else {
        await tx.productImage.create({ data: { productId: id, url: imagen, altText: nombre, isPrimary: true, sortOrder: 0 } });
      }
    });

    const producto = await prisma.product.findUnique({ where: { id }, include: productoInclude });
    return res.status(200).json(mapProducto(producto));
  } catch (error) {
    if (error?.code === "P2002") {
      return res.status(400).json({ ok: false, message: "Conflicto de datos únicos al actualizar el producto." });
    }
    return res.status(500).json({ ok: false, message: "Error al actualizar el producto.", error: error.message });
  }
}

export async function eliminarProducto(req, res) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ ok: false, message: "El id debe ser numérico." });

    const existente = await prisma.product.findUnique({ where: { id } });
    if (!existente) return res.status(404).json({ ok: false, message: "Producto no encontrado." });

    await prisma.product.delete({ where: { id } });
    return res.status(200).json({ ok: true, message: "Producto eliminado correctamente." });
  } catch (error) {
    if (error?.code === "P2003") {
      return res.status(400).json({
        ok: false,
        message: "No se puede eliminar el producto porque tiene registros relacionados (carrito, pedidos, favoritos, etc.).",
      });
    }
    return res.status(500).json({ ok: false, message: "Error al eliminar el producto.", error: error.message });
  }
}
