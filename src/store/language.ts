import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Locale = 'uz' | 'ru' | 'en'

interface LanguageStore {
  locale: Locale
  setLocale: (locale: Locale) => void
}

export const useLanguageStore = create<LanguageStore>()(
  persist(
    (set) => ({
      locale: 'uz',
      setLocale: (locale) => set({ locale }),
    }),
    { name: 'premium-store-language' }
  )
)
