import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import { listCustomers, getCustomer, createCustomer, updateCustomer, deleteCustomer } from '../controllers/customers'

const router = Router()
router.get('/', authenticate, listCustomers)
router.get('/:id', authenticate, getCustomer)
router.post('/', authenticate, createCustomer)
router.put('/:id', authenticate, updateCustomer)
router.delete('/:id', authenticate, deleteCustomer)
export default router
