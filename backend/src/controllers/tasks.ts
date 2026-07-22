import { Response } from 'express'
import { prisma } from '../lib/prisma'
import { AuthRequest } from '../middleware/auth'

export async function listTasks(req: AuthRequest, res: Response) {
  try {
    const orgId = req.organizationId!
    const { status, assigneeId, priority, page = '1', limit = '50' } = req.query
    const where: any = { organizationId: orgId }
    if (status) where.status = status
    if (assigneeId) where.assigneeId = assigneeId
    if (priority) where.priority = priority
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string)
    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where, skip, take: parseInt(limit as string), orderBy: { dueDate: 'asc' },
        include: { assignee: { select: { id: true, name: true, avatar: true } }, lead: { select: { id: true, name: true } } },
      }),
      prisma.task.count({ where }),
    ])
    return res.json({ tasks, total, page: parseInt(page as string), limit: parseInt(limit as string) })
  } catch (err) { return res.status(500).json({ error: 'Internal server error' }) }
}

export async function createTask(req: AuthRequest, res: Response) {
  try {
    const data = { ...req.body, createdById: req.userId, organizationId: req.organizationId }
    const task = await prisma.task.create({ data })
    return res.status(201).json(task)
  } catch (err) { return res.status(500).json({ error: 'Internal server error' }) }
}

export async function updateTask(req: AuthRequest, res: Response) {
  try {
    const existing = await prisma.task.findFirst({ where: { id: req.params.id, organizationId: req.organizationId } })
    if (!existing) return res.status(404).json({ error: 'Task not found' })
    const task = await prisma.task.update({ where: { id: req.params.id }, data: req.body })
    return res.json(task)
  } catch (err) { return res.status(500).json({ error: 'Internal server error' }) }
}

export async function deleteTask(req: AuthRequest, res: Response) {
  try {
    const existing = await prisma.task.findFirst({ where: { id: req.params.id, organizationId: req.organizationId } })
    if (!existing) return res.status(404).json({ error: 'Task not found' })
    await prisma.task.delete({ where: { id: req.params.id } })
    return res.json({ success: true })
  } catch (err) { return res.status(500).json({ error: 'Internal server error' }) }
}
