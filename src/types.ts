export type TransactionType = 'income' | 'expense'
export type Currency = 'USDT' | 'BCB' | 'EUR'
export type UserRole = 'basic' | 'premium' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  password: string
  role: UserRole
  createdAt: string
  lastSeen: string
}

export interface Transaction {
  id: string
  userId: string
  type: TransactionType
  amount: number
  currency: Currency
  category: string
  description: string
  date: string
}

export interface InventoryItem {
  id: string
  userId: string
  name: string
  description: string
  quantity: number
  price: number
  currency: Currency
  category: string
  createdAt: string
}

export interface ExchangeRates {
  USDT_BCB: number
  USDT_EUR: number
  BCB_EUR: number
  updatedAt: string
}

export interface Plan {
  id: 'basic' | 'premium'
  name: string
  price: number
  currency: Currency
  benefits: string[]
}

export interface AppSettings {
  plans: { basic: Plan; premium: Plan }
  exchangeRates: ExchangeRates
}
