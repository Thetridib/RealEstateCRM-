import { Response } from 'express'
import { prisma } from '../lib/prisma'
import { AuthRequest } from '../middleware/auth'

export async function listActivities(req: AuthRequest, res: Response) {
  try {
    const { leadId, customerId, dealId, limit = '50' } = req.query
    const where: any = { organizationId: req.organizationId }
    if (leadId) where.leadId = leadId
    if (customerId) where.customerId = customerId
    if (dealId) where.dealId = dealId

    const activities = await prisma.activity.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit as string),
      include: { user: { select: { name: true, avatar: true } } },
    })
    return res.json({ activities })
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function createActivity(req: AuthRequest, res: Response) {
  try {
    const data = { ...req.body, userId: req.userId, organizationId: req.organizationId }
    const activity = await prisma.activity.create({ data })
    return res.status(201).json(activity)
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' })
  }
}
