'use client'
import { cn } from '@/lib/utils'

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  options: { value: string; label: string }[]
}

export function Select({ label, options, className, ...props }: SelectProps) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="text-sm font-medium text-cream/80">{label}</label>
      )}
      <select
        className={cn(
          'w-full rounded-lg bg-brown-light/80 border border-gold/20 px-4 py-3 text-cream',
          'focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold/50',
          'transition-all duration-300 appearance-none cursor-pointer',
          className
        )}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-brown text-cream">
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}
