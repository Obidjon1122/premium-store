'use client'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import { StoreLayout } from '@/components/layout/StoreLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useCartStore } from '@/store/cart'
import { useRouter } from 'next/navigation'
import { formatPrice } from '@/lib/utils'

export default function CheckoutPage() {
  const t = useTranslations('checkout')
  const tOrder = useTranslations('order')
  const router = useRouter()
  const { items, getTotalPrice, getTotalPrepTime, clearCart } = useCartStore()

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [deliveryType, setDeliveryType] = useState('PICKUP')
  const [loading, setLoading] = useState(false)
  const [orderResult, setOrderResult] = useState<{ orderNumber: string } | null>(null)
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({})

  const totalPrice = getTotalPrice()
  const totalPrepTime = getTotalPrepTime()
  const hours = Math.floor(totalPrepTime / 60)
  const mins = totalPrepTime % 60

  const deliveryOptions = [
    { value: 'PICKUP', label: t('pickup'), icon: '🏪' },
    { value: 'DELIVERY', label: t('delivery'), icon: '🚗' },
    { value: 'CORPORATE', label: t('corporate'), icon: '🏢' },
  ]

  const validate = () => {
    const newErrors: { name?: string; phone?: string } = {}
    if (!name.trim()) newErrors.name = 'Required'
    if (!phone.trim() || phone.length < 9) newErrors.phone = 'Invalid phone'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return
    setLoading(true)

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name,
          customerPhone: phone,
          deliveryType,
          items: items.map((item) => ({ productId: item.id, quantity: item.quantity })),
        }),
      })

      if (!res.ok) throw new Error('Failed')
      const order = await res.json()
      setOrderResult(order)
      clearCart()
    } catch (error) {
      alert('Error creating order')
    } finally {
      setLoading(false)
    }
  }

  if (orderResult) {
    return (
      <StoreLayout>
        <div className="max-w-lg mx-auto px-4 py-20 text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.5 }}>
            <div className="text-7xl mb-6">✅</div>
            <h1 className="text-3xl font-bold text-gradient-gold mb-4">{tOrder('success')}</h1>
            <p className="text-cream/60 mb-6">{tOrder('successDescription')}</p>
            <div className="bg-brown-light/50 rounded-xl p-6 border border-gold/20 mb-8">
              <p className="text-cream/50 text-sm mb-1">{tOrder('orderNumber')}</p>
              <p className="text-3xl font-mono font-bold text-gold">#{orderResult.orderNumber}</p>
            </div>
            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={() => router.push('/store')}>🛍️ {t('placeOrder')}</Button>
              <Button onClick={() => router.push(`/orders/${orderResult.orderNumber}`)}>📋 {tOrder('trackOrder')}</Button>
            </div>
          </motion.div>
        </div>
      </StoreLayout>
    )
  }

  if (items.length === 0) {
    router.push('/cart')
    return null
  }

  return (
    <StoreLayout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold text-gradient-gold mb-8"
        >
          {t('title')}
        </motion.h1>

        <div className="space-y-6">
          {/* Customer Info */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <Input label={t('name')} placeholder={t('namePlaceholder')} value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
            <Input label={t('phone')} placeholder={t('phonePlaceholder')} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} error={errors.phone} />
          </motion.div>

          {/* Delivery Type */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <label className="text-sm font-medium text-cream/80 block mb-3">{t('deliveryType')}</label>
            <div className="grid grid-cols-3 gap-3">
              {deliveryOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setDeliveryType(opt.value)}
                  className={`p-4 rounded-xl text-center transition-all border ${
                    deliveryType === opt.value
                      ? 'bg-gold/10 border-gold text-gold'
                      : 'bg-brown-light/50 border-gold/10 text-cream/60 hover:border-gold/30'
                  }`}
                >
                  <div className="text-2xl mb-1">{opt.icon}</div>
                  <div className="text-xs font-medium">{opt.label}</div>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Order Summary */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-brown-light/50 rounded-xl p-6 border border-gold/20 space-y-3">
            <h3 className="font-semibold text-cream mb-4">{t('orderSummary')}</h3>
            {items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-cream/60">{item.nameUz} x{item.quantity}</span>
                <span className="text-cream">{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
            <div className="border-t border-gold/10 pt-3 flex justify-between">
              <span className="text-cream/60">⏱️ {t('prepTime')}:</span>
              <span className="text-gold">{hours > 0 ? `${hours}h ${mins}m` : `${mins} min`}</span>
            </div>
            <div className="border-t border-gold/10 pt-3 flex justify-between text-lg font-bold">
              <span className="text-cream">Jami:</span>
              <span className="text-gradient-gold">{formatPrice(totalPrice)}</span>
            </div>
          </motion.div>

          <Button size="lg" className="w-full" loading={loading} onClick={handleSubmit}>
            {t('placeOrder')} 🛍️
          </Button>
        </div>
      </div>
    </StoreLayout>
  )
}
