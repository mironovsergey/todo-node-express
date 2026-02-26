import { Router } from 'express';
import * as authController from '../controllers/auth';
import { authenticate } from '../middlewares/auth';
import { authRateLimitMiddleware } from '../middlewares/security';

const router = Router();

router.post('/signup', authController.signup);
router.post('/signin', authRateLimitMiddleware(), authController.signin);
router.post('/refresh', authController.refresh);
router.post('/signout', authenticate, authController.signout);
router.post('/signout-all', authenticate, authController.signoutAll);

export default router;
