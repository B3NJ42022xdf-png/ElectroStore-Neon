import { z } from "zod";
import {
  booleanField,
  optionalUrlField,
  requerirAlMenosUnCampo,
  textField,
} from "./common.js";

const marcaBase = z.object({
  name: textField("El nombre", { min: 2, max: 80 }),
  logoUrl: optionalUrlField("La URL del logo"),
  isActive: booleanField("El estado activo", { required: false }),
});

export const crearMarcaSchema = marcaBase;

export const actualizarMarcaSchema = requerirAlMenosUnCampo(marcaBase.partial());
