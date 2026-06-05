import { useState, useMemo } from 'react'
import { Plus, Trash2, TrendingUp, TrendingDown, Search } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useTransactions, useSettings } from '../store'
import { formatAmount, formatDate, CURRENCIES, CURRENCY_SYMBOLS, filterThisMonth } from '../utils'
import { Currency, TransactionType } from '../types'
import AddTransactionModal from '../components/AddTransactionModal'
import styles from './Transactions.module.css'

type FilterType = 'all' | TransactionType

export default function Transactions() {
  const { user } = useAuth()
  const { transactions, addTransaction, deleteTransaction } = useTransactions(user!.id)
  const { settings } = useSettings()
  const [filter, setFilter] = useState<FilterType>('all')
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)

  const filtered = useMemo(() =>
    transactions.filter(t => {
      if (filter !== 'all' && t.type !== filter) return false
      if (search && !t.description.toLowerCase().includes(search.toLowerCase()) && !t.category.toLowerCase().includes(search.toLowerCase())) return false
      return true
    }),
    [transactions, filter, search]
  )

  const monthly = filterThisMonth(transactions)
  const monthIncome = monthly.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const monthExpenses = monthly.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)

  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>()
    for (const t of filtered) {
      const key = t.date
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(t)
    }
    return Array.from(map.entries()).sort(([a], [b]) => b.localeCompare(a))
  }, [filtered])

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Movimientos</h1>
        <div className={styles.summaryRow}>
          <div className={styles.summaryItem}>
            <TrendingUp size={14} className={styles.incomeIcon} />
            <div>
              <p className={styles.summaryLabel}>Ingresos</p>
              <p className={styles.summaryVal} style={{ color: 'var(--success)' }}>Bs {monthIncome.toFixed(2)}</p>
            </div>
          </div>
          <div className={styles.summaryDivider} />
          <div className={styles.summaryItem}>
            <TrendingDown size={14} className={styles.expenseIcon} />
            <div>
              <p className={styles.summaryLabel}>Gastos</p>
              <p className={styles.summaryVal} style={{ color: 'var(--danger)' }}>Bs {monthExpenses.toFixed(2)}</p>
            </div>
          </div>
          <div className={styles.summaryDivider} />
          <div className={styles.summaryItem}>
            <div>
              <p className={styles.summaryLabel}>Neto</p>
              <p className={styles.summaryVal} style={{ color: monthIncome - monthExpenses >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                Bs {(monthIncome - monthExpenses).toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.filters}>
        <div className={styles.searchWrap}>
          <Search size={14} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            placeholder="Buscar..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className={styles.filterTabs}>
          {(['all', 'income', 'expense'] as FilterType[]).map(f => (
            <button
              key={f}
              className={`${styles.filterTab} ${filter === f ? styles.filterActive : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'Todos' : f === 'income' ? 'Ingresos' : 'Gastos'}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.list}>
        {grouped.length === 0 ? (
          <div className="empty-state">
            <p className="empty-icon">🔍</p>
            <p className="empty-title">Sin resultados</p>
            <p className="empty-sub">Prueba con otros filtros o agrega un movimiento</p>
          </div>
        ) : (
          grouped.map(([date, items]) => (
            <div key={date} className={styles.group}>
              <p className={styles.dateLabel}>{formatDate(date)}</p>
              <div className={styles.groupList}>
                {items.map(t => (
                  <div key={t.id} className={styles.txRow}>
                    <div className={`${styles.txIcon} ${t.type === 'income' ? styles.iconIncome : styles.iconExpense}`}>
                      {t.type === 'income' ? <TrendingUp size={15} /> : <TrendingDown size={15} />}
                    </div>
                    <div className={styles.txInfo}>
                      <p className={styles.txDesc}>{t.description}</p>
                      <p className={styles.txMeta}>{t.category} · {t.currency}</p>
                    </div>
                    <div className={styles.txRight}>
                      <p className={`${styles.txAmount} ${t.type === 'income' ? styles.incomeText : styles.expenseText}`}>
                        {t.type === 'income' ? '+' : '-'}{formatAmount(t.amount, t.currency)}
                      </p>
                      <button
                        className={styles.deleteBtn}
                        onClick={() => deleteTransaction(t.id)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      <button className="fab" onClick={() => setShowAdd(true)}>
        <Plus size={26} strokeWidth={2.5} />
      </button>

      {showAdd && (
        <AddTransactionModal onClose={() => setShowAdd(false)} onAdd={addTransaction} settings={settings} />
      )}
    </div>
  )
}
