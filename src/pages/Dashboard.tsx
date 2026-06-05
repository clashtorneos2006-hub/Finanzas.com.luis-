import { useState } from 'react'
import { TrendingUp, TrendingDown, DollarSign, Target } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useTransactions, useBudgets } from '../store'
import { formatCurrency, filterByPeriod, getMonthlyData, getCategoryData } from '../utils'
import { Period } from '../types'
import AddTransactionModal from '../components/AddTransactionModal'
import styles from './Dashboard.module.css'

const PERIODS: { label: string; value: Period }[] = [
  { label: 'Semana', value: 'week' },
  { label: 'Mes', value: 'month' },
  { label: 'Año', value: 'year' },
]

export default function Dashboard() {
  const { transactions, addTransaction } = useTransactions()
  const { budgets } = useBudgets()
  const [period, setPeriod] = useState<Period>('month')
  const [showModal, setShowModal] = useState(false)

  const filtered = filterByPeriod(transactions, period)
  const income = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const expenses = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const balance = income - expenses
  const savingsRate = income > 0 ? ((balance / income) * 100).toFixed(0) : '0'

  const monthlyData = getMonthlyData(transactions)
  const topExpenses = getCategoryData(filtered, 'expense').slice(0, 4)
  const recent = transactions.slice(0, 5)

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Panel principal</h1>
          <p className={styles.subtitle}>Resumen de tus finanzas</p>
        </div>
        <div className={styles.actions}>
          <div className={styles.periods}>
            {PERIODS.map(p => (
              <button
                key={p.value}
                className={`${styles.periodBtn} ${period === p.value ? styles.active : ''}`}
                onClick={() => setPeriod(p.value)}
              >
                {p.label}
              </button>
            ))}
          </div>
          <button className={styles.addBtn} onClick={() => setShowModal(true)}>
            + Añadir
          </button>
        </div>
      </div>

      <div className={styles.cards}>
        <div className={`${styles.card} ${styles.balanceCard}`}>
          <div className={styles.cardLabel}>Balance</div>
          <div className={styles.cardAmount} style={{ color: balance >= 0 ? 'var(--green)' : 'var(--red)' }}>
            {formatCurrency(balance)}
          </div>
          <div className={styles.cardSub}>Tasa de ahorro: {savingsRate}%</div>
          <DollarSign size={40} className={styles.cardIcon} />
        </div>
        <div className={styles.card}>
          <div className={styles.cardLabel}>Ingresos</div>
          <div className={styles.cardAmount} style={{ color: 'var(--green)' }}>
            {formatCurrency(income)}
          </div>
          <div className={styles.cardSub}>{filtered.filter(t => t.type === 'income').length} transacciones</div>
          <TrendingUp size={40} className={styles.cardIcon} style={{ color: 'var(--green)' }} />
        </div>
        <div className={styles.card}>
          <div className={styles.cardLabel}>Gastos</div>
          <div className={styles.cardAmount} style={{ color: 'var(--red)' }}>
            {formatCurrency(expenses)}
          </div>
          <div className={styles.cardSub}>{filtered.filter(t => t.type === 'expense').length} transacciones</div>
          <TrendingDown size={40} className={styles.cardIcon} style={{ color: 'var(--red)' }} />
        </div>
        <div className={styles.card}>
          <div className={styles.cardLabel}>Presupuestos activos</div>
          <div className={styles.cardAmount}>{budgets.length}</div>
          <div className={styles.cardSub}>categorías controladas</div>
          <Target size={40} className={styles.cardIcon} />
        </div>
      </div>

      <div className={styles.grid}>
        <div className={styles.chartCard}>
          <div className={styles.sectionTitle}>Evolución mensual</div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthlyData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v/1000}k`} />
              <Tooltip
                contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13 }}
                formatter={(v: number) => formatCurrency(v)}
              />
              <Area type="monotone" dataKey="income" stroke="#22c55e" fill="url(#incomeGrad)" strokeWidth={2} name="Ingresos" />
              <Area type="monotone" dataKey="expenses" stroke="#ef4444" fill="url(#expenseGrad)" strokeWidth={2} name="Gastos" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className={styles.sidePanel}>
          <div className={styles.sectionTitle}>Top gastos por categoría</div>
          {topExpenses.length === 0 ? (
            <p className={styles.empty}>Sin datos en este período</p>
          ) : (
            <div className={styles.categories}>
              {topExpenses.map((cat, i) => (
                <div key={cat.name} className={styles.catRow}>
                  <div className={styles.catInfo}>
                    <span className={styles.catDot} style={{ background: ['#6c63ff','#22c55e','#f59e0b','#ef4444'][i] }} />
                    <span className={styles.catName}>{cat.name}</span>
                  </div>
                  <span className={styles.catAmount}>{formatCurrency(cat.value)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className={styles.recentCard}>
        <div className={styles.sectionTitle}>Últimas transacciones</div>
        {recent.length === 0 ? (
          <p className={styles.empty}>No hay transacciones</p>
        ) : (
          <div className={styles.txList}>
            {recent.map(t => (
              <div key={t.id} className={styles.txRow}>
                <div className={`${styles.txIcon} ${t.type === 'income' ? styles.incomeIcon : styles.expenseIcon}`}>
                  {t.type === 'income' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                </div>
                <div className={styles.txInfo}>
                  <span className={styles.txDesc}>{t.description}</span>
                  <span className={styles.txCat}>{t.category} · {t.date}</span>
                </div>
                <span className={`${styles.txAmount} ${t.type === 'income' ? styles.incomeText : styles.expenseText}`}>
                  {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <AddTransactionModal onClose={() => setShowModal(false)} onAdd={addTransaction} />
      )}
    </div>
  )
}
