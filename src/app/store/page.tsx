'use client'
import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { motion, AnimatePresence } from 'framer-motion'
import { StoreLayout } from '@/components/layout/StoreLayout'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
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
  categoryId: string
  media: { id: string; url: string; type: string }[]
  category: { id: string; nameUz: string; nameRu: string; nameEn: string }
}

interface Category {
  id: string; nameUz: string; nameRu: string; nameEn: string
  _count: { products: number }
}

function getLocalized(item: { nameUz: string; nameRu: string; nameEn: string }): string {
  const locale = document.cookie.match(/locale=(\w+)/)?.[1] || 'uz'
  if (locale === 'ru') return item.nameRu
  if (locale === 'en') return item.nameEn
  return item.nameUz
}

export default function StorePage() {
  const t = useTranslations('store')
  const tCart = useTranslations('cart')
  const router = useRouter()
  const addItem = useCartStore((s) => s.addItem)

  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [sort, setSort] = useState('newest')
  const [search, setSearch] = useState('')

  useEffect(() => {
    Promise.all([
      fetch('/api/products').then((r) => r.json()),
      fetch('/api/categories').then((r) => r.json()),
    ]).then(([prods, cats]) => {
      setProducts(prods)
      setCategories(cats)
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (selectedCategory) params.set('category', selectedCategory)
    if (sort) params.set('sort', sort)
    if (search) params.set('search', search)
    fetch(`/api/products?${params}`)
      .then((r) => r.json())
      .then((data) => { setProducts(data); setLoading(false) })
  }, [selectedCategory, sort, search])

  const handleAddToCart = (product: Product) => {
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

  return (
    <StoreLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl sm:text-4xl font-bold text-gradient-gold mb-2">{t('title')}</h1>
        </motion.div>

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder={t('categories') + '...'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl bg-brown-light/50 border border-gold/20 px-4 py-3 pl-10 text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none transition-all"
            />
            <span className="absolute left-3 top-3.5 text-cream/40">🔍</span>
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl bg-brown-light/50 border border-gold/20 px-4 py-3 text-cream focus:border-gold focus:outline-none appearance-none cursor-pointer"
          >
            <option value="newest">{t('newest')}</option>
            <option value="priceAsc">{t('priceAsc')}</option>
            <option value="priceDesc">{t('priceDesc')}</option>
          </select>
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              !selectedCategory
                ? 'bg-gold text-brown'
                : 'bg-brown-light/50 text-cream/70 border border-gold/20 hover:border-gold/40'
            }`}
          >
            {t('allProducts')}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-gold text-brown'
                  : 'bg-brown-light/50 text-cream/70 border border-gold/20 hover:border-gold/40'
              }`}
            >
              {getLocalized(cat)} ({cat._count.products})
            </button>
          ))}
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="py-20"><Spinner size="lg" /></div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 text-cream/50">{t('noProducts')}</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {products.map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card className="overflow-hidden group">
                    {/* Product Image */}
                    <div
                      className="relative h-48 bg-brown-medium rounded-lg mb-4 overflow-hidden cursor-pointer"
                      onClick={() => router.push(`/store/${product.id}`)}
                    >
                      {product.media[0] ? (
                        <img
                          src={product.media[0].url}
                          alt={getLocalized(product)}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-4xl text-cream/20">
                          📦
                        </div>
                      )}
                      <div className="absolute top-2 right-2 bg-gold/90 text-brown px-2 py-1 rounded-lg text-xs font-bold">
                        {formatPrice(product.price)}
                      </div>
                    </div>

                    {/* Product Info */}
                    <h3
                      className="font-semibold text-cream mb-1 cursor-pointer hover:text-gold transition-colors"
                      onClick={() => router.push(`/store/${product.id}`)}
                    >
                      {getLocalized(product)}
                    </h3>
                    <p className="text-cream/40 text-xs mb-3">
                      {getLocalized(product.category)}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-gold font-bold">{formatPrice(product.price)}</span>
                      <Button size="sm" onClick={() => handleAddToCart(product)}>
                        {t('addToCart')}
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </StoreLayout>
  )
}
