import { useState, FormEvent } from 'react'
import { X } from 'lucide-react'
import { Transaction, TransactionType, Currency } from '../types'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, CURRENCIES, CURRENCY_LABELS } from '../utils'
import { AppSettings } from '../types'
import styles from './AddTransactionModal.module.css'

interface Props {
  onClose: () => void
  onAdd: (t: Omit<Transaction, 'id' | 'userId'>) => void
  settings: AppSettings
}

export default function AddTransactionModal({ onClose, onAdd, settings }: Props) {
  const [type, setType] = useState<TransactionType>('expense')
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState<Currency>('BCB')
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0])
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  function handleTypeChange(t: TransactionType) {
    setType(t)
    setCategory(t === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0])
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const amt = parseFloat(amount)
    if (!amt || amt <= 0 || !description.trim()) return
    onAdd({ type, amount: amt, currency, category, description: description.trim(), date })
    onClose()
  }

  const rates = settings.exchangeRates
  const amt = parseFloat(amount) || 0

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-sheet">
        <div className="sheet-handle" />

        <div className={styles.header}>
          <h2 className="sheet-title" style={{ marginBottom: 0 }}>Nuevo movimiento</h2>
          <button className={styles.closeBtn} onClick={onClose}><X size={18} /></button>
        </div>

        <div className={styles.typeTabs}>
          <button
            className={`${styles.typeBtn} ${type === 'expense' ? styles.expenseActive : ''}`}
            onClick={() => handleTypeChange('expense')}
          >
            💸 Gasto
          </button>
          <button
            className={`${styles.typeBtn} ${type === 'income' ? styles.incomeActive : ''}`}
            onClick={() => handleTypeChange('income')}
          >
            💰 Ingreso
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles.amountRow}>
            <div className={styles.currencyBtns}>
              {CURRENCIES.map(c => (
                <button key={c} type="button"
                  className={`${styles.currBtn} ${currency === c ? styles.currActive : ''}`}
                  onClick={() => setCurrency(c)}
                >{c}</button>
              ))}
            </div>
            <div className={styles.amountWrap}>
              <span className={styles.currSymbol}>
                {currency === 'USDT' ? '$' : currency === 'BCB' ? 'Bs' : '€'}
              </span>
              <input
                className={styles.amountInput}
                type="number"
                inputMode="decimal"
                placeholder="0.00"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                required
                autoFocus
              />
            </div>

            {amt > 0 && (
              <div className={styles.convertRow}>
                {CURRENCIES.filter(c => c !== currency).map(c => {
                  let val = 0
                  if (currency === 'USDT') val = c === 'BCB' ? amt * rates.USDT_BCB : amt * rates.USDT_EUR
                  else if (currency === 'BCB') val = c === 'USDT' ? amt / rates.USDT_BCB : amt * rates.BCB_EUR
                  else val = c === 'USDT' ? amt / rates.USDT_EUR : amt / rates.BCB_EUR
                  return (
                    <span key={c} className={styles.convertItem}>
                      ≈ {c === 'BCB' ? 'Bs ' : c === 'EUR' ? '€' : ''}{val.toFixed(2)} {c}
                    </span>
                  )
                })}
              </div>
            )}
          </div>

          <div className="field-group">
            <label className="field-label">Descripción</label>
            <input
              className="field-input"
              type="text"
              placeholder="¿En qué gastaste o ganaste?"
              value={description}
              onChange={e => setDescription(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="field-group">
              <label className="field-label">Categoría</label>
              <select className="field-input" value={category} onChange={e => setCategory(e.target.value)}>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="field-group">
              <label className="field-label">Fecha</label>
              <input
                className="field-input"
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className={styles.submitBtn}
            style={{ background: type === 'income' ? 'var(--success)' : 'var(--danger)' }}
          >
            {type === 'income' ? '+ Registrar ingreso' : '- Registrar gasto'}
          </button>
        </form>
      </div>
    </div>
  )
}
