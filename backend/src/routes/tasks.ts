import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import { listTasks, createTask, updateTask, deleteTask } from '../controllers/tasks'

const router = Router()
router.get('/', authenticate, listTasks)
router.post('/', authenticate, createTask)
router.put('/:id', authenticate, updateTask)
router.delete('/:id', authenticate, deleteTask)
export default router
