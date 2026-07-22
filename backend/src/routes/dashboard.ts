import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import { getDashboardStats, getDashboardCharts } from '../controllers/dashboard'

const router = Router()

router.get('/stats', authenticate, getDashboardStats)
router.get('/charts', authenticate, getDashboardCharts)

export default router
