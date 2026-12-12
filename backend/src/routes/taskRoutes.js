import { Router } from 'express';
import { taskController } from '../controllers/taskController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import { createTaskSchema, listTasksQuerySchema, updateTaskSchema } from '../validators/taskValidator.js';

const router = Router();

router.use(requireAuth);
router.get('/summary', taskController.summary);
router.get('/', validate(listTasksQuerySchema, 'query'), taskController.list);
router.post('/', validate(createTaskSchema), taskController.create);
router.get('/:id', taskController.get);
router.patch('/:id', validate(updateTaskSchema), taskController.update);
router.delete('/:id', taskController.remove);

export default router;
