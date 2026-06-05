import { useState, FormEvent } from 'react'
import { LogOut, ChevronRight, Settings, Star, Shield, Bell, Lock } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useSettings } from '../store'
import AdminPanel from './Admin'
import styles from './Profile.module.css'

export default function Profile() {
  const { user, logout } = useAuth()
  const { settings } = useSettings()
  const [showAdminModal, setShowAdminModal] = useState(false)
  const [adminPass, setAdminPass] = useState('')
  const [adminErr, setAdminErr] = useState('')
  const [showPassInput, setShowPassInput] = useState(false)
  const [adminUnlocked, setAdminUnlocked] = useState(false)
  const [gearTaps, setGearTaps] = useState(0)

  const plan = user!.role === 'admin' ? settings.plans.premium : settings.plans[user!.role === 'premium' ? 'premium' : 'basic']
  const isPremium = user!.role === 'premium' || user!.role === 'admin'

  function handleGearTap() {
    const next = gearTaps + 1
    setGearTaps(next)
    if (next >= 1) {
      setShowPassInput(true)
      setGearTaps(0)
    }
  }

  function handleAdminLogin(e: FormEvent) {
    e.preventDefault()
    if (adminPass === 'finanzas2026') {
      setAdminUnlocked(true)
      setShowPassInput(false)
      setAdminPass('')
      setAdminErr('')
      setShowAdminModal(true)
    } else {
      setAdminErr('Contraseña incorrecta')
      setAdminPass('')
    }
  }

  const initials = user!.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.avatarWrap}>
          <div className={styles.avatar}>{initials}</div>
          {isPremium && <div className={styles.premiumRing} />}
        </div>
        <h1 className={styles.name}>{user!.name}</h1>
        <p className={styles.email}>{user!.email}</p>
        <div className={styles.badges}>
          {user!.role === 'admin' && <span className="badge-admin">⚙ Admin</span>}
          {user!.role === 'premium' && <span className="badge-premium">⭐ Premium</span>}
          {user!.role === 'basic' && <span className="badge-basic">Plan Básico</span>}
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.planCard}>
          <div className={styles.planLeft}>
            {isPremium ? <Star size={20} fill="currentColor" color="var(--gold)" /> : <Shield size={20} color="var(--primary)" />}
            <div>
              <p className={styles.planName}>{isPremium ? '⭐ Plan Premium' : 'Plan Básico'}</p>
              <p className={styles.planPrice}>
                {isPremium ? `${settings.plans.premium.price} ${settings.plans.premium.currency}/mes` : 'Gratis'}
              </p>
            </div>
          </div>
          {!isPremium && (
            <div className={styles.upgradeBtn}>
              <span>Mejorar</span>
              <ChevronRight size={14} />
            </div>
          )}
        </div>

        <div className={styles.benefitsList}>
          {plan.benefits.map((b, i) => (
            <div key={i} className={styles.benefitRow}>
              <span className={styles.benefitCheck}>✓</span>
              <span className={styles.benefitText}>{b}</span>
            </div>
          ))}
        </div>

        <p className={styles.sectionLabel}>Configuración</p>
        <div className={styles.settingsList}>
          <div className={styles.settingRow}>
            <div className={styles.settingLeft}>
              <Bell size={17} color="var(--primary)" />
              <span>Notificaciones</span>
            </div>
            <ChevronRight size={16} color="var(--text-dim)" />
          </div>
          <div className={styles.settingDivider} />
          <div className={styles.settingRow}>
            <div className={styles.settingLeft}>
              <Lock size={17} color="var(--primary)" />
              <span>Privacidad y seguridad</span>
            </div>
            <ChevronRight size={16} color="var(--text-dim)" />
          </div>
        </div>

        <button className={styles.logoutBtn} onClick={logout}>
          <LogOut size={17} />
          <span>Cerrar sesión</span>
        </button>

        <p className={styles.version}>Finanzas v1.0 · USDT · BCB · EUR</p>
      </div>

      <button className={styles.gearBtn} onClick={handleGearTap} title="Admin">
        <Settings size={16} />
      </button>

      {showPassInput && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && (setShowPassInput(false), setAdminErr(''))}>
          <div className="modal-sheet">
            <div className="sheet-handle" />
            <h2 className="sheet-title">🔐 Acceso restringido</h2>
            <form onSubmit={handleAdminLogin}>
              <div className="field-group">
                <label className="field-label">Contraseña maestra</label>
                <input
                  className="field-input"
                  type="password"
                  placeholder="••••••••••••"
                  value={adminPass}
                  onChange={e => setAdminPass(e.target.value)}
                  autoFocus
                />
              </div>
              {adminErr && (
                <div style={{ background: 'var(--danger-light)', color: 'var(--danger)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 500, marginBottom: 12 }}>
                  {adminErr}
                </div>
              )}
              <button type="submit" className="btn-primary">Acceder</button>
              <button type="button" onClick={() => setShowPassInput(false)} style={{ width: '100%', padding: '14px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 14, marginTop: 8 }}>
                Cancelar
              </button>
            </form>
          </div>
        </div>
      )}

      {showAdminModal && (
        <AdminPanel onClose={() => setShowAdminModal(false)} />
      )}
    </div>
  )
}
