import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import { listProperties, getProperty, createProperty, updateProperty, deleteProperty } from '../controllers/properties'

const router = Router()
router.get('/', authenticate, listProperties)
router.get('/:id', authenticate, getProperty)
router.post('/', authenticate, createProperty)
router.put('/:id', authenticate, updateProperty)
router.delete('/:id', authenticate, deleteProperty)
export default router
