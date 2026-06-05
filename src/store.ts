import { useState, useEffect, useCallback } from 'react'
import { Transaction, Budget } from './types'

const TRANSACTIONS_KEY = 'finanzas_transactions'
const BUDGETS_KEY = 'finanzas_budgets'

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function saveToStorage<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value))
}

const SEED_TRANSACTIONS: Transaction[] = [
  { id: '1', type: 'income', amount: 3500, category: 'Salario', description: 'Nómina junio', date: '2026-06-01' },
  { id: '2', type: 'expense', amount: 900, category: 'Vivienda', description: 'Alquiler', date: '2026-06-01' },
  { id: '3', type: 'expense', amount: 120, category: 'Alimentación', description: 'Supermercado', date: '2026-06-02' },
  { id: '4', type: 'expense', amount: 45, category: 'Transporte', description: 'Gasolina', date: '2026-06-03' },
  { id: '5', type: 'income', amount: 250, category: 'Freelance', description: 'Proyecto diseño', date: '2026-06-04' },
  { id: '6', type: 'expense', amount: 60, category: 'Ocio', description: 'Cine y cena', date: '2026-06-04' },
  { id: '7', type: 'expense', amount: 35, category: 'Salud', description: 'Farmacia', date: '2026-06-05' },
  { id: '8', type: 'expense', amount: 80, category: 'Alimentación', description: 'Restaurante', date: '2026-05-28' },
  { id: '9', type: 'income', amount: 3500, category: 'Salario', description: 'Nómina mayo', date: '2026-05-01' },
  { id: '10', type: 'expense', amount: 900, category: 'Vivienda', description: 'Alquiler', date: '2026-05-01' },
  { id: '11', type: 'expense', amount: 200, category: 'Ropa', description: 'Ropa nueva', date: '2026-05-10' },
  { id: '12', type: 'expense', amount: 50, category: 'Transporte', description: 'Transporte público', date: '2026-05-15' },
  { id: '13', type: 'income', amount: 150, category: 'Inversiones', description: 'Dividendos', date: '2026-05-20' },
  { id: '14', type: 'expense', amount: 95, category: 'Salud', description: 'Médico', date: '2026-04-12' },
  { id: '15', type: 'income', amount: 3500, category: 'Salario', description: 'Nómina abril', date: '2026-04-01' },
  { id: '16', type: 'expense', amount: 900, category: 'Vivienda', description: 'Alquiler', date: '2026-04-01' },
  { id: '17', type: 'expense', amount: 140, category: 'Alimentación', description: 'Supermercado', date: '2026-04-08' },
]

const SEED_BUDGETS: Budget[] = [
  { id: 'b1', category: 'Alimentación', limit: 400, color: '#6c63ff' },
  { id: 'b2', category: 'Transporte', limit: 150, color: '#22c55e' },
  { id: 'b3', category: 'Ocio', limit: 200, color: '#f59e0b' },
  { id: 'b4', category: 'Salud', limit: 100, color: '#ef4444' },
  { id: 'b5', category: 'Ropa', limit: 150, color: '#ec4899' },
]

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    loadFromStorage(TRANSACTIONS_KEY, SEED_TRANSACTIONS)
  )

  useEffect(() => {
    saveToStorage(TRANSACTIONS_KEY, transactions)
  }, [transactions])

  const addTransaction = useCallback((t: Omit<Transaction, 'id'>) => {
    setTransactions(prev => [{ ...t, id: Date.now().toString() }, ...prev])
  }, [])

  const deleteTransaction = useCallback((id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id))
  }, [])

  return { transactions, addTransaction, deleteTransaction }
}

export function useBudgets() {
  const [budgets, setBudgets] = useState<Budget[]>(() =>
    loadFromStorage(BUDGETS_KEY, SEED_BUDGETS)
  )

  useEffect(() => {
    saveToStorage(BUDGETS_KEY, budgets)
  }, [budgets])

  const addBudget = useCallback((b: Omit<Budget, 'id'>) => {
    setBudgets(prev => [...prev, { ...b, id: Date.now().toString() }])
  }, [])

  const updateBudget = useCallback((id: string, updates: Partial<Budget>) => {
    setBudgets(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b))
  }, [])

  const deleteBudget = useCallback((id: string) => {
    setBudgets(prev => prev.filter(b => b.id !== id))
  }, [])

  return { budgets, addBudget, updateBudget, deleteBudget }
}
