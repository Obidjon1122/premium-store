'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { formatPrice, formatDate } from '@/lib/utils'
import Link from 'next/link'

interface DashboardData {
  summary: { totalRevenue: number; totalOrders: number; newCustomers: number; averageOrderValue: number }
  orders: { id: string; orderNumber: string; customerName: string; status: string; totalAmount: number; createdAt: string; isNewCustomer: boolean; deadline: string | null }[]
}

const statusMap: Record<string, { label: string; variant: 'gold' | 'green' | 'blue' | 'red' | 'gray' }> = {
  RECEIVED: { label: 'Qabul qilindi', variant: 'blue' },
  PROCESSING: { label: 'Ishlanmoqda', variant: 'gold' },
  READY: { label: 'Tayyor', variant: 'green' },
  DELIVERING: { label: 'Yetkazilmoqda', variant: 'gold' },
  DELIVERED: { label: 'Topshirildi', variant: 'gray' },
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/analytics?period=weekly')
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false) })
  }, [])

  const stats = [
    { label: 'Jami Daromad', value: data ? formatPrice(data.summary.totalRevenue) : '-', icon: '💰', color: 'text-gold' },
    { label: 'Buyurtmalar', value: data?.summary.totalOrders || 0, icon: '📦', color: 'text-blue-400' },
    { label: 'Yangi Mijozlar', value: data?.summary.newCustomers || 0, icon: '👥', color: 'text-emerald-400' },
    { label: "O'rtacha Buyurtma", value: data ? formatPrice(data.summary.averageOrderValue) : '-', icon: '📊', color: 'text-purple-400' },
  ]

  const urgentOrders = data?.orders.filter((o) => {
    if (!o.deadline || o.status === 'DELIVERED') return false
    const deadlineTime = new Date(o.deadline).getTime()
    const now = Date.now()
    return deadlineTime - now < 60 * 60 * 1000 && deadlineTime > now
  }) || []

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gradient-gold">Dashboard</h1>
          <p className="text-cream/40 text-sm">{new Date().toLocaleDateString('uz-UZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Card hover={false} className="text-center">
                <div className="text-3xl mb-2">{stat.icon}</div>
                <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                <div className="text-cream/50 text-sm mt-1">{stat.label}</div>
              </Card>
            </motion.div>
          ))}
        </div>

        {urgentOrders.length > 0 && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
            <h3 className="text-red-400 font-semibold mb-3">⏰ Deadline yaqinlashgan buyurtmalar</h3>
            {urgentOrders.map((order) => (
              <Link key={order.id} href="/admin/orders" className="flex items-center justify-between py-2 text-sm border-t border-red-500/10 first:border-0">
                <span className="text-cream">#{order.orderNumber} - {order.customerName}</span>
                <span className="text-red-400">{order.deadline ? formatDate(order.deadline) : ''}</span>
              </Link>
            ))}
          </div>
        )}

        <Card hover={false}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-cream">Oxirgi Buyurtmalar</h3>
            <Link href="/admin/orders" className="text-gold text-sm hover:underline">Barchasi →</Link>
          </div>
          {loading ? (
            <div className="text-center py-8 text-cream/40">Yuklanmoqda...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-cream/50 border-b border-gold/10">
                    <th className="py-3 text-left">Buyurtma</th>
                    <th className="py-3 text-left">Mijoz</th>
                    <th className="py-3 text-left">Status</th>
                    <th className="py-3 text-right">Summa</th>
                    <th className="py-3 text-right">Vaqt</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.orders.slice(0, 10).map((order) => (
                    <tr key={order.id} className="border-b border-gold/5 hover:bg-gold/5 transition-colors">
                      <td className="py-3 font-mono text-gold">#{order.orderNumber}</td>
                      <td className="py-3 text-cream">
                        {order.customerName}
                        {order.isNewCustomer && <Badge variant="blue" className="ml-2">Yangi</Badge>}
                      </td>
                      <td className="py-3"><Badge variant={statusMap[order.status]?.variant || 'gray'}>{statusMap[order.status]?.label || order.status}</Badge></td>
                      <td className="py-3 text-right text-cream">{formatPrice(order.totalAmount)}</td>
                      <td className="py-3 text-right text-cream/40">{formatDate(order.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {(!data?.orders || data.orders.length === 0) && <p className="text-center py-8 text-cream/40">Buyurtmalar yo&apos;q</p>}
            </div>
          )}
        </Card>
      </div>
    </AdminLayout>
  )
}
