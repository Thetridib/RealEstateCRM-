import { Router } from 'express'
import authRoutes from './auth'
import dashboardRoutes from './dashboard'
import leadRoutes from './leads'
import customerRoutes from './customers'
import propertyRoutes from './properties'
import dealRoutes from './deals'
import siteVisitRoutes from './sitevisits'
import taskRoutes from './tasks'
import userRoutes from './users'
import activityRoutes from './activities'

const router = Router()

router.use('/auth', authRoutes)
router.use('/dashboard', dashboardRoutes)
router.use('/leads', leadRoutes)
router.use('/customers', customerRoutes)
router.use('/properties', propertyRoutes)
router.use('/deals', dealRoutes)
router.use('/site-visits', siteVisitRoutes)
router.use('/tasks', taskRoutes)
router.use('/users', userRoutes)
router.use('/activities', activityRoutes)

export default router
