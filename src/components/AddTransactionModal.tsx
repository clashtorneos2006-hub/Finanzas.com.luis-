import { useState } from 'react'
import { X } from 'lucide-react'
import { Transaction, TransactionType } from '../types'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../utils'
import styles from './AddTransactionModal.module.css'

interface Props {
  onClose: () => void
  onAdd: (t: Omit<Transaction, 'id'>) => void
}

export default function AddTransactionModal({ onClose, onAdd }: Props) {
  const [type, setType] = useState<TransactionType>('expense')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0])
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  function handleTypeChange(t: TransactionType) {
    setType(t)
    setCategory(t === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0])
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const amt = parseFloat(amount)
    if (!amt || amt <= 0 || !description.trim()) return
    onAdd({ type, amount: amt, category, description: description.trim(), date })
    onClose()
  }

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Nueva transacción</h2>
          <button className={styles.closeBtn} onClick={onClose}><X size={18} /></button>
        </div>

        <div className={styles.typeTabs}>
          <button
            className={`${styles.typeBtn} ${type === 'expense' ? styles.expenseActive : ''}`}
            onClick={() => handleTypeChange('expense')}
          >
            Gasto
          </button>
          <button
            className={`${styles.typeBtn} ${type === 'income' ? styles.incomeActive : ''}`}
            onClick={() => handleTypeChange('income')}
          >
            Ingreso
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.group}>
            <label className={styles.label}>Importe (€)</label>
            <input
              className={styles.input}
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className={styles.group}>
            <label className={styles.label}>Descripción</label>
            <input
              className={styles.input}
              type="text"
              placeholder="Ej: Supermercado Mercadona"
              value={description}
              onChange={e => setDescription(e.target.value)}
              required
            />
          </div>
          <div className={styles.row}>
            <div className={styles.group}>
              <label className={styles.label}>Categoría</label>
              <select
                className={styles.select}
                value={category}
                onChange={e => setCategory(e.target.value)}
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className={styles.group}>
              <label className={styles.label}>Fecha</label>
              <input
                className={styles.input}
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                required
              />
            </div>
          </div>
          <button
            type="submit"
            className={`${styles.submitBtn} ${type === 'income' ? styles.incomeBtn : styles.expenseBtn}`}
          >
            Añadir {type === 'income' ? 'ingreso' : 'gasto'}
          </button>
        </form>
      </div>
    </div>
  )
}
