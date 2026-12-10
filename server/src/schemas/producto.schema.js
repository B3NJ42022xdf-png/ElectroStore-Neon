import { z } from "zod";
import {
  booleanField,
  idSchema,
  moneyField,
  numberField,
  optionalMoneyField,
  optionalTextField,
  priceField,
  requerirAlMenosUnCampo,
  stockField,
  textField,
  urlField,
} from "./common.js";

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function validarProductoSchema(payload, { partial = false } = {}) {
  const errors = [];
  const data = payload || {};

  const nombre = data.nombre ?? data.name;
  const descripcion = data.descripcion ?? data.description;
  const precio = data.precio ?? data.price;
  const stock = data.stock;
  const categoria = data.categoria ?? data.categoryId ?? data.category;
  const imagen = data.imagen ?? data.imageUrl ?? data.image;

  const required = (condition, message) => {
    if (!condition) errors.push(message);
  };

  if (!partial || nombre !== undefined) {
    required(isNonEmptyString(nombre), "El nombre es obligatorio y debe ser un texto válido.");
    if (isNonEmptyString(nombre) && nombre.trim().length < 2) errors.push("El nombre debe tener al menos 2 caracteres.");
  }

  if (!partial || descripcion !== undefined) {
    required(isNonEmptyString(descripcion), "La descripción es obligatoria y debe ser un texto válido.");
    if (isNonEmptyString(descripcion) && descripcion.trim().length < 10) errors.push("La descripción debe tener al menos 10 caracteres.");
  }

  if (!partial || precio !== undefined) {
    required(precio !== undefined && precio !== null && precio !== "", "El precio es obligatorio.");
    if (precio !== undefined && precio !== null && precio !== "" && (Number.isNaN(Number(precio)) || Number(precio) <= 0)) {
      errors.push("El precio debe ser un número mayor a 0.");
    }
  }

  if (!partial || stock !== undefined) {
    required(stock !== undefined && stock !== null && stock !== "", "El stock es obligatorio.");
    if (stock !== undefined && stock !== null && stock !== "") {
      const n = Number(stock);
      if (!Number.isInteger(n) || n < 0) errors.push("El stock debe ser un entero mayor o igual a 0.");
    }
  }

  if (!partial || categoria !== undefined) {
    required(categoria !== undefined && categoria !== null && String(categoria).trim() !== "", "La categoría es obligatoria.");
  }

  if (!partial || imagen !== undefined) {
    required(isNonEmptyString(imagen), "La imagen es obligatoria.");
    if (isNonEmptyString(imagen) && !isValidUrl(imagen.trim())) {
      errors.push("La imagen debe ser una URL válida (http o https).");
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    value: {
      nombre: typeof nombre === "string" ? nombre.trim() : nombre,
      descripcion: typeof descripcion === "string" ? descripcion.trim() : descripcion,
      precio: precio !== undefined ? Number(precio) : undefined,
      stock: stock !== undefined ? Number(stock) : undefined,
      categoria,
      imagen: typeof imagen === "string" ? imagen.trim() : imagen,
    },
  };
}

// ===================== Esquemas Zod (API administrativa) =====================

export const productoImagenSchema = z.object({
  url: urlField("La URL de la imagen"),
  altText: optionalTextField("El texto alternativo", { max: 150 }),
  isPrimary: booleanField("La imagen principal", { required: false }),
  sortOrder: numberField("El orden de la imagen", { int: true, nonnegative: true }).optional(),
});

export const productoEspecificacionSchema = z.object({
  key: textField("La clave de la especificación", { min: 1, max: 80 }),
  value: textField("El valor de la especificación", { min: 1, max: 200 }),
  sortOrder: numberField("El orden de la especificación", { int: true, nonnegative: true }).optional(),
});

export const productoBaseSchema = z.object({
  name: textField("El nombre", { min: 3, max: 120 }),
  description: textField("La descripción", { min: 10, max: 2000 }),
  price: priceField("El precio"),
  discountPrice: optionalMoneyField("El precio de descuento"),
  stock: stockField("El stock").optional(),
  sku: textField("El SKU", { min: 2, max: 40 }).regex(
    /^[A-Za-z0-9_-]+$/,
    "El SKU solo admite letras, números, guiones y guiones bajos."
  ),
  categoryId: idSchema,
  brandId: idSchema,
  isFeatured: booleanField("El campo destacado", { required: false }),
  isActive: booleanField("El estado activo", { required: false }),
  images: z.array(productoImagenSchema).max(10, "No se permiten más de 10 imágenes.").optional(),
  specifications: z.array(productoEspecificacionSchema).max(50, "No se permiten más de 50 especificaciones.").optional(),
});

export const productoCrearSchema = productoBaseSchema.refine(
  (data) => data.discountPrice == null || data.discountPrice < data.price,
  {
    message: "El precio de descuento debe ser menor que el precio.",
    path: ["discountPrice"],
  }
);

export const productoActualizarSchema = requerirAlMenosUnCampo(
  productoBaseSchema.partial(),
  "Debes enviar al menos un campo del producto para actualizar."
);

export const productoSlugParamsSchema = z.object({
  slug: textField("El identificador del producto", { min: 1, max: 150 }),
});

export const listarProductosQuerySchema = z.object({
  search: optionalTextField("La búsqueda", { max: 120 }),
  category: optionalTextField("La categoría", { max: 80 }),
  brand: optionalTextField("La marca", { max: 80 }),
  minPrice: moneyField("El precio mínimo").optional(),
  maxPrice: moneyField("El precio máximo").optional(),
  featured: booleanField("El filtro destacado", { required: false }),
  offers: booleanField("El filtro de ofertas", { required: false }),
  available: booleanField("El filtro de disponibilidad", { required: false }),
  sort: z
    .enum(["newest", "price_asc", "price_desc", "name"], {
      error: "El orden debe ser: newest, price_asc, price_desc o name.",
    })
    .optional(),
  page: numberField("La página", { int: true, positive: true }).optional(),
  limit: numberField("El límite", { int: true, positive: true, max: 50 }).optional(),
});
