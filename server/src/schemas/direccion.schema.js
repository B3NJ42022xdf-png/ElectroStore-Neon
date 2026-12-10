import { z } from "zod";
import {
  booleanField,
  optionalTextField,
  phoneField,
  requerirAlMenosUnCampo,
  textField,
} from "./common.js";

const direccionBase = z.object({
  label: optionalTextField("La etiqueta", { max: 50 }),
  recipient: textField("El destinatario", { min: 2, max: 120 }),
  phone: phoneField("El teléfono"),
  line1: textField("La dirección (línea 1)", { min: 5, max: 150 }),
  line2: optionalTextField("La dirección (línea 2)", { max: 150 }),
  city: textField("La ciudad", { min: 2, max: 80 }),
  state: textField("El departamento", { min: 2, max: 80 }),
  postalCode: optionalTextField("El código postal", { max: 20 }),
  country: optionalTextField("El país", { min: 2, max: 60 }),
  reference: optionalTextField("La referencia", { max: 200 }),
  isDefault: booleanField("La dirección predeterminada", { required: false }),
});

export const crearDireccionSchema = direccionBase;

export const actualizarDireccionSchema = requerirAlMenosUnCampo(
  direccionBase.partial()
);
