import type { Request, Response } from 'express';
import type { MeResponseDTO } from '@repo/shared';
import * as userService from './user.service.js';

export async function getMe(req: Request, res: Response<MeResponseDTO>) {
  const user = await userService.getMe(req.user!.id);

  res.set('Cache-Control', 'no-store').json({
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
    },
  });
}
