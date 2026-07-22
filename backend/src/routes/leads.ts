import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import { listLeads, getLead, createLead, updateLead, deleteLead } from '../controllers/leads'

const router = Router()

router.get('/', authenticate, listLeads)
router.get('/:id', authenticate, getLead)
router.post('/', authenticate, createLead)
router.put('/:id', authenticate, updateLead)
router.delete('/:id', authenticate, deleteLead)

export default router
