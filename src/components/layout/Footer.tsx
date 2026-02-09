'use client'
import { useTranslations } from 'next-intl'

export function Footer() {
  const t = useTranslations('about')

  return (
    <footer className="border-t border-gold/10 bg-brown/50 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">💎</span>
            <span className="text-gradient-gold font-bold">Premium Store</span>
          </div>
          <p className="text-cream/50 text-sm">
            &copy; {new Date().getFullYear()} Premium Store. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
