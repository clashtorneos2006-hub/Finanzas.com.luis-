import { NavLink } from 'react-router-dom'
import { Home, ArrowLeftRight, Package, User } from 'lucide-react'
import styles from './BottomNav.module.css'

const TABS = [
  { to: '/', icon: Home, label: 'Inicio' },
  { to: '/transactions', icon: ArrowLeftRight, label: 'Movimientos' },
  { to: '/inventory', icon: Package, label: 'Inventario' },
  { to: '/profile', icon: User, label: 'Perfil' },
]

export default function BottomNav() {
  return (
    <nav className={styles.nav}>
      {TABS.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) => `${styles.tab} ${isActive ? styles.active : ''}`}
        >
          {({ isActive }) => (
            <>
              <div className={`${styles.iconWrap} ${isActive ? styles.iconActive : ''}`}>
                <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
              </div>
              <span className={styles.label}>{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
