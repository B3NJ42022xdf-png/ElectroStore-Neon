import { z } from "zod";
import {
  booleanField,
  optionalTextField,
  optionalUrlField,
  requerirAlMenosUnCampo,
  textField,
} from "./common.js";

const categoriaBase = z.object({
  name: textField("El nombre", { min: 2, max: 80 }),
  description: optionalTextField("La descripción", { min: 5, max: 500 }),
  imageUrl: optionalUrlField("La URL de la imagen"),
  isActive: booleanField("El estado activo", { required: false }),
});

export const crearCategoriaSchema = categoriaBase;

export const actualizarCategoriaSchema = requerirAlMenosUnCampo(
  categoriaBase.partial()
);
