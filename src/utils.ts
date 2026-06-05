import { Transaction, Currency } from './types'

export function formatAmount(amount: number, currency: Currency): string {
  const fmt = amount.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  if (currency === 'USDT') return `${fmt} USDT`
  if (currency === 'BCB') return `Bs ${fmt}`
  return `€${fmt}`
}

export function formatShort(amount: number): string {
  if (amount >= 1000000) return `${(amount / 1000000).toFixed(1)}M`
  if (amount >= 1000) return `${(amount / 1000).toFixed(1)}k`
  return amount.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
  return `${d} ${months[m - 1]} ${y}`
}

export function formatDateShort(dateStr: string): string {
  const [, m, d] = dateStr.split('-').map(Number)
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
  return `${d} ${months[m - 1]}`
}

export function isOnline(lastSeen: string): boolean {
  return Date.now() - new Date(lastSeen).getTime() < 3 * 60 * 1000
}

export function timeAgo(isoStr: string): string {
  const diff = (Date.now() - new Date(isoStr).getTime()) / 1000
  if (diff < 60) return 'ahora mismo'
  if (diff < 3600) return `hace ${Math.floor(diff / 60)} min`
  if (diff < 86400) return `hace ${Math.floor(diff / 3600)} h`
  return `hace ${Math.floor(diff / 86400)} d`
}

export function getCurrentMonth(): string {
  return new Date().toISOString().slice(0, 7)
}

export function filterThisMonth(transactions: Transaction[]): Transaction[] {
  const month = getCurrentMonth()
  return transactions.filter(t => t.date.startsWith(month))
}

export function getMonthName(monthStr: string): string {
  const names = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
  const m = parseInt(monthStr.split('-')[1]) - 1
  return names[m] ?? monthStr
}

export const EXPENSE_CATEGORIES = [
  'Alimentación', 'Transporte', 'Vivienda', 'Salud', 'Educación',
  'Ocio y entretenimiento', 'Ropa', 'Servicios', 'Otros gastos',
]

export const INCOME_CATEGORIES = [
  'Salario', 'Freelance', 'Inversiones', 'Ventas', 'Alquiler', 'Otros ingresos',
]

export const INVENTORY_CATEGORIES = [
  'Electrónica', 'Ropa y calzado', 'Alimentos', 'Herramientas', 'Oficina',
  'Hogar', 'Deportes', 'Cosméticos', 'Otros',
]

export const CURRENCIES: Currency[] = ['USDT', 'BCB', 'EUR']

export const CURRENCY_LABELS: Record<Currency, string> = {
  USDT: 'USDT – Tether (dólar)',
  BCB: 'BCB – Boliviano (Bs)',
  EUR: 'EUR – Euro (€)',
}

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USDT: '$',
  BCB: 'Bs',
  EUR: '€',
}
