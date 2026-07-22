import { Response } from 'express'
import { prisma } from '../lib/prisma'
import { AuthRequest } from '../middleware/auth'

export async function listDeals(req: AuthRequest, res: Response) {
  try {
    const orgId = req.organizationId!
    const { stage, page = '1', limit = '50' } = req.query
    const where: any = { organizationId: orgId }
    if (stage) where.stage = stage
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string)
    const [deals, total] = await Promise.all([
      prisma.deal.findMany({
        where, skip, take: parseInt(limit as string), orderBy: { updatedAt: 'desc' },
        include: { customer: { select: { id: true, name: true, email: true, phone: true } }, property: { select: { id: true, name: true, price: true } }, owner: { select: { id: true, name: true, avatar: true } } },
      }),
      prisma.deal.count({ where }),
    ])
    return res.json({ deals, total, page: parseInt(page as string), limit: parseInt(limit as string) })
  } catch (err) {
    console.error('List deals error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function getDeal(req: AuthRequest, res: Response) {
  try {
    const deal = await prisma.deal.findFirst({
      where: { id: req.params.id, organizationId: req.organizationId },
      include: { customer: true, property: true, owner: { select: { id: true, name: true, email: true, avatar: true } }, activities: { orderBy: { createdAt: 'desc' }, take: 20 } },
    })
    if (!deal) return res.status(404).json({ error: 'Deal not found' })
    return res.json(deal)
  } catch (err) {
    console.error('Get deal error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function createDeal(req: AuthRequest, res: Response) {
  try {
    const data = { ...req.body, organizationId: req.organizationId }
    const deal = await prisma.deal.create({ data })
    return res.status(201).json(deal)
  } catch (err) {
    console.error('Create deal error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function updateDeal(req: AuthRequest, res: Response) {
  try {
    const existing = await prisma.deal.findFirst({ where: { id: req.params.id, organizationId: req.organizationId } })
    if (!existing) return res.status(404).json({ error: 'Deal not found' })
    const deal = await prisma.deal.update({ where: { id: req.params.id }, data: req.body })

    await prisma.activity.create({
      data: {
        type: 'DEAL_UPDATED',
        description: `Deal moved to ${req.body.stage || 'updated'}`,
        userId: req.userId,
        dealId: deal.id,
        organizationId: req.organizationId!,
      },
    })

    return res.json(deal)
  } catch (err) {
    console.error('Update deal error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function deleteDeal(req: AuthRequest, res: Response) {
  try {
    const existing = await prisma.deal.findFirst({ where: { id: req.params.id, organizationId: req.organizationId } })
    if (!existing) return res.status(404).json({ error: 'Deal not found' })
    await prisma.deal.delete({ where: { id: req.params.id } })
    return res.json({ success: true })
  } catch (err) {
    console.error('Delete deal error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}
