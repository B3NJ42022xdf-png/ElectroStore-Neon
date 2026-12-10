import { z } from "zod";
import {
  booleanField,
  emailField,
  optionalPhoneField,
  requerirAlMenosUnCampo,
  textField,
} from "./common.js";

export {
  adminCrearClienteSchema,
  adminActualizarClienteSchema,
} from "./usuario.schema.js";

export const clienteBaseSchema = z.object({
  firstName: textField("El nombre", { min: 2, max: 60 }),
  lastName: textField("El apellido", { min: 2, max: 60 }),
  email: emailField("El correo"),
  phone: optionalPhoneField("El teléfono"),
  isActive: booleanField("El estado activo", { required: false }),
});

export const crearClienteSchema = clienteBaseSchema;

export const actualizarClienteSchema = requerirAlMenosUnCampo(
  clienteBaseSchema.partial(),
  "Debes enviar al menos un campo del cliente."
);
