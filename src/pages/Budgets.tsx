import { useState } from 'react'
import { Pencil, Trash2, Plus } from 'lucide-react'
import { useTransactions, useBudgets } from '../store'
import { formatCurrency, EXPENSE_CATEGORIES, BUDGET_COLORS } from '../utils'
import { Budget } from '../types'
import styles from './Budgets.module.css'

interface FormState {
  category: string
  limit: string
  color: string
}

const DEFAULT_FORM: FormState = { category: EXPENSE_CATEGORIES[0], limit: '', color: BUDGET_COLORS[0] }

export default function Budgets() {
  const { transactions } = useTransactions()
  const { budgets, addBudget, updateBudget, deleteBudget } = useBudgets()
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(DEFAULT_FORM)

  const currentMonth = new Date().toISOString().slice(0, 7)
  const monthlyExpenses = transactions.filter(
    t => t.type === 'expense' && t.date.startsWith(currentMonth)
  )

  function getSpent(category: string) {
    return monthlyExpenses.filter(t => t.category === category).reduce((s, t) => s + t.amount, 0)
  }

  function handleEdit(b: Budget) {
    setEditId(b.id)
    setForm({ category: b.category, limit: String(b.limit), color: b.color })
    setShowForm(true)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const limit = parseFloat(form.limit)
    if (!limit || limit <= 0) return
    if (editId) {
      updateBudget(editId, { category: form.category, limit, color: form.color })
      setEditId(null)
    } else {
      addBudget({ category: form.category, limit, color: form.color })
    }
    setForm(DEFAULT_FORM)
    setShowForm(false)
  }

  function handleCancel() {
    setEditId(null)
    setForm(DEFAULT_FORM)
    setShowForm(false)
  }

  const totalBudget = budgets.reduce((s, b) => s + b.limit, 0)
  const totalSpent = budgets.reduce((s, b) => s + getSpent(b.category), 0)

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Presupuestos</h1>
          <p className={styles.subtitle}>Control de gastos mensuales</p>
        </div>
        <button className={styles.addBtn} onClick={() => { setShowForm(true); setEditId(null); setForm(DEFAULT_FORM) }}>
          <Plus size={15} /> Nuevo presupuesto
        </button>
      </div>

      <div className={styles.summary}>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Total presupuestado</span>
          <span className={styles.summaryValue}>{formatCurrency(totalBudget)}</span>
        </div>
        <div className={styles.summaryDivider} />
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Gastado este mes</span>
          <span className={styles.summaryValue} style={{ color: totalSpent > totalBudget ? 'var(--red)' : 'var(--text)' }}>
            {formatCurrency(totalSpent)}
          </span>
        </div>
        <div className={styles.summaryDivider} />
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Disponible</span>
          <span className={styles.summaryValue} style={{ color: totalBudget - totalSpent >= 0 ? 'var(--green)' : 'var(--red)' }}>
            {formatCurrency(totalBudget - totalSpent)}
          </span>
        </div>
      </div>

      {showForm && (
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.formTitle}>{editId ? 'Editar presupuesto' : 'Nuevo presupuesto'}</div>
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Categoría</label>
              <select
                className={styles.select}
                value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              >
                {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Límite mensual (€)</label>
              <input
                className={styles.input}
                type="number"
                min="1"
                step="1"
                placeholder="200"
                value={form.limit}
                onChange={e => setForm(f => ({ ...f, limit: e.target.value }))}
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Color</label>
              <div className={styles.colorPicker}>
                {BUDGET_COLORS.map(c => (
                  <button
                    key={c}
                    type="button"
                    className={`${styles.colorDot} ${form.color === c ? styles.colorSelected : ''}`}
                    style={{ background: c }}
                    onClick={() => setForm(f => ({ ...f, color: c }))}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className={styles.formActions}>
            <button type="submit" className={styles.saveBtn}>
              {editId ? 'Guardar cambios' : 'Crear presupuesto'}
            </button>
            <button type="button" className={styles.cancelBtn} onClick={handleCancel}>Cancelar</button>
          </div>
        </form>
      )}

      <div className={styles.list}>
        {budgets.length === 0 ? (
          <div className={styles.empty}>
            <p>No hay presupuestos configurados</p>
            <p className={styles.emptyHint}>Añade presupuestos para controlar tus gastos mensuales</p>
          </div>
        ) : (
          budgets.map(b => {
            const spent = getSpent(b.category)
            const pct = Math.min((spent / b.limit) * 100, 100)
            const over = spent > b.limit
            return (
              <div key={b.id} className={styles.card}>
                <div className={styles.cardHeader}>
                  <div className={styles.cardLeft}>
                    <span className={styles.catDot} style={{ background: b.color }} />
                    <span className={styles.catName}>{b.category}</span>
                  </div>
                  <div className={styles.cardRight}>
                    <span className={styles.spent} style={{ color: over ? 'var(--red)' : 'var(--text)' }}>
                      {formatCurrency(spent)}
                    </span>
                    <span className={styles.limit}>/ {formatCurrency(b.limit)}</span>
                    <button className={styles.editBtn} onClick={() => handleEdit(b)}><Pencil size={13} /></button>
                    <button className={styles.delBtn} onClick={() => deleteBudget(b.id)}><Trash2 size={13} /></button>
                  </div>
                </div>
                <div className={styles.barBg}>
                  <div
                    className={styles.barFill}
                    style={{ width: `${pct}%`, background: over ? 'var(--red)' : b.color }}
                  />
                </div>
                <div className={styles.cardFooter}>
                  <span className={styles.pctLabel} style={{ color: over ? 'var(--red)' : 'var(--text-muted)' }}>
                    {pct.toFixed(0)}% usado
                  </span>
                  <span className={styles.remainLabel} style={{ color: over ? 'var(--red)' : 'var(--green)' }}>
                    {over ? `${formatCurrency(spent - b.limit)} excedido` : `${formatCurrency(b.limit - spent)} disponible`}
                  </span>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
