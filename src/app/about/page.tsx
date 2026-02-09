'use client'
import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import { StoreLayout } from '@/components/layout/StoreLayout'

export default function AboutPage() {
  const t = useTranslations('about')
  const [settings, setSettings] = useState<Record<string, string>>({})

  useEffect(() => {
    fetch('/api/settings').then((r) => r.json()).then(setSettings)
  }, [])

  const locale = typeof document !== 'undefined' ? document.cookie.match(/locale=(\w+)/)?.[1] || 'uz' : 'uz'
  const storeName = settings[`store_name_${locale}`] || settings.store_name_uz || 'Premium Store'
  const storeAbout = settings[`store_about_${locale}`] || settings.store_about_uz || ''

  return (
    <StoreLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <div className="text-6xl mb-4">💎</div>
          <h1 className="text-4xl font-bold text-gradient-gold mb-4">{storeName}</h1>
          <p className="text-cream/60 text-lg leading-relaxed max-w-xl mx-auto">{storeAbout}</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-brown-light/50 rounded-2xl p-8 border border-gold/10 space-y-6">
          <h2 className="text-2xl font-bold text-gradient-gold">{t('contact')}</h2>

          <div className="space-y-4">
            {settings.phone_primary && (
              <a href={`tel:${settings.phone_primary}`} className="flex items-center gap-4 p-4 rounded-xl bg-brown/50 border border-gold/10 hover:border-gold/30 transition-all group">
                <span className="text-2xl">📞</span>
                <div>
                  <p className="text-cream/50 text-sm">{t('phone')}</p>
                  <p className="text-cream group-hover:text-gold transition-colors">{settings.phone_primary}</p>
                </div>
              </a>
            )}

            {settings.phone_secondary && (
              <a href={`tel:${settings.phone_secondary}`} className="flex items-center gap-4 p-4 rounded-xl bg-brown/50 border border-gold/10 hover:border-gold/30 transition-all group">
                <span className="text-2xl">📱</span>
                <div>
                  <p className="text-cream/50 text-sm">{t('phone')} (2)</p>
                  <p className="text-cream group-hover:text-gold transition-colors">{settings.phone_secondary}</p>
                </div>
              </a>
            )}

            {settings.telegram_link && (
              <a href={`https://t.me/${settings.telegram_link.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 rounded-xl bg-brown/50 border border-gold/10 hover:border-gold/30 transition-all group">
                <span className="text-2xl">✈️</span>
                <div>
                  <p className="text-cream/50 text-sm">{t('telegram')}</p>
                  <p className="text-cream group-hover:text-gold transition-colors">{settings.telegram_link}</p>
                </div>
              </a>
            )}
          </div>
        </motion.div>
      </div>
    </StoreLayout>
  )
}
