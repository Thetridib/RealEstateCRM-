import { Response } from 'express'
import { prisma } from '../lib/prisma'
import { AuthRequest } from '../middleware/auth'

export async function listSiteVisits(req: AuthRequest, res: Response) {
  try {
    const orgId = req.organizationId!
    const { status, page = '1', limit = '50' } = req.query
    const where: any = { organizationId: orgId }
    if (status) where.status = status
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string)
    const [visits, total] = await Promise.all([
      prisma.siteVisit.findMany({
        where, skip, take: parseInt(limit as string), orderBy: { dateTime: 'desc' },
        include: { customer: { select: { id: true, name: true, phone: true } }, property: { select: { id: true, name: true, address: true } }, agent: { select: { id: true, name: true, avatar: true } } },
      }),
      prisma.siteVisit.count({ where }),
    ])
    return res.json({ visits, total, page: parseInt(page as string), limit: parseInt(limit as string) })
  } catch (err) { return res.status(500).json({ error: 'Internal server error' }) }
}

export async function createSiteVisit(req: AuthRequest, res: Response) {
  try {
    const data = { ...req.body, organizationId: req.organizationId }
    const visit = await prisma.siteVisit.create({ data })
    return res.status(201).json(visit)
  } catch (err) { return res.status(500).json({ error: 'Internal server error' }) }
}

export async function updateSiteVisit(req: AuthRequest, res: Response) {
  try {
    const existing = await prisma.siteVisit.findFirst({ where: { id: req.params.id, organizationId: req.organizationId } })
    if (!existing) return res.status(404).json({ error: 'Site visit not found' })
    const visit = await prisma.siteVisit.update({ where: { id: req.params.id }, data: req.body })
    return res.json(visit)
  } catch (err) { return res.status(500).json({ error: 'Internal server error' }) }
}
