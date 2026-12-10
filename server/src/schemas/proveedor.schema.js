import { z } from "zod";
import {
  booleanField,
  emailField,
  optionalPhoneField,
  optionalTextField,
  requerirAlMenosUnCampo,
  textField,
} from "./common.js";

export const proveedorBaseSchema = z.object({
  name: textField("La razón social", { min: 3, max: 120 }),
  ruc: textField("El RUC", { min: 11, max: 11 }).regex(
    /^\d{11}$/,
    "El RUC debe tener exactamente 11 dígitos."
  ),
  contactName: optionalTextField("El nombre de contacto", { max: 120 }),
  email: emailField("El correo"),
  phone: optionalPhoneField("El teléfono"),
  address: optionalTextField("La dirección", { max: 250 }),
  isActive: booleanField("El estado activo", { required: false }),
});

export const crearProveedorSchema = proveedorBaseSchema;

export const actualizarProveedorSchema = requerirAlMenosUnCampo(
  proveedorBaseSchema.partial(),
  "Debes enviar al menos un campo del proveedor."
);
