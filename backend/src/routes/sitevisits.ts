import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import { listSiteVisits, createSiteVisit, updateSiteVisit } from '../controllers/sitevisits'

const router = Router()
router.get('/', authenticate, listSiteVisits)
router.post('/', authenticate, createSiteVisit)
router.put('/:id', authenticate, updateSiteVisit)
export default router
