'use client'
import { useEffect, useState, use } from 'react'
import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import { StoreLayout } from '@/components/layout/StoreLayout'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Spinner } from '@/components/ui/Spinner'
import { useCartStore } from '@/store/cart'
import { useRouter } from 'next/navigation'
import { formatPrice } from '@/lib/utils'

interface Product {
  id: string
  nameUz: string; nameRu: string; nameEn: string
  descriptionUz: string; descriptionRu: string; descriptionEn: string
  price: number
  preparationTimePerUnit: number
  media: { id: string; url: string; type: string }[]
  category: { id: string; nameUz: string; nameRu: string; nameEn: string }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getLocalized(item: any, field: string): string {
  const locale = document.cookie.match(/locale=(\w+)/)?.[1] || 'uz'
  const key = field + locale.charAt(0).toUpperCase() + locale.slice(1)
  return (item[key] as string) || (item[field + 'Uz'] as string) || ''
}

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const t = useTranslations('store')
  const tCommon = useTranslations('common')
  const router = useRouter()
  const addItem = useCartStore((s) => s.addItem)

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [selectedMedia, setSelectedMedia] = useState(0)

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then((r) => r.json())
      .then((data) => { setProduct(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [id])

  if (loading) return <StoreLayout><div className="py-20"><Spinner size="lg" /></div></StoreLayout>
  if (!product) return <StoreLayout><div className="text-center py-20 text-cream/50">Product not found</div></StoreLayout>

  const prepTime = product.preparationTimePerUnit * quantity
  const hours = Math.floor(prepTime / 60)
  const minutes = prepTime % 60
  const prepTimeStr = hours > 0 ? `${hours}h ${minutes}m` : `${minutes} ${t('minutes')}`

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem({
        id: product.id,
        nameUz: product.nameUz,
        nameRu: product.nameRu,
        nameEn: product.nameEn,
        price: product.price,
        image: product.media[0]?.url,
        preparationTimePerUnit: product.preparationTimePerUnit,
      })
    }
    router.push('/cart')
  }

  return (
    <StoreLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <button onClick={() => router.back()} className="text-cream/50 hover:text-cream mb-6 flex items-center gap-2 transition-colors">
          ← {tCommon('back')}
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Media */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="relative aspect-square rounded-2xl bg-brown-light overflow-hidden border border-gold/10">
              {product.media[selectedMedia] ? (
                product.media[selectedMedia].type === 'VIDEO' ? (
                  <video src={product.media[selectedMedia].url} controls className="w-full h-full object-cover" />
                ) : (
                  <img src={product.media[selectedMedia].url} alt="" className="w-full h-full object-cover" />
                )
              ) : (
                <div className="w-full h-full flex items-center justify-center text-6xl text-cream/20">📦</div>
              )}
            </div>
            {product.media.length > 1 && (
              <div className="flex gap-2 mt-4 overflow-x-auto">
                {product.media.map((m, i) => (
                  <button
                    key={m.id}
                    onClick={() => setSelectedMedia(i)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 flex-shrink-0 transition-all ${
                      i === selectedMedia ? 'border-gold' : 'border-gold/10 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={m.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Details */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div>
              <Badge>{getLocalized(product.category, 'name')}</Badge>
              <h1 className="text-3xl font-bold text-cream mt-2">{getLocalized(product, 'name')}</h1>
            </div>

            <p className="text-cream/60 leading-relaxed">{getLocalized(product, 'description')}</p>

            <div className="text-3xl font-bold text-gradient-gold">{formatPrice(product.price)}</div>

            {/* Quantity */}
            <div className="space-y-2">
              <label className="text-sm text-cream/60">{t('quantity')}</label>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 rounded-lg bg-brown-light border border-gold/20 text-cream flex items-center justify-center hover:border-gold/40 transition-all"
                >
                  -
                </button>
                <span className="text-2xl font-bold text-gold w-12 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 rounded-lg bg-brown-light border border-gold/20 text-cream flex items-center justify-center hover:border-gold/40 transition-all"
                >
                  +
                </button>
              </div>
            </div>

            {/* Preparation Time */}
            <div className="bg-brown-light/50 rounded-xl p-4 border border-gold/10">
              <div className="flex items-center gap-2 text-cream/60 text-sm">
                <span>⏱️</span>
                <span>{t('prepTime')}:</span>
                <span className="text-gold font-semibold">{prepTimeStr}</span>
              </div>
            </div>

            {/* Total */}
            <div className="flex items-center justify-between bg-gold/10 rounded-xl p-4 border border-gold/20">
              <span className="text-cream/80">Jami:</span>
              <span className="text-2xl font-bold text-gold">{formatPrice(product.price * quantity)}</span>
            </div>

            <Button size="lg" className="w-full" onClick={handleAddToCart}>
              {t('addToCart')} 🛒
            </Button>
          </motion.div>
        </div>
      </div>
    </StoreLayout>
  )
}
