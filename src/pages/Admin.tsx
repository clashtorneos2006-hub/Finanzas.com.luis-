import { useState, useMemo } from 'react'
import { X, Users, CreditCard, RefreshCw, Package, Crown, Trash2, UserCheck, UserX } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useSettings } from '../store'
import { isOnline, timeAgo, CURRENCIES, CURRENCY_SYMBOLS } from '../utils'
import { UserRole, Currency } from '../types'
import styles from './Admin.module.css'

type Tab = 'users' | 'plans' | 'rates' | 'inventory'

interface Props {
  onClose: () => void
}

export default function AdminPanel({ onClose }: Props) {
  const { users, updateUserRole, removeUser } = useAuth()
  const { settings, updateRates, updatePlan } = useSettings()
  const [tab, setTab] = useState<Tab>('users')

  const [ratesBCB, setRatesBCB] = useState(String(settings.exchangeRates.USDT_BCB))
  const [ratesEUR, setRatesEUR] = useState(String(settings.exchangeRates.USDT_EUR))
  const [ratesBCBEUR, setRatesBCBEUR] = useState(String(settings.exchangeRates.BCB_EUR))

  const [basicPrice, setBasicPrice] = useState(String(settings.plans.basic.price))
  const [premiumPrice, setPremiumPrice] = useState(String(settings.plans.premium.price))
  const [premiumCurrency, setPremiumCurrency] = useState<Currency>(settings.plans.premium.currency)

  const nonAdminUsers = users.filter(u => u.id !== 'admin')
  const onlineCount = users.filter(u => isOnline(u.lastSeen)).length

  function saveRates() {
    updateRates({
      USDT_BCB: parseFloat(ratesBCB) || settings.exchangeRates.USDT_BCB,
      USDT_EUR: parseFloat(ratesEUR) || settings.exchangeRates.USDT_EUR,
      BCB_EUR: parseFloat(ratesBCBEUR) || settings.exchangeRates.BCB_EUR,
    })
    alert('✅ Tasas actualizadas correctamente')
  }

  function savePlans() {
    updatePlan('basic', { price: parseFloat(basicPrice) || 0 })
    updatePlan('premium', { price: parseFloat(premiumPrice) || 9.99, currency: premiumCurrency })
    alert('✅ Planes actualizados correctamente')
  }

  const allInventory = useMemo(() => {
    const result: { userName: string; itemCount: number; totalBCB: number }[] = []
    for (const u of nonAdminUsers) {
      const key = `finanzas_inv_${u.id}`
      try {
        const items = JSON.parse(localStorage.getItem(key) || '[]')
        const total = items.reduce((s: number, i: { price: number; quantity: number }) => s + i.price * i.quantity, 0)
        result.push({ userName: u.name, itemCount: items.length, totalBCB: total })
      } catch { result.push({ userName: u.name, itemCount: 0, totalBCB: 0 }) }
    }
    return result
  }, [nonAdminUsers])

  const TABS = [
    { id: 'users' as Tab, icon: Users, label: 'Usuarios' },
    { id: 'plans' as Tab, icon: CreditCard, label: 'Planes' },
    { id: 'rates' as Tab, icon: RefreshCw, label: 'Tasas' },
    { id: 'inventory' as Tab, icon: Package, label: 'Inventario' },
  ]

  return (
    <div className={styles.overlay}>
      <div className={styles.panel}>
        <div className={styles.header}>
          <div>
            <p className={styles.headerSub}>Panel de administración</p>
            <h2 className={styles.headerTitle}>⚙ Control Total</h2>
          </div>
          <button className={styles.closeBtn} onClick={onClose}><X size={20} /></button>
        </div>

        <div className={styles.statsRow}>
          <div className={styles.stat}>
            <p className={styles.statVal}>{users.length - 1}</p>
            <p className={styles.statLabel}>Usuarios</p>
          </div>
          <div className={styles.statDiv} />
          <div className={styles.stat}>
            <p className={styles.statVal} style={{ color: 'var(--success)' }}>{onlineCount}</p>
            <p className={styles.statLabel}>En línea</p>
          </div>
          <div className={styles.statDiv} />
          <div className={styles.stat}>
            <p className={styles.statVal} style={{ color: 'var(--gold)' }}>{users.filter(u => u.role === 'premium').length}</p>
            <p className={styles.statLabel}>Premium</p>
          </div>
        </div>

        <div className={styles.tabBar}>
          {TABS.map(({ id, icon: Icon, label }) => (
            <button key={id} className={`${styles.tabBtn} ${tab === id ? styles.tabActive : ''}`} onClick={() => setTab(id)}>
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className={styles.content}>
          {tab === 'users' && (
            <div className={styles.tabContent}>
              {nonAdminUsers.length === 0 ? (
                <div className="empty-state" style={{ padding: 32 }}>
                  <p className="empty-icon">👥</p>
                  <p className="empty-title">Sin usuarios registrados</p>
                </div>
              ) : (
                nonAdminUsers.map(u => {
                  const online = isOnline(u.lastSeen)
                  return (
                    <div key={u.id} className={styles.userCard}>
                      <div className={styles.userAvatar}>
                        {u.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()}
                        <div className={`${styles.onlineDot} ${online ? styles.online : ''}`} />
                      </div>
                      <div className={styles.userInfo}>
                        <div className={styles.userNameRow}>
                          <p className={styles.userName}>{u.name}</p>
                          {u.role === 'premium' && <span className="badge-premium">⭐</span>}
                        </div>
                        <p className={styles.userEmail}>{u.email}</p>
                        <p className={styles.userTime}>{online ? '🟢 En línea' : `⚫ ${timeAgo(u.lastSeen)}`}</p>
                      </div>
                      <div className={styles.userActions}>
                        <button
                          className={`${styles.roleBtn} ${u.role === 'premium' ? styles.rolePremium : styles.roleBasic}`}
                          onClick={() => updateUserRole(u.id, u.role === 'premium' ? 'basic' : 'premium')}
                          title={u.role === 'premium' ? 'Quitar Premium' : 'Dar Premium'}
                        >
                          {u.role === 'premium' ? <UserX size={13} /> : <Crown size={13} />}
                          {u.role === 'premium' ? 'Básico' : 'Premium'}
                        </button>
                        <button className={styles.kickBtn} onClick={() => { if (confirm(`¿Eliminar a ${u.name}?`)) removeUser(u.id) }} title="Eliminar usuario">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          )}

          {tab === 'plans' && (
            <div className={styles.tabContent}>
              <div className={styles.planSection}>
                <p className={styles.planSectionTitle}>Plan Básico</p>
                <div className="field-group">
                  <label className="field-label">Precio (gratis = 0)</label>
                  <input className="field-input" type="number" min="0" step="0.01" value={basicPrice} onChange={e => setBasicPrice(e.target.value)} />
                </div>
                <div className={styles.benefitsPreview}>
                  {settings.plans.basic.benefits.map((b, i) => (
                    <p key={i} className={styles.benefitItem}>✓ {b}</p>
                  ))}
                </div>
              </div>
              <div className={styles.planSection} style={{ borderColor: 'var(--gold)', background: 'linear-gradient(135deg, var(--warning-light), #fff)' }}>
                <p className={styles.planSectionTitle} style={{ color: 'var(--gold)' }}>⭐ Plan Premium</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div className="field-group">
                    <label className="field-label">Precio</label>
                    <input className="field-input" type="number" min="0" step="0.01" value={premiumPrice} onChange={e => setPremiumPrice(e.target.value)} />
                  </div>
                  <div className="field-group">
                    <label className="field-label">Moneda</label>
                    <select className="field-input" value={premiumCurrency} onChange={e => setPremiumCurrency(e.target.value as Currency)}>
                      {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div className={styles.benefitsPreview}>
                  {settings.plans.premium.benefits.map((b, i) => (
                    <p key={i} className={styles.benefitItem}>✓ {b}</p>
                  ))}
                </div>
              </div>
              <button className="btn-primary" onClick={savePlans}>Guardar cambios de planes</button>
            </div>
          )}

          {tab === 'rates' && (
            <div className={styles.tabContent}>
              <div className={styles.ratesCard}>
                <p className={styles.ratesTitle}>Tasas de cambio actuales</p>
                <div className={styles.rateRow}>
                  <span className={styles.rateLabel}>1 USDT =</span>
                  <div className={styles.rateInputWrap}>
                    <input className={styles.rateInput} type="number" min="0.001" step="0.001" value={ratesBCB} onChange={e => setRatesBCB(e.target.value)} />
                    <span className={styles.rateCurr}>BCB (Bs)</span>
                  </div>
                </div>
                <div className={styles.rateDivider} />
                <div className={styles.rateRow}>
                  <span className={styles.rateLabel}>1 USDT =</span>
                  <div className={styles.rateInputWrap}>
                    <input className={styles.rateInput} type="number" min="0.001" step="0.0001" value={ratesEUR} onChange={e => setRatesEUR(e.target.value)} />
                    <span className={styles.rateCurr}>EUR (€)</span>
                  </div>
                </div>
                <div className={styles.rateDivider} />
                <div className={styles.rateRow}>
                  <span className={styles.rateLabel}>1 BCB =</span>
                  <div className={styles.rateInputWrap}>
                    <input className={styles.rateInput} type="number" min="0.00001" step="0.0001" value={ratesBCBEUR} onChange={e => setRatesBCBEUR(e.target.value)} />
                    <span className={styles.rateCurr}>EUR (€)</span>
                  </div>
                </div>
                <p className={styles.ratesUpdated}>Última actualización: {new Date(settings.exchangeRates.updatedAt).toLocaleString('es-ES')}</p>
              </div>
              <button className="btn-primary" onClick={saveRates}>Actualizar tasas de cambio</button>
            </div>
          )}

          {tab === 'inventory' && (
            <div className={styles.tabContent}>
              <p className={styles.inventoryNote}>Resumen del inventario de todos los usuarios</p>
              {allInventory.length === 0 ? (
                <div className="empty-state" style={{ padding: 32 }}>
                  <p className="empty-icon">📦</p>
                  <p className="empty-title">Sin usuarios registrados</p>
                </div>
              ) : (
                allInventory.map((u, i) => (
                  <div key={i} className={styles.invUserCard}>
                    <p className={styles.invUserName}>{u.userName}</p>
                    <p className={styles.invStats}>{u.itemCount} artículos · Bs {u.totalBCB.toFixed(2)}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
