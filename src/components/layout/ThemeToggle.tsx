'use client'
import { useThemeStore } from '@/store/theme'
import { useEffect } from 'react'

export function ThemeToggle() {
  const { theme, toggleTheme } = useThemeStore()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-lg text-cream/70 hover:text-cream hover:bg-cream/5 transition-all"
      title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
    >
      {theme === 'dark' ? '☀️' : '🌙'}
    </button>
  )
}
