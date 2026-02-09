'use client'
import { useEffect, useState } from 'react'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { Card } from '@/components/ui/Card'
import { formatPrice } from '@/lib/utils'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, type PieLabelRenderProps } from 'recharts'

interface AnalyticsData {
  summary: { totalRevenue: number; totalOrders: number; newCustomers: number; averageOrderValue: number }
  topProducts: { productName: string; _sum: { quantity: number; price: number } }[]
  dailyBreakdown: { date: string; revenue: number; orders: number }[]
}

const GOLD_COLORS = ['#d4af37', '#f0d060', '#b8960c', '#8B7355', '#DAA520', '#FFD700', '#C5B358', '#CFB53B']

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [period, setPeriod] = useState('weekly')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/analytics?period=${period}`)
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false) })
  }, [period])

  const periods = [
    { value: 'daily', label: 'Bugun' },
    { value: 'last3days', label: 'Oxirgi 3 kun' },
    { value: 'weekly', label: 'Haftalik' },
    { value: 'monthly', label: 'Oylik' },
    { value: 'yearly', label: 'Yillik' },
  ]

  if (loading) return <AdminLayout><div className="text-center py-20 text-cream/40">Yuklanmoqda...</div></AdminLayout>

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gradient-gold">Analitika</h1>
          <div className="flex gap-2">
            {periods.map((p) => (
              <button key={p.value} onClick={() => setPeriod(p.value)} className={`px-3 py-1.5 rounded-lg text-sm transition-all ${period === p.value ? 'bg-gold text-brown font-medium' : 'text-cream/50 hover:text-cream'}`}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {data && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card hover={false} className="text-center">
              <div className="text-2xl font-bold text-gold">{formatPrice(data.summary.totalRevenue)}</div>
              <div className="text-cream/50 text-sm mt-1">Jami daromad</div>
            </Card>
            <Card hover={false} className="text-center">
              <div className="text-2xl font-bold text-blue-400">{data.summary.totalOrders}</div>
              <div className="text-cream/50 text-sm mt-1">Buyurtmalar</div>
            </Card>
            <Card hover={false} className="text-center">
              <div className="text-2xl font-bold text-emerald-400">{data.summary.newCustomers}</div>
              <div className="text-cream/50 text-sm mt-1">Yangi mijozlar</div>
            </Card>
            <Card hover={false} className="text-center">
              <div className="text-2xl font-bold text-purple-400">{formatPrice(data.summary.averageOrderValue)}</div>
              <div className="text-cream/50 text-sm mt-1">O&apos;rtacha buyurtma</div>
            </Card>
          </div>
        )}

        {data?.dailyBreakdown && data.dailyBreakdown.length > 0 && (
          <Card hover={false}>
            <h3 className="text-lg font-semibold text-cream mb-4">Daromad grafigi</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data.dailyBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(212,175,55,0.1)" />
                <XAxis dataKey="date" stroke="#f5f0e8" opacity={0.4} fontSize={12} />
                <YAxis stroke="#f5f0e8" opacity={0.4} fontSize={12} />
                <Tooltip contentStyle={{ background: '#1a0f0a', border: '1px solid rgba(212,175,55,0.3)', borderRadius: '8px', color: '#f5f0e8' }} />
                <Line type="monotone" dataKey="revenue" stroke="#d4af37" strokeWidth={2} dot={{ fill: '#d4af37' }} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        )}

        {data?.dailyBreakdown && data.dailyBreakdown.length > 0 && (
          <Card hover={false}>
            <h3 className="text-lg font-semibold text-cream mb-4">Buyurtmalar soni</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={data.dailyBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(212,175,55,0.1)" />
                <XAxis dataKey="date" stroke="#f5f0e8" opacity={0.4} fontSize={12} />
                <YAxis stroke="#f5f0e8" opacity={0.4} fontSize={12} />
                <Tooltip contentStyle={{ background: '#1a0f0a', border: '1px solid rgba(212,175,55,0.3)', borderRadius: '8px', color: '#f5f0e8' }} />
                <Bar dataKey="orders" fill="#d4af37" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        )}

        {data?.topProducts && data.topProducts.length > 0 && (
          <Card hover={false}>
            <h3 className="text-lg font-semibold text-cream mb-4">Eng ko&apos;p sotilgan mahsulotlar</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={data.topProducts} dataKey="_sum.quantity" nameKey="productName" cx="50%" cy="50%" outerRadius={100} label={(props: PieLabelRenderProps) => `${props.name || ''} (${((props.percent || 0) * 100).toFixed(0)}%)`}>
                  {data.topProducts.map((_, i) => (
                    <Cell key={i} fill={GOLD_COLORS[i % GOLD_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#1a0f0a', border: '1px solid rgba(212,175,55,0.3)', borderRadius: '8px', color: '#f5f0e8' }} />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        )}
      </div>
    </AdminLayout>
  )
}
