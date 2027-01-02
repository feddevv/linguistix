import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { Role } from '@repo/shared';
import { AppError } from '../errors/AppError.js';

export interface AuthUser {
  id: string;
  email: string;
  role: Role | null;
}

export function readAuthUser(req: Request): AuthUser | undefined {
  const raw: unknown = req.cookies?.accessToken;
  const token = typeof raw === 'string' && raw.length > 0 ? raw : undefined;

  if (!token) return;

  let payload: unknown;
  try {
    payload = jwt.verify(token, process.env.SECRET_KEY!);
  } catch {
    return;
  }

  if (
    !payload ||
    typeof payload !== 'object' ||
    typeof (payload as { id?: unknown }).id !== 'string' ||
    typeof (payload as { email?: unknown }).email !== 'string'
  ) {
    return;
  }

  const { id, email, role } = payload as AuthUser;
  return { id, email, role: role ?? null };
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const user = req.user ?? readAuthUser(req);
  if (!user) {
    const token: unknown = req.cookies?.accessToken;
    if (typeof token === 'string' && token.length > 0) {
      throw new AppError('INVALID_TOKEN', 'Invalid or expired access token');
    }
    throw new AppError('UNAUTHORIZED', 'Authentication required');
  }

  req.user = user;
  next();
}

export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) throw new AppError('UNAUTHORIZED', 'Authentication required');

    if (!req.user.role || !roles.includes(req.user.role)) {
      throw new AppError('FORBIDDEN', "You don't have permission to perform this action");
    }

    next();
  };
}
