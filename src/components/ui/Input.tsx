'use client'
import { cn } from '@/lib/utils'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export function Input({ label, error, className, ...props }: InputProps) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="text-sm font-medium text-cream/80">{label}</label>
      )}
      <input
        className={cn(
          'w-full rounded-lg bg-brown-light/80 border border-gold/20 px-4 py-3 text-cream',
          'placeholder:text-cream/40 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold/50',
          'transition-all duration-300',
          error && 'border-red-500 focus:border-red-500 focus:ring-red-500/50',
          className
        )}
        {...props}
      />
      {error && <p className="text-sm text-red-400">{error}</p>}
    </div>
  )
}
