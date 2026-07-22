import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import { listUsers } from '../controllers/users'

const router = Router()
router.get('/', authenticate, listUsers)
export default router
