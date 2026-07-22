import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import { listActivities, createActivity } from '../controllers/activities'

const router = Router()
router.get('/', authenticate, listActivities)
router.post('/', authenticate, createActivity)
export default router
