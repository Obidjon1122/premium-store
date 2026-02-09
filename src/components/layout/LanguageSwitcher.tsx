'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

const languages = [
  { code: 'uz', label: "O'z", flag: '🇺🇿' },
  { code: 'ru', label: 'Ру', flag: '🇷🇺' },
  { code: 'en', label: 'En', flag: '🇬🇧' },
]

export function LanguageSwitcher() {
  const [isOpen, setIsOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const switchLanguage = (locale: string) => {
    document.cookie = `locale=${locale};path=/;max-age=${60 * 60 * 24 * 365}`
    setIsOpen(false)
    startTransition(() => {
      router.refresh()
    })
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-center gap-1 px-2 py-1.5 rounded-lg text-sm',
          'text-cream/70 hover:text-cream hover:bg-cream/5 transition-all',
          isPending && 'opacity-50'
        )}
      >
        🌐
        <svg className={cn('w-3 h-3 transition-transform', isOpen && 'rotate-180')} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-50 bg-brown border border-gold/20 rounded-lg shadow-xl overflow-hidden min-w-[120px]">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => switchLanguage(lang.code)}
                className="w-full px-3 py-2 text-left text-sm text-cream/80 hover:bg-gold/10 hover:text-gold flex items-center gap-2 transition-colors"
              >
                <span>{lang.flag}</span>
                <span>{lang.label}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
