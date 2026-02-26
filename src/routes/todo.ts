import { Router } from 'express';
import * as todoController from '../controllers/todo';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.use(authenticate);

router
  .route('/')
  .get(todoController.getTodos)
  .post(todoController.createTodo)
  .delete(todoController.bulkDeleteTodos);

router.get('/stats', todoController.getTodoStats);
router.get('/tags', todoController.getTodoTags);

router
  .route('/:id')
  .get(todoController.getTodoById)
  .patch(todoController.updateTodo)
  .delete(todoController.deleteTodo);

router.patch('/:id/toggle', todoController.toggleTodo);

export default router;
