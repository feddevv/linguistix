import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.js';
import * as userController from './user.controller.js';

export const router: Router = Router();

router.get('/me', requireAuth, userController.getMe);
