import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return ''
  return new Intl.NumberFormat('en-LK', { minimumFractionDigits: 2 }).format(amount)
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return ''
  return new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function roleLabel(role: string): string {
  const map: Record<string, string> = {
    SALES_EXECUTIVE: 'Sales Executive',
    GM_SALES: 'GM-Sales',
    ADMINISTRATOR: 'Administrator',
  }
  return map[role] || role
}

export function paymentMethodLabel(pm: string): string {
  const map: Record<string, string> = {
    SMART_PAYMENT_PLAN:          'Smart Payment Plan',
    INTEREST_FREE_PAYMENT_PLAN:  'Interest-Free Payment Plan',
    HYBRID_PAYMENT_PLAN:         'Hybrid Payment Plan',
    INVESTMENT_PLAN:             'Investment Plan',
  }
  return map[pm] || pm
}
