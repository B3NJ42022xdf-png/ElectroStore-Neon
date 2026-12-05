import { ApiError } from "../utils/apiError.js";
import { verifyToken } from "../utils/jwt.js";
import { env } from "../config/env.js";
import { prisma } from "../config/prisma.js";

export async function requireAuth(req, _res, next) {
  try {
    const token = req.cookies?.[env.sessionCookieName];
    if (!token) throw new ApiError(401, "Autenticación requerida.");
    const payload = verifyToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: { role: true },
    });
    if (!user || !user.isActive) throw new ApiError(401, "Sesión inválida.");
    req.user = user;
    next();
  } catch (err) {
    next(err.statusCode ? err : new ApiError(401, "Autenticación requerida."));
  }
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(new ApiError(401, "Autenticación requerida."));
    if (!roles.includes(req.user.role?.name)) {
      return next(new ApiError(403, "No tienes permisos para esta acción."));
    }
    next();
  };
}

export async function optionalAuth(req, _res, next) {
  try {
    const token = req.cookies?.[env.sessionCookieName];
    if (!token) return next();
    const payload = verifyToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: { role: true },
    });
    if (user?.isActive) req.user = user;
  } catch {}
  next();
}
