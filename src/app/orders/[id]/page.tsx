'use client'
import { useEffect, useState, use } from 'react'
import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import { StoreLayout } from '@/components/layout/StoreLayout'
import { Badge } from '@/components/ui/Badge'
import { Spinner } from '@/components/ui/Spinner'
import { formatPrice, formatDate } from '@/lib/utils'

interface Order {
  id: string
  orderNumber: string
  customerName: string
  customerPhone: string
  deliveryType: string
  status: string
  isNewCustomer: boolean
  deadline: string | null
  totalAmount: number
  createdAt: string
  items: { id: string; quantity: number; price: number; product: { nameUz: string; nameRu: string; nameEn: string; media: { url: string }[] } }[]
}

const statusSteps = ['RECEIVED', 'PROCESSING', 'READY', 'DELIVERING', 'DELIVERED']

export default function OrderTrackingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const t = useTranslations('order')
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((r) => r.json())
      .then((data) => { setOrder(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [id])

  useEffect(() => {
    if (!order || order.status === 'DELIVERED') return
    const interval = setInterval(() => {
      fetch(`/api/orders/${id}`).then((r) => r.json()).then(setOrder)
    }, 30000)
    return () => clearInterval(interval)
  }, [order, id])

  if (loading) return <StoreLayout><div className="py-20"><Spinner size="lg" /></div></StoreLayout>
  if (!order) return <StoreLayout><div className="text-center py-20 text-cream/50">Order not found</div></StoreLayout>

  const currentStep = statusSteps.indexOf(order.status)
  const statusVariant = (s: string): 'gold' | 'green' | 'blue' | 'gray' => {
    if (s === 'DELIVERED') return 'green'
    if (s === order.status) return 'gold'
    if (statusSteps.indexOf(s) < currentStep) return 'green'
    return 'gray'
  }

  const statusIcons: Record<string, string> = {
    RECEIVED: '📥', PROCESSING: '⚙️', READY: '✅', DELIVERING: '🚗', DELIVERED: '📦',
  }

  return (
    <StoreLayout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-gradient-gold mb-2">{t('title')}</h1>
          <p className="text-cream/50 mb-8">{t('orderNumber')}: <span className="text-gold font-mono">#{order.orderNumber}</span></p>
        </motion.div>

        {/* Status Timeline */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mb-8">
          <div className="flex items-center justify-between relative">
            <div className="absolute top-5 left-0 right-0 h-0.5 bg-brown-light" />
            <div className="absolute top-5 left-0 h-0.5 bg-gold transition-all duration-1000" style={{ width: `${(currentStep / (statusSteps.length - 1)) * 100}%` }} />
            {statusSteps.map((step, i) => (
              <div key={step} className="relative z-10 flex flex-col items-center gap-2">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg border-2 transition-all ${
                  i <= currentStep ? 'bg-gold/20 border-gold' : 'bg-brown-light border-gold/20'
                }`}>
                  {statusIcons[step]}
                </div>
                <Badge variant={statusVariant(step)} className="text-[10px]">
                  {t(step.toLowerCase() as 'received' | 'processing' | 'ready' | 'delivering' | 'delivered')}
                </Badge>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Deadline */}
        {order.deadline && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-gold/10 rounded-xl p-4 border border-gold/20 mb-6 text-center">
            <p className="text-cream/60 text-sm">{t('deadline')}</p>
            <p className="text-gold font-bold text-lg">{formatDate(order.deadline)}</p>
          </motion.div>
        )}

        {/* Order Items */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-brown-light/50 rounded-xl p-6 border border-gold/10 space-y-4">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-brown-medium overflow-hidden flex-shrink-0">
                {item.product.media?.[0] ? (
                  <img src={item.product.media[0].url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-lg text-cream/20">📦</div>
                )}
              </div>
              <div className="flex-1">
                <p className="text-cream font-medium">{item.product.nameUz}</p>
                <p className="text-cream/40 text-sm">x{item.quantity}</p>
              </div>
              <p className="text-gold font-medium">{formatPrice(item.price)}</p>
            </div>
          ))}
          <div className="border-t border-gold/10 pt-4 flex justify-between text-lg font-bold">
            <span className="text-cream">Jami:</span>
            <span className="text-gradient-gold">{formatPrice(order.totalAmount)}</span>
          </div>
        </motion.div>
      </div>
    </StoreLayout>
  )
}
