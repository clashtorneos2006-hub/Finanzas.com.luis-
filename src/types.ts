export type TransactionType = 'income' | 'expense'

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  category: string
  description: string
  date: string
}

export interface Budget {
  id: string
  category: string
  limit: number
  color: string
}

export type Period = 'week' | 'month' | 'year'

export interface MonthlySummary {
  month: string
  income: number
  expenses: number
}
