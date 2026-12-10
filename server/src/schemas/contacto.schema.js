import { z } from "zod";
import { emailField, optionalTextField, textField } from "./common.js";

export const contactoSchema = z.object({
  name: textField("El nombre", { min: 2, max: 80 }),
  email: emailField("El correo"),
  subject: optionalTextField("El asunto", { max: 150 }),
  message: textField("El mensaje", { min: 10, max: 2000 }),
});
