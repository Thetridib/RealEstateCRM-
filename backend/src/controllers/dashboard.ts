import { Response } from 'express'
import { prisma } from '../lib/prisma'
import { AuthRequest } from '../middleware/auth'

export async function getDashboardStats(req: AuthRequest, res: Response) {
  try {
    const orgId = req.organizationId!

    const [totalLeads, newLeads, totalDeals, availableProperties, totalCustomers, upcomingVisits] = await Promise.all([
      prisma.lead.count({ where: { organizationId: orgId } }),
      prisma.lead.count({ where: { organizationId: orgId, status: 'NEW' } }),
      prisma.deal.count({ where: { organizationId: orgId, stage: { notIn: ['CLOSED_WON', 'CLOSED_LOST'] } } }),
      prisma.property.count({ where: { organizationId: orgId, status: 'AVAILABLE' } }),
      prisma.customer.count({ where: { organizationId: orgId } }),
      prisma.siteVisit.count({
        where: {
          organizationId: orgId,
          status: 'SCHEDULED',
          dateTime: { gte: new Date() },
        },
      }),
    ])

    const activeDeals = await prisma.deal.findMany({
      where: { organizationId: orgId, stage: { notIn: ['CLOSED_WON', 'CLOSED_LOST'] } },
      select: { value: true, stage: true, probability: true },
    })

    const revenuePipeline = activeDeals.reduce((sum: number, d: { value: number | null; probability: number | null }) => sum + (d.value || 0) * ((d.probability || 0) / 100), 0)
    const totalPipelineValue = activeDeals.reduce((sum: number, d: { value: number | null }) => sum + (d.value || 0), 0)

    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)

    const todayVisits = await prisma.siteVisit.count({
      where: {
        organizationId: orgId,
        dateTime: { gte: todayStart, lte: new Date(todayStart.getTime() + 86400000) },
        status: 'SCHEDULED',
      },
    })

    const lastMonth = new Date()
    lastMonth.setMonth(lastMonth.getMonth() - 1)

    const recentLeads = await prisma.lead.count({
      where: { organizationId: orgId, createdAt: { gte: lastMonth } },
    })

    return res.json({
      totalLeads,
      newLeads,
      activeDeals: activeDeals.length,
      availableProperties,
      totalCustomers,
      upcomingVisits,
      todayVisits,
      recentLeads,
      revenuePipeline: Math.round(revenuePipeline),
      totalPipelineValue: Math.round(totalPipelineValue),
    })
  } catch (err) {
    console.error('Dashboard stats error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function getDashboardCharts(req: AuthRequest, res: Response) {
  try {
    const orgId = req.organizationId!

    const leadsByStatus = await prisma.lead.groupBy({
      by: ['status'],
      where: { organizationId: orgId },
      _count: true,
    })

    const dealsByStage = await prisma.deal.groupBy({
      by: ['stage'],
      where: { organizationId: orgId },
      _count: true,
      _sum: { value: true },
    })

    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

    const monthlyLeads = await prisma.lead.findMany({
      where: { organizationId: orgId, createdAt: { gte: sixMonthsAgo } },
      select: { createdAt: true },
    })

    const monthlyRevenue = await prisma.deal.findMany({
      where: {
        organizationId: orgId,
        stage: 'CLOSED_WON',
        closingDate: { gte: sixMonthsAgo },
      },
      select: { value: true, closingDate: true },
    })

    const recentActivities = await prisma.activity.findMany({
      where: { organizationId: orgId },
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: { user: { select: { name: true, avatar: true } } },
    })

    return res.json({
      leadsByStatus,
      dealsByStage,
      monthlyLeads: monthlyLeads.length,
      monthlyRevenue,
      recentActivities,
    })
  } catch (err) {
    console.error('Dashboard charts error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}
