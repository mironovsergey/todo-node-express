import { Router } from 'express';
import * as userController from '../controllers/user';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.use(authenticate);

router
  .route('/me')
  .get(userController.getProfile)
  .patch(userController.updateProfile)
  .delete(userController.deleteAccount);

router.post('/me/change-password', userController.changePassword);
router.get('/me/sessions', userController.getSessions);

export default router;
