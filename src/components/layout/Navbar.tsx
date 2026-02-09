'use client'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import { useCartStore } from '@/store/cart'
import { LanguageSwitcher } from './LanguageSwitcher'
import { ThemeToggle } from './ThemeToggle'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

export function Navbar() {
  const t = useTranslations('nav')
  const cartItems = useCartStore((s) => s.getTotalItems())
  const pathname = usePathname()

  const links = [
    { href: '/', label: t('home'), icon: '🏠' },
    { href: '/store', label: t('store'), icon: '🛍️' },
    { href: '/cart', label: t('cart'), icon: '🛒', badge: cartItems },
    { href: '/about', label: t('about'), icon: 'ℹ️' },
  ]

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-40 glass"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">💎</span>
            <span className="text-gradient-gold font-bold text-lg hidden sm:block">Premium</span>
          </Link>

          <div className="flex items-center gap-1 sm:gap-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'relative px-2 sm:px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300',
                  pathname === link.href
                    ? 'text-gold bg-gold/10'
                    : 'text-cream/70 hover:text-cream hover:bg-cream/5'
                )}
              >
                <span className="sm:hidden">{link.icon}</span>
                <span className="hidden sm:inline">{link.label}</span>
                {link.badge ? (
                  <span className="absolute -top-1 -right-1 bg-gold text-brown text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                    {link.badge}
                  </span>
                ) : null}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <LanguageSwitcher />
          </div>
        </div>
      </div>
    </motion.nav>
  )
}
