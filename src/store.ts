import { useState, useEffect, useCallback } from 'react'
import { Transaction, InventoryItem, AppSettings, Currency } from './types'

export const DEFAULT_SETTINGS: AppSettings = {
  plans: {
    basic: {
      id: 'basic',
      name: 'Básico',
      price: 0,
      currency: 'BCB',
      benefits: [
        'Registro de ingresos y egresos',
        'Hasta 50 transacciones/mes',
        'Inventario básico (10 artículos)',
        'Tasas de cambio estándar',
      ],
    },
    premium: {
      id: 'premium',
      name: 'Premium',
      price: 9.99,
      currency: 'USDT',
      benefits: [
        'Transacciones ilimitadas',
        'Inventario ilimitado',
        'Conversión de monedas en tiempo real',
        'Exportación de datos (próximamente)',
        'Soporte prioritario',
        '⭐ Insignia Premium exclusiva',
      ],
    },
  },
  exchangeRates: {
    USDT_BCB: 6.90,
    USDT_EUR: 0.925,
    BCB_EUR: 0.134,
    updatedAt: new Date().toISOString(),
  },
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch { return fallback }
}

function save<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function useTransactions(userId: string) {
  const key = `finanzas_tx_${userId}`
  const [transactions, setTransactions] = useState<Transaction[]>(() => load(key, []))

  useEffect(() => { save(key, transactions) }, [transactions, key])

  const addTransaction = useCallback((t: Omit<Transaction, 'id' | 'userId'>) => {
    setTransactions(prev => [{ ...t, id: Date.now().toString(), userId }, ...prev])
  }, [userId])

  const deleteTransaction = useCallback((id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id))
  }, [])

  return { transactions, addTransaction, deleteTransaction }
}

export function useInventory(userId: string) {
  const key = `finanzas_inv_${userId}`
  const [items, setItems] = useState<InventoryItem[]>(() => load(key, []))

  useEffect(() => { save(key, items) }, [items, key])

  const addItem = useCallback((item: Omit<InventoryItem, 'id' | 'userId' | 'createdAt'>) => {
    setItems(prev => [{ ...item, id: Date.now().toString(), userId, createdAt: new Date().toISOString() }, ...prev])
  }, [userId])

  const updateItem = useCallback((id: string, updates: Partial<InventoryItem>) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, ...updates } : i))
  }, [])

  const deleteItem = useCallback((id: string) => {
    setItems(prev => prev.filter(i => i.id !== id))
  }, [])

  return { items, addItem, updateItem, deleteItem }
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(() => load('finanzas_settings', DEFAULT_SETTINGS))

  useEffect(() => { save('finanzas_settings', settings) }, [settings])

  const updateRates = useCallback((rates: Partial<AppSettings['exchangeRates']>) => {
    setSettings(prev => ({
      ...prev,
      exchangeRates: { ...prev.exchangeRates, ...rates, updatedAt: new Date().toISOString() },
    }))
  }, [])

  const updatePlan = useCallback((planId: 'basic' | 'premium', updates: Partial<AppSettings['plans']['basic']>) => {
    setSettings(prev => ({
      ...prev,
      plans: { ...prev.plans, [planId]: { ...prev.plans[planId], ...updates } },
    }))
  }, [])

  return { settings, updateRates, updatePlan }
}

export function convertCurrency(amount: number, from: Currency, to: Currency, rates: AppSettings['exchangeRates']): number {
  if (from === to) return amount
  let inUSDT = from === 'USDT' ? amount : from === 'BCB' ? amount / rates.USDT_BCB : amount / rates.USDT_EUR
  if (to === 'USDT') return inUSDT
  if (to === 'BCB') return inUSDT * rates.USDT_BCB
  return inUSDT * rates.USDT_EUR
}
