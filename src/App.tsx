import { Routes, Route, NavLink } from 'react-router-dom'
import { LayoutDashboard, ArrowLeftRight, PieChart, Wallet } from 'lucide-react'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Analytics from './pages/Analytics'
import Budgets from './pages/Budgets'
import styles from './App.module.css'

export default function App() {
  return (
    <div className={styles.layout}>
      <nav className={styles.sidebar}>
        <div className={styles.logo}>
          <Wallet size={22} className={styles.logoIcon} />
          <span>Finanzas</span>
        </div>
        <ul className={styles.nav}>
          <li>
            <NavLink to="/" end className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}>
              <LayoutDashboard size={18} />
              <span>Inicio</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/transacciones" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}>
              <ArrowLeftRight size={18} />
              <span>Transacciones</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/analisis" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}>
              <PieChart size={18} />
              <span>Análisis</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/presupuestos" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}>
              <Wallet size={18} />
              <span>Presupuestos</span>
            </NavLink>
          </li>
        </ul>
      </nav>
      <main className={styles.main}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/transacciones" element={<Transactions />} />
          <Route path="/analisis" element={<Analytics />} />
          <Route path="/presupuestos" element={<Budgets />} />
        </Routes>
      </main>
    </div>
  )
}
