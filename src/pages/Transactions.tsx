import { useState } from 'react'
import { Search, Trash2, TrendingUp, TrendingDown, Filter } from 'lucide-react'
import { useTransactions } from '../store'
import { formatCurrency, formatDate, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../utils'
import AddTransactionModal from '../components/AddTransactionModal'
import styles from './Transactions.module.css'

type FilterType = 'all' | 'income' | 'expense'

export default function Transactions() {
  const { transactions, addTransaction, deleteTransaction } = useTransactions()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<FilterType>('all')
  const [category, setCategory] = useState('')
  const [showModal, setShowModal] = useState(false)

  const allCategories = [...new Set(transactions.map(t => t.category))].sort()

  const filtered = transactions.filter(t => {
    const matchType = filter === 'all' || t.type === filter
    const matchCat = !category || t.category === category
    const matchSearch = !search || t.description.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase())
    return matchType && matchCat && matchSearch
  })

  const totalIncome = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const totalExpenses = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Transacciones</h1>
          <p className={styles.subtitle}>{filtered.length} registros encontrados</p>
        </div>
        <button className={styles.addBtn} onClick={() => setShowModal(true)}>
          + Nueva transacción
        </button>
      </div>

      <div className={styles.summary}>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Ingresos filtrados</span>
          <span className={styles.summaryValue} style={{ color: 'var(--green)' }}>{formatCurrency(totalIncome)}</span>
        </div>
        <div className={styles.summaryDivider} />
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Gastos filtrados</span>
          <span className={styles.summaryValue} style={{ color: 'var(--red)' }}>{formatCurrency(totalExpenses)}</span>
        </div>
        <div className={styles.summaryDivider} />
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Neto</span>
          <span className={styles.summaryValue} style={{ color: totalIncome - totalExpenses >= 0 ? 'var(--green)' : 'var(--red)' }}>
            {formatCurrency(totalIncome - totalExpenses)}
          </span>
        </div>
      </div>

      <div className={styles.filters}>
        <div className={styles.searchWrap}>
          <Search size={15} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            placeholder="Buscar transacciones..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className={styles.filterBtns}>
          {(['all', 'income', 'expense'] as FilterType[]).map(f => (
            <button
              key={f}
              className={`${styles.filterBtn} ${filter === f ? styles.active : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'Todos' : f === 'income' ? 'Ingresos' : 'Gastos'}
            </button>
          ))}
        </div>
        <div className={styles.catFilter}>
          <Filter size={14} className={styles.filterIcon} />
          <select
            className={styles.catSelect}
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            <option value="">Todas las categorías</option>
            {allCategories.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.list}>
        {filtered.length === 0 ? (
          <div className={styles.empty}>
            <p>No hay transacciones que coincidan con los filtros</p>
          </div>
        ) : (
          filtered.map(t => (
            <div key={t.id} className={styles.row}>
              <div className={`${styles.icon} ${t.type === 'income' ? styles.incomeIcon : styles.expenseIcon}`}>
                {t.type === 'income' ? <TrendingUp size={15} /> : <TrendingDown size={15} />}
              </div>
              <div className={styles.info}>
                <span className={styles.desc}>{t.description}</span>
                <span className={styles.meta}>{t.category} · {formatDate(t.date)}</span>
              </div>
              <span className={`${styles.amount} ${t.type === 'income' ? styles.incomeText : styles.expenseText}`}>
                {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
              </span>
              <button className={styles.deleteBtn} onClick={() => deleteTransaction(t.id)}>
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <AddTransactionModal onClose={() => setShowModal(false)} onAdd={addTransaction} />
      )}
    </div>
  )
}
