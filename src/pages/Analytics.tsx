import { useState } from 'react'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts'
import { useTransactions } from '../store'
import { formatCurrency, filterByPeriod, getMonthlyData, getCategoryData } from '../utils'
import { Period } from '../types'
import styles from './Analytics.module.css'

const PERIODS: { label: string; value: Period }[] = [
  { label: 'Semana', value: 'week' },
  { label: 'Mes', value: 'month' },
  { label: 'Año', value: 'year' },
]

const PIE_COLORS = ['#6c63ff', '#22c55e', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#8b5cf6', '#14b8a6']

export default function Analytics() {
  const { transactions } = useTransactions()
  const [period, setPeriod] = useState<Period>('month')

  const filtered = filterByPeriod(transactions, period)
  const monthlyData = getMonthlyData(transactions)
  const expensesByCategory = getCategoryData(filtered, 'expense')
  const incomeByCategory = getCategoryData(filtered, 'income')

  const totalExpenses = expensesByCategory.reduce((s, c) => s + c.value, 0)
  const totalIncome = incomeByCategory.reduce((s, c) => s + c.value, 0)

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Análisis</h1>
          <p className={styles.subtitle}>Visualiza tus hábitos financieros</p>
        </div>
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
      </div>

      <div className={styles.grid}>
        <div className={styles.card}>
          <div className={styles.cardTitle}>Gastos por categoría</div>
          {expensesByCategory.length === 0 ? (
            <p className={styles.empty}>Sin gastos en este período</p>
          ) : (
            <div className={styles.pieWrap}>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={expensesByCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={50}>
                    {expensesByCategory.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13 }}
                    formatter={(v: number) => formatCurrency(v)}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className={styles.legend}>
                {expensesByCategory.map((cat, i) => (
                  <div key={cat.name} className={styles.legendRow}>
                    <div className={styles.legendDot} style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className={styles.legendName}>{cat.name}</span>
                    <span className={styles.legendPct}>{((cat.value / totalExpenses) * 100).toFixed(0)}%</span>
                    <span className={styles.legendVal}>{formatCurrency(cat.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className={styles.card}>
          <div className={styles.cardTitle}>Ingresos por categoría</div>
          {incomeByCategory.length === 0 ? (
            <p className={styles.empty}>Sin ingresos en este período</p>
          ) : (
            <div className={styles.pieWrap}>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={incomeByCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={50}>
                    {incomeByCategory.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13 }}
                    formatter={(v: number) => formatCurrency(v)}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className={styles.legend}>
                {incomeByCategory.map((cat, i) => (
                  <div key={cat.name} className={styles.legendRow}>
                    <div className={styles.legendDot} style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className={styles.legendName}>{cat.name}</span>
                    <span className={styles.legendPct}>{((cat.value / totalIncome) * 100).toFixed(0)}%</span>
                    <span className={styles.legendVal}>{formatCurrency(cat.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.cardTitle}>Ingresos vs Gastos — últimos meses</div>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={monthlyData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v/1000}k`} />
            <Tooltip
              contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13 }}
              formatter={(v: number) => formatCurrency(v)}
            />
            <Legend wrapperStyle={{ fontSize: 13, color: 'var(--text-muted)' }} />
            <Bar dataKey="income" name="Ingresos" fill="#22c55e" radius={[4,4,0,0]} />
            <Bar dataKey="expenses" name="Gastos" fill="#ef4444" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
