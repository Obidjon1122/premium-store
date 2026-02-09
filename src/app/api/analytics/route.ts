import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const period = searchParams.get('period') || 'weekly'

  const now = new Date()
  let startDate: Date

  switch (period) {
    case 'daily':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      break
    case 'last3days':
      startDate = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000)
      break
    case 'weekly':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      break
    case 'monthly':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1)
      break
    case 'yearly':
      startDate = new Date(now.getFullYear(), 0, 1)
      break
    default:
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  }

  const [orders, topProducts, totalRevenue, totalOrders, newCustomers] = await Promise.all([
    prisma.order.findMany({
      where: { createdAt: { gte: startDate } },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.orderItem.groupBy({
      by: ['productId'],
      where: { order: { createdAt: { gte: startDate } } },
      _sum: { quantity: true, price: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 10,
    }),
    prisma.order.aggregate({
      where: { createdAt: { gte: startDate } },
      _sum: { totalAmount: true },
    }),
    prisma.order.count({ where: { createdAt: { gte: startDate } } }),
    prisma.customer.count({ where: { firstOrderAt: { gte: startDate } } }),
  ])

  // Get product names for top products
  const productIds = topProducts.map((tp) => tp.productId)
  const products = await prisma.product.findMany({ where: { id: { in: productIds } } })

  const topProductsWithNames = topProducts.map((tp) => {
    const product = products.find((p) => p.id === tp.productId)
    return {
      ...tp,
      productName: product?.nameUz || 'Unknown',
    }
  })

  // Daily breakdown
  const dailyData: Record<string, { date: string; revenue: number; orders: number }> = {}
  orders.forEach((order) => {
    const dateKey = order.createdAt.toISOString().split('T')[0]
    if (!dailyData[dateKey]) {
      dailyData[dateKey] = { date: dateKey, revenue: 0, orders: 0 }
    }
    dailyData[dateKey].revenue += order.totalAmount
    dailyData[dateKey].orders += 1
  })

  return NextResponse.json({
    summary: {
      totalRevenue: totalRevenue._sum.totalAmount || 0,
      totalOrders,
      newCustomers,
      averageOrderValue: totalOrders > 0 ? (totalRevenue._sum.totalAmount || 0) / totalOrders : 0,
    },
    topProducts: topProductsWithNames,
    dailyBreakdown: Object.values(dailyData),
    orders,
  })
}
