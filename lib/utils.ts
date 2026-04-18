import { clsx, type ClassValue } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount / 100)
}

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('en-IE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(dateString))
}

export function formatShortDate(dateString: string): string {
  return new Intl.DateTimeFormat('en-IE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateString))
}

export function calculateCharityAmount(
  subscriptionAmount: number,
  percentage: number
): number {
  return Math.floor((subscriptionAmount * percentage) / 100)
}

export function calculatePrizePoolAmount(subscriptionAmount: number): number {
  return Math.floor(subscriptionAmount * 0.5)
}

export function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    active: 'text-emerald-400 bg-emerald-400/10',
    inactive: 'text-slate-400 bg-slate-400/10',
    cancelled: 'text-red-400 bg-red-400/10',
    lapsed: 'text-amber-400 bg-amber-400/10',
    pending: 'text-amber-400 bg-amber-400/10',
    paid: 'text-emerald-400 bg-emerald-400/10',
    rejected: 'text-red-400 bg-red-400/10',
    published: 'text-emerald-400 bg-emerald-400/10',
    simulated: 'text-blue-400 bg-blue-400/10',
  }
  return map[status] ?? 'text-slate-400 bg-slate-400/10'
}
