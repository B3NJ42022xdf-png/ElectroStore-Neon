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
