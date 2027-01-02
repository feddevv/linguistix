import { AppError } from '../../errors/AppError.js';
import { UserRepo } from './user.repository.js';

export async function getMe(userId: string) {
  const user = await UserRepo.findUserById(userId);
  if (!user) throw new AppError('USER_NOT_FOUND', "User doesn't exist");

  return user;
}
