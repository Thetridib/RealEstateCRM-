import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import { listDeals, getDeal, createDeal, updateDeal, deleteDeal } from '../controllers/deals'

const router = Router()
router.get('/', authenticate, listDeals)
router.get('/:id', authenticate, getDeal)
router.post('/', authenticate, createDeal)
router.put('/:id', authenticate, updateDeal)
router.delete('/:id', authenticate, deleteDeal)
export default router
