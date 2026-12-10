import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { hashPassword, verifyPassword, createResetToken, hashToken } from "../utils/password.js";
import { signToken, cookieOptions } from "../utils/jwt.js";
import { env } from "../config/env.js";

const safeUser = (user) => ({
  id: user.id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  phone: user.phone,
  avatarUrl: user.avatarUrl,
  role: user.role?.name || user.role,
  createdAt: user.createdAt,
});

async function ensureRole(name, description) {
  return prisma.role.upsert({
    where: { name },
    update: {},
    create: { name, description },
  });
}

export const register = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, password, phone } = req.body;
  if (!firstName || !lastName || !email || !password) {
    throw new ApiError(400, "Nombre, apellido, correo y contraseña son obligatorios.");
  }
  if (password.length < 8) {
    throw new ApiError(400, "La contraseña debe tener al menos 8 caracteres.");
  }
  const exists = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (exists) throw new ApiError(409, "El correo ya está registrado.");

  const role = await ensureRole("CUSTOMER", "Cliente de la tienda");
  const user = await prisma.user.create({
    data: {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.toLowerCase().trim(),
      passwordHash: await hashPassword(password),
      phone: phone?.trim() || null,
      roleId: role.id,
      cart: { create: {} },
    },
    include: { role: true },
  });

  const token = signToken({ sub: user.id, role: user.role.name });
  res.cookie(env.sessionCookieName, token, cookieOptions());
  res.status(201).json({ ok: true, user: safeUser(user), token });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, "Correo y contraseña son obligatorios.");

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
    include: { role: true },
  });
  if (!user || !user.isActive) throw new ApiError(401, "Credenciales inválidas.");

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) throw new ApiError(401, "Credenciales inválidas.");

  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  const token = signToken({ sub: user.id, role: user.role.name });
  res.cookie(env.sessionCookieName, token, cookieOptions());
  res.json({ ok: true, user: safeUser(user), token });
});

export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, "Correo y contraseña son obligatorios.");
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
    include: { role: true },
  });
  if (!user || !user.isActive) throw new ApiError(401, "Credenciales inválidas.");
  if (user.role.name !== "ADMIN") throw new ApiError(403, "Acceso administrativo denegado.");
  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) throw new ApiError(401, "Credenciales inválidas.");
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  const token = signToken({ sub: user.id, role: user.role.name });
  res.cookie(env.sessionCookieName, token, cookieOptions());
  res.json({ ok: true, user: safeUser(user), token });
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(env.sessionCookieName, { ...cookieOptions(), maxAge: 0 });
  res.json({ ok: true, message: "Sesión cerrada." });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ ok: true, user: safeUser(req.user) });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { firstName, lastName, phone, avatarUrl } = req.body;
  const data = {};
  if (firstName !== undefined) data.firstName = String(firstName).trim();
  if (lastName !== undefined) data.lastName = String(lastName).trim();
  if (phone !== undefined) data.phone = String(phone).trim() || null;
  if (avatarUrl !== undefined) data.avatarUrl = String(avatarUrl).trim() || null;
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data,
    include: { role: true },
  });
  res.json({ ok: true, user: safeUser(user) });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) throw new ApiError(400, "Datos incompletos.");
  if (newPassword.length < 8) throw new ApiError(400, "La nueva contraseña debe tener al menos 8 caracteres.");
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  const valid = await verifyPassword(currentPassword, user.passwordHash);
  if (!valid) throw new ApiError(400, "La contraseña actual es incorrecta.");
  await prisma.user.update({
    where: { id: req.user.id },
    data: { passwordHash: await hashPassword(newPassword) },
  });
  res.json({ ok: true, message: "Contraseña actualizada." });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw new ApiError(400, "El correo es obligatorio.");
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
  // Always respond OK to avoid account enumeration
  if (!user) {
    return res.json({ ok: true, message: "Si el correo existe, recibirás instrucciones para restablecer tu contraseña." });
  }
  const { raw, hash } = createResetToken();
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
  await prisma.passwordResetToken.create({
    data: { userId: user.id, tokenHash: hash, expiresAt },
  });
  const resetUrl = `${env.publicAppUrl}/recuperar-contrasena?token=${raw}`;
  if (env.nodeEnv !== "production") {
    console.log("🔐 Enlace de recuperación:", resetUrl);
  }
  res.json({
    ok: true,
    message: "Si el correo existe, recibirás instrucciones para restablecer tu contraseña.",
    ...(env.nodeEnv !== "production" ? { devResetUrl: resetUrl } : {}),
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) throw new ApiError(400, "Token y nueva contraseña son obligatorios.");
  if (password.length < 8) throw new ApiError(400, "La contraseña debe tener al menos 8 caracteres.");
  const tokenHash = hashToken(token);
  const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    throw new ApiError(400, "El enlace de recuperación es inválido o ha expirado.");
  }
  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash: await hashPassword(password) },
    }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
  ]);
  res.json({ ok: true, message: "Contraseña restablecida correctamente." });
});
