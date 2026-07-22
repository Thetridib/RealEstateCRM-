import { Response } from 'express'
import { prisma } from '../lib/prisma'
import { AuthRequest } from '../middleware/auth'

export async function listUsers(req: AuthRequest, res: Response) {
  try {
    const users = await prisma.user.findMany({
      where: { organizationId: req.organizationId, isActive: true },
      select: { id: true, name: true, email: true, avatar: true, role: true },
      orderBy: { name: 'asc' },
    })
    return res.json({ users })
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' })
  }
}
