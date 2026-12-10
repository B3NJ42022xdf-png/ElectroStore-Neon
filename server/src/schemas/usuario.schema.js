import { z } from "zod";
import {
  emailField,
  optionalPhoneField,
  textField,
  booleanField,
  requerirAlMenosUnCampo,
} from "./common.js";

const passwordField = textField("La contraseña", { min: 8, max: 72 });

export const registroSchema = z.object({
  firstName: textField("El nombre", { min: 2, max: 60 }),
  lastName: textField("El apellido", { min: 2, max: 60 }),
  email: emailField("El correo"),
  password: passwordField,
  phone: optionalPhoneField("El teléfono"),
});

export const loginSchema = z.object({
  email: emailField("El correo"),
  password: textField("La contraseña", { min: 1, max: 72 }),
});

const perfilBase = z.object({
  firstName: textField("El nombre", { min: 2, max: 60 }),
  lastName: textField("El apellido", { min: 2, max: 60 }),
  phone: optionalPhoneField("El teléfono"),
  avatarUrl: z
    .string({ error: "La URL del avatar debe ser un texto." })
    .trim()
    .refine((value) => value === "" || /^https?:\/\//i.test(value), {
      message: "La URL del avatar debe ser una URL válida (http o https).",
    })
    .nullable()
    .optional(),
});

export const actualizarPerfilSchema = requerirAlMenosUnCampo(perfilBase.partial());

export const cambiarPasswordSchema = z.object({
  currentPassword: textField("La contraseña actual", { min: 1, max: 72 }),
  newPassword: passwordField,
});

export const recuperarPasswordSchema = z.object({
  email: emailField("El correo"),
});

export const resetPasswordSchema = z.object({
  token: textField("El token", { min: 10, max: 200 }),
  password: passwordField,
});

const clienteBase = z.object({
  firstName: textField("El nombre", { min: 2, max: 60 }),
  lastName: textField("El apellido", { min: 2, max: 60 }),
  email: emailField("El correo"),
  phone: optionalPhoneField("El teléfono"),
  password: passwordField,
  isActive: booleanField("El estado activo", { required: false }),
});

export const adminCrearClienteSchema = clienteBase;

export const adminActualizarClienteSchema = requerirAlMenosUnCampo(
  clienteBase.partial()
);
