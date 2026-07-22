import { Response } from 'express'
import { prisma } from '../lib/prisma'
import { AuthRequest } from '../middleware/auth'

export async function listProperties(req: AuthRequest, res: Response) {
  try {
    const orgId = req.organizationId!
    const { status, propertyType, search, page = '1', limit = '50' } = req.query
    const where: any = { organizationId: orgId }
    if (status) where.status = status
    if (propertyType) where.propertyType = propertyType
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { location: { contains: search as string, mode: 'insensitive' } },
      ]
    }
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string)
    const [properties, total] = await Promise.all([
      prisma.property.findMany({ where, skip, take: parseInt(limit as string), orderBy: { createdAt: 'desc' }, include: { _count: { select: { deals: true } } } }),
      prisma.property.count({ where }),
    ])
    return res.json({ properties, total, page: parseInt(page as string), limit: parseInt(limit as string) })
  } catch (err) {
    console.error('List properties error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function getProperty(req: AuthRequest, res: Response) {
  try {
    const property = await prisma.property.findFirst({ where: { id: req.params.id, organizationId: req.organizationId }, include: { deals: { include: { customer: true } } } })
    if (!property) return res.status(404).json({ error: 'Property not found' })
    return res.json(property)
  } catch (err) {
    console.error('Get property error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function createProperty(req: AuthRequest, res: Response) {
  try {
    const data = { ...req.body, organizationId: req.organizationId }
    const property = await prisma.property.create({ data })
    return res.status(201).json(property)
  } catch (err) {
    console.error('Create property error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function updateProperty(req: AuthRequest, res: Response) {
  try {
    const existing = await prisma.property.findFirst({ where: { id: req.params.id, organizationId: req.organizationId } })
    if (!existing) return res.status(404).json({ error: 'Property not found' })
    const property = await prisma.property.update({ where: { id: req.params.id }, data: req.body })
    return res.json(property)
  } catch (err) {
    console.error('Update property error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function deleteProperty(req: AuthRequest, res: Response) {
  try {
    const existing = await prisma.property.findFirst({ where: { id: req.params.id, organizationId: req.organizationId } })
    if (!existing) return res.status(404).json({ error: 'Property not found' })
    await prisma.property.delete({ where: { id: req.params.id } })
    return res.json({ success: true })
  } catch (err) {
    console.error('Delete property error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}
