import { Response } from 'express'
import { prisma } from '../lib/prisma'
import { AuthRequest } from '../middleware/auth'

export async function listCustomers(req: AuthRequest, res: Response) {
  try {
    const orgId = req.organizationId!
    const { search, page = '1', limit = '50' } = req.query
    const where: any = { organizationId: orgId }
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
      ]
    }
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string)
    const [customers, total] = await Promise.all([
      prisma.customer.findMany({ where, skip, take: parseInt(limit as string), orderBy: { createdAt: 'desc' }, include: { _count: { select: { deals: true, siteVisits: true } } } }),
      prisma.customer.count({ where }),
    ])
    return res.json({ customers, total, page: parseInt(page as string), limit: parseInt(limit as string) })
  } catch (err) {
    console.error('List customers error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function getCustomer(req: AuthRequest, res: Response) {
  try {
    const customer = await prisma.customer.findFirst({ where: { id: req.params.id, organizationId: req.organizationId }, include: { deals: { include: { property: true } }, siteVisits: { include: { property: true } }, lead: true } })
    if (!customer) return res.status(404).json({ error: 'Customer not found' })
    return res.json(customer)
  } catch (err) {
    console.error('Get customer error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function createCustomer(req: AuthRequest, res: Response) {
  try {
    const data = { ...req.body, organizationId: req.organizationId }
    if (data.leadId) {
      await prisma.lead.update({ where: { id: data.leadId }, data: { status: 'CONVERTED' } })
    }
    const customer = await prisma.customer.create({ data })
    return res.status(201).json(customer)
  } catch (err) {
    console.error('Create customer error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function updateCustomer(req: AuthRequest, res: Response) {
  try {
    const existing = await prisma.customer.findFirst({ where: { id: req.params.id, organizationId: req.organizationId } })
    if (!existing) return res.status(404).json({ error: 'Customer not found' })
    const customer = await prisma.customer.update({ where: { id: req.params.id }, data: req.body })
    return res.json(customer)
  } catch (err) {
    console.error('Update customer error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function deleteCustomer(req: AuthRequest, res: Response) {
  try {
    const existing = await prisma.customer.findFirst({ where: { id: req.params.id, organizationId: req.organizationId } })
    if (!existing) return res.status(404).json({ error: 'Customer not found' })
    await prisma.customer.delete({ where: { id: req.params.id } })
    return res.json({ success: true })
  } catch (err) {
    console.error('Delete customer error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}
