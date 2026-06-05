import { useState, useMemo } from 'react'
import { TrendingUp, TrendingDown, Plus, RefreshCw } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useTransactions, useSettings, convertCurrency } from '../store'
import { filterThisMonth, formatAmount, formatDateShort, getMonthName, getCurrentMonth, CURRENCIES, CURRENCY_SYMBOLS } from '../utils'
import { Currency } from '../types'
import AddTransactionModal from '../components/AddTransactionModal'
import styles from './Dashboard.module.css'

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Buenos días'
  if (h < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

export default function Dashboard() {
  const { user } = useAuth()
  const { transactions, addTransaction } = useTransactions(user!.id)
  const { settings } = useSettings()
  const [displayCurrency, setDisplayCurrency] = useState<Currency>('BCB')
  const [showAdd, setShowAdd] = useState(false)
  const [showRates, setShowRates] = useState(false)

  const monthly = filterThisMonth(transactions)
  const currentMonth = getCurrentMonth()

  const { totalIncome, totalExpenses, balance } = useMemo(() => {
    const rates = settings.exchangeRates
    let income = 0, expenses = 0
    for (const t of monthly) {
      const converted = convertCurrency(t.amount, t.currency, displayCurrency, rates)
      if (t.type === 'income') income += converted
      else expenses += converted
    }
    return { totalIncome: income, totalExpenses: expenses, balance: income - expenses }
  }, [monthly, displayCurrency, settings.exchangeRates])

  const recent = transactions.slice(0, 8)
  const monthName = getMonthName(currentMonth)

  const rates = settings.exchangeRates
  const ratesList = [
    { label: `1 USDT`, value: `Bs ${rates.USDT_BCB.toFixed(2)}` },
    { label: `1 USDT`, value: `€${rates.USDT_EUR.toFixed(3)}` },
    { label: `1 BCB`, value: `€${rates.BCB_EUR.toFixed(4)}` },
  ]

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerTop}>
          <div>
            <p className={styles.greeting}>{greeting()},</p>
            <h1 className={styles.userName}>
              {user!.name.split(' ')[0]} 👋
              {user!.role === 'premium' && <span className="badge-premium" style={{ marginLeft: 8, verticalAlign: 'middle' }}>⭐ Premium</span>}
              {user!.role === 'admin' && <span className="badge-admin" style={{ marginLeft: 8, verticalAlign: 'middle' }}>Admin</span>}
            </h1>
          </div>
          <div className={styles.currencySel}>
            {CURRENCIES.map(c => (
              <button
                key={c}
                className={`${styles.currBtn} ${displayCurrency === c ? styles.currActive : ''}`}
                onClick={() => setDisplayCurrency(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.balanceCard}>
          <p className={styles.balanceLabel}>{monthName} · Balance</p>
          <p className={`${styles.balanceAmount} ${balance < 0 ? styles.negative : ''}`}>
            {CURRENCY_SYMBOLS[displayCurrency]} {Math.abs(balance).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            {balance < 0 && <span className={styles.negativeSign}> (negativo)</span>}
          </p>
          <div className={styles.tiles}>
            <div className={styles.tile}>
              <TrendingUp size={16} className={styles.tileIconIncome} />
              <div>
                <p className={styles.tileLabel}>Ingresos</p>
                <p className={styles.tileValue} style={{ color: '#fff' }}>
                  {CURRENCY_SYMBOLS[displayCurrency]} {totalIncome.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
            </div>
            <div className={styles.tileDivider} />
            <div className={styles.tile}>
              <TrendingDown size={16} className={styles.tileIconExpense} />
              <div>
                <p className={styles.tileLabel}>Gastos</p>
                <p className={styles.tileValue} style={{ color: '#fff' }}>
                  {CURRENCY_SYMBOLS[displayCurrency]} {totalExpenses.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.body}>
        <button className={styles.ratesRow} onClick={() => setShowRates(s => !s)}>
          <RefreshCw size={13} />
          <span>Tasas de cambio</span>
          <span className={styles.ratesUpdated}>actualizado</span>
          <span className={styles.ratesToggle}>{showRates ? '▲' : '▼'}</span>
        </button>
        {showRates && (
          <div className={styles.ratesGrid}>
            {ratesList.map((r, i) => (
              <div key={i} className={styles.rateItem}>
                <span className={styles.rateFrom}>{r.label}</span>
                <span className={styles.rateTo}>{r.value}</span>
              </div>
            ))}
          </div>
        )}

        <div className={styles.sectionHeader}>
          <p className="section-header" style={{ padding: 0, paddingTop: 4 }}>Últimos movimientos</p>
          {transactions.length > 0 && (
            <a href="/transactions" className={styles.seeAll}>Ver todos</a>
          )}
        </div>

        {recent.length === 0 ? (
          <div className="empty-state">
            <p className="empty-icon">💸</p>
            <p className="empty-title">Sin movimientos aún</p>
            <p className="empty-sub">Toca el botón + para registrar tu primer ingreso o gasto</p>
          </div>
        ) : (
          <div className={styles.txList}>
            {recent.map(t => (
              <div key={t.id} className={styles.txRow}>
                <div className={`${styles.txIcon} ${t.type === 'income' ? styles.iconIncome : styles.iconExpense}`}>
                  {t.type === 'income' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                </div>
                <div className={styles.txInfo}>
                  <p className={styles.txDesc}>{t.description}</p>
                  <p className={styles.txMeta}>{t.category} · {formatDateShort(t.date)}</p>
                </div>
                <p className={`${styles.txAmount} ${t.type === 'income' ? styles.amountIncome : styles.amountExpense}`}>
                  {t.type === 'income' ? '+' : '-'}{formatAmount(t.amount, t.currency)}
                </p>
              </div>
            ))}
          </div>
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
