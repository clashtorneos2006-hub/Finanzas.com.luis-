import { Transaction } from './types'
import { format, startOfWeek, startOfMonth, startOfYear, isAfter, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount)
}

export function formatDate(dateStr: string): string {
  return format(parseISO(dateStr), 'd MMM yyyy', { locale: es })
}

export function filterByPeriod(transactions: Transaction[], period: string): Transaction[] {
  const now = new Date()
  let start: Date
  if (period === 'week') start = startOfWeek(now, { weekStartsOn: 1 })
  else if (period === 'month') start = startOfMonth(now)
  else start = startOfYear(now)
  return transactions.filter(t => isAfter(parseISO(t.date), start) || parseISO(t.date).getTime() === start.getTime())
}

export function getMonthlyData(transactions: Transaction[]) {
  const map: Record<string, { income: number; expenses: number }> = {}
  for (const t of transactions) {
    const key = t.date.slice(0, 7)
    if (!map[key]) map[key] = { income: 0, expenses: 0 }
    if (t.type === 'income') map[key].income += t.amount
    else map[key].expenses += t.amount
  }
  return Object.entries(map)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({
      month: format(parseISO(month + '-01'), 'MMM yy', { locale: es }),
      ...data,
    }))
}

export function getCategoryData(transactions: Transaction[], type: 'income' | 'expense') {
  const map: Record<string, number> = {}
  for (const t of transactions.filter(t => t.type === type)) {
    map[t.category] = (map[t.category] || 0) + t.amount
  }
  return Object.entries(map)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
}

export const EXPENSE_CATEGORIES = [
  'Vivienda', 'Alimentación', 'Transporte', 'Salud', 'Ocio',
  'Ropa', 'Educación', 'Servicios', 'Otros',
]

export const INCOME_CATEGORIES = [
  'Salario', 'Freelance', 'Inversiones', 'Alquiler', 'Otros ingresos',
]

export const BUDGET_COLORS = [
  '#6c63ff', '#22c55e', '#f59e0b', '#ef4444', '#ec4899',
  '#06b6d4', '#8b5cf6', '#14b8a6', '#f97316',
]
