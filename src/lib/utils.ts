export function generateOrderNumber(): string {
  const now = new Date()
  const year = now.getFullYear().toString().slice(-2)
  const month = (now.getMonth() + 1).toString().padStart(2, '0')
  const day = now.getDate().toString().padStart(2, '0')
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
  return `${year}${month}${day}-${random}`
}

export function formatPrice(price: number): string {
  return price.toLocaleString('uz-UZ') + " so'm"
}

export function formatDate(date: Date | string): string {
  const d = new Date(date)
  return d.toLocaleDateString('uz-UZ', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function calculatePreparationTime(items: { preparationTimePerUnit: number; quantity: number }[]): number {
  return items.reduce((total, item) => total + item.preparationTimePerUnit * item.quantity, 0)
}

export function getDeadline(preparationMinutes: number): Date {
  const deadline = new Date()
  deadline.setMinutes(deadline.getMinutes() + preparationMinutes)
  return deadline
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ')
}
