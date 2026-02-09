'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const menuItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/admin/products', label: 'Mahsulotlar', icon: '📦' },
  { href: '/admin/orders', label: 'Buyurtmalar', icon: '🛒' },
  { href: '/admin/analytics', label: 'Analitika', icon: '📈' },
  { href: '/admin/settings', label: 'Sozlamalar', icon: '⚙️' },
  { href: '/admin/audit', label: 'Audit Log', icon: '📋' },
]

export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-brown border-r border-gold/10 z-40 flex flex-col">
      <div className="p-6 border-b border-gold/10">
        <Link href="/admin/dashboard" className="flex items-center gap-2">
          <span className="text-2xl">💎</span>
          <span className="text-gradient-gold font-bold text-lg">Admin Panel</span>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300',
              pathname === item.href || pathname?.startsWith(item.href + '/')
                ? 'bg-gold/10 text-gold border border-gold/20'
                : 'text-cream/60 hover:text-cream hover:bg-cream/5'
            )}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-gold/10">
        <Link
          href="/"
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-cream/40 hover:text-cream/70 transition-colors"
        >
          <span>🏠</span>
          <span>Do&apos;konga qaytish</span>
        </Link>
      </div>
    </aside>
  )
}
