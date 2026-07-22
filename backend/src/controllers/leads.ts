import { Response } from 'express'
import { prisma } from '../lib/prisma'
import { AuthRequest } from '../middleware/auth'

export async function listLeads(req: AuthRequest, res: Response) {
  try {
    const orgId = req.organizationId!
    const { status, search, ownerId, page = '1', limit = '50' } = req.query

    const where: any = { organizationId: orgId }
    if (status) where.status = status
    if (ownerId) where.ownerId = ownerId
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
        { phone: { contains: search as string, mode: 'insensitive' } },
      ]
    }

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string)
    const take = parseInt(limit as string)

    const [leads, total] = await Promise.all([
      prisma.lead.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          assignedTo: { select: { id: true, name: true, email: true, avatar: true } },
          customer: { select: { id: true, name: true } },
          _count: { select: { tasks: true, activities: true } },
        },
      }),
      prisma.lead.count({ where }),
    ])

    return res.json({ leads, total, page: parseInt(page as string), limit: take })
  } catch (err) {
    console.error('List leads error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function getLead(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params
    const lead = await prisma.lead.findFirst({
      where: { id, organizationId: req.organizationId },
      include: {
        assignedTo: { select: { id: true, name: true, email: true, avatar: true } },
        customer: true,
        tasks: { orderBy: { createdAt: 'desc' }, take: 10 },
        activities: { orderBy: { createdAt: 'desc' }, take: 20, include: { user: { select: { name: true, avatar: true } } } },
        recommendations: true,
      },
    })
    if (!lead) return res.status(404).json({ error: 'Lead not found' })
    return res.json(lead)
  } catch (err) {
    console.error('Get lead error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function createLead(req: AuthRequest, res: Response) {
  try {
    const data = { ...req.body, organizationId: req.organizationId }
    const lead = await prisma.lead.create({ data })

    await prisma.activity.create({
      data: {
        type: 'LEAD_CREATED',
        description: `Lead ${lead.name} was created`,
        userId: req.userId,
        leadId: lead.id,
        organizationId: req.organizationId!,
      },
    })

    return res.status(201).json(lead)
  } catch (err) {
    console.error('Create lead error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function updateLead(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params
    const existing = await prisma.lead.findFirst({ where: { id, organizationId: req.organizationId } })
    if (!existing) return res.status(404).json({ error: 'Lead not found' })

    const lead = await prisma.lead.update({ where: { id }, data: req.body })

    await prisma.activity.create({
      data: {
        type: 'LEAD_UPDATED',
        description: `Lead ${lead.name} was updated`,
        userId: req.userId,
        leadId: lead.id,
        organizationId: req.organizationId!,
      },
    })

    return res.json(lead)
  } catch (err) {
    console.error('Update lead error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function deleteLead(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params
    const existing = await prisma.lead.findFirst({ where: { id, organizationId: req.organizationId } })
    if (!existing) return res.status(404).json({ error: 'Lead not found' })

    await prisma.lead.delete({ where: { id } })
    return res.json({ success: true })
  } catch (err) {
    console.error('Delete lead error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}
