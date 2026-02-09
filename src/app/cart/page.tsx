'use client'
import { useTranslations } from 'next-intl'
import { motion, AnimatePresence } from 'framer-motion'
import { StoreLayout } from '@/components/layout/StoreLayout'
import { Button } from '@/components/ui/Button'
import { useCartStore } from '@/store/cart'
import { useRouter } from 'next/navigation'
import { formatPrice } from '@/lib/utils'

function getLocalizedName(item: { nameUz: string; nameRu: string; nameEn: string }): string {
  const locale = typeof document !== 'undefined' ? document.cookie.match(/locale=(\w+)/)?.[1] || 'uz' : 'uz'
  if (locale === 'ru') return item.nameRu
  if (locale === 'en') return item.nameEn
  return item.nameUz
}

export default function CartPage() {
  const t = useTranslations('cart')
  const tCommon = useTranslations('common')
  const router = useRouter()
  const { items, removeItem, updateQuantity, getTotalPrice, getTotalPrepTime, clearCart } = useCartStore()

  const totalPrice = getTotalPrice()
  const totalPrepTime = getTotalPrepTime()
  const hours = Math.floor(totalPrepTime / 60)
  const mins = totalPrepTime % 60

  return (
    <StoreLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold text-gradient-gold mb-8"
        >
          {t('title')} ({items.length})
        </motion.h1>

        {items.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 space-y-4">
            <div className="text-6xl mb-4">🛒</div>
            <p className="text-cream/50 text-lg">{t('empty')}</p>
            <Button variant="outline" onClick={() => router.push('/store')}>
              {t('continueShopping')}
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20, height: 0 }}
                  className="flex items-center gap-4 bg-brown-light/50 rounded-xl p-4 border border-gold/10"
                >
                  <div className="w-16 h-16 rounded-lg bg-brown-medium overflow-hidden flex-shrink-0">
                    {item.image ? (
                      <img src={item.image} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl text-cream/20">📦</div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-cream truncate">{getLocalizedName(item)}</h3>
                    <p className="text-gold text-sm">{formatPrice(item.price)}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-8 h-8 rounded-lg bg-brown border border-gold/20 text-cream flex items-center justify-center text-sm hover:border-gold/40"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-cream font-medium">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-8 h-8 rounded-lg bg-brown border border-gold/20 text-cream flex items-center justify-center text-sm hover:border-gold/40"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right min-w-[100px]">
                    <p className="text-gold font-bold">{formatPrice(item.price * item.quantity)}</p>
                  </div>

                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-cream/30 hover:text-red-400 transition-colors p-1"
                  >
                    ✕
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Summary */}
            <motion.div layout className="bg-brown-light/50 rounded-xl p-6 border border-gold/20 space-y-4 mt-8">
              <div className="flex justify-between text-cream/60">
                <span>⏱️ Tayyor bo&apos;lish muddati:</span>
                <span className="text-gold">{hours > 0 ? `${hours}h ${mins}m` : `${mins} min`}</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t border-gold/10 pt-4">
                <span className="text-cream">{t('total')}:</span>
                <span className="text-gradient-gold text-2xl">{formatPrice(totalPrice)}</span>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => router.push('/store')} className="flex-1">
                  {t('continueShopping')}
                </Button>
                <Button onClick={() => router.push('/checkout')} className="flex-1">
                  {t('checkout')} →
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </StoreLayout>
  )
}
