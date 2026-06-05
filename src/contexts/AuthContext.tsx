import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { User, UserRole } from '../types'

const USERS_KEY = 'finanzas_users'
const SESSION_KEY = 'finanzas_session'

const ADMIN_USER: User = {
  id: 'admin',
  name: 'Administrador',
  email: 'admin@finanzas.com',
  password: 'finanzas2026',
  role: 'admin',
  createdAt: '2026-01-01',
  lastSeen: new Date().toISOString(),
}

function loadUsers(): User[] {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    const users: User[] = raw ? JSON.parse(raw) : []
    if (!users.find(u => u.id === 'admin')) {
      users.unshift(ADMIN_USER)
      localStorage.setItem(USERS_KEY, JSON.stringify(users))
    }
    return users
  } catch {
    return [ADMIN_USER]
  }
}

function saveUsers(users: User[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

interface AuthContextType {
  user: User | null
  users: User[]
  login: (email: string, password: string) => Promise<string | null>
  register: (name: string, email: string, password: string) => Promise<string | null>
  logout: () => void
  updateUserRole: (userId: string, role: UserRole) => void
  removeUser: (userId: string) => void
  refreshUsers: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>(loadUsers)
  const [user, setUser] = useState<User | null>(() => {
    const sid = localStorage.getItem(SESSION_KEY)
    if (!sid) return null
    return loadUsers().find(u => u.id === sid) ?? null
  })

  useEffect(() => { saveUsers(users) }, [users])

  useEffect(() => {
    if (!user) return
    const tick = () => {
      const now = new Date().toISOString()
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, lastSeen: now } : u))
    }
    tick()
    const iv = setInterval(tick, 25000)
    return () => clearInterval(iv)
  }, [user?.id])

  const login = useCallback(async (email: string, password: string): Promise<string | null> => {
    const all = loadUsers()
    const found = all.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password)
    if (!found) return 'Email o contraseña incorrectos'
    const updated = { ...found, lastSeen: new Date().toISOString() }
    setUsers(prev => prev.map(u => u.id === found.id ? updated : u))
    setUser(updated)
    localStorage.setItem(SESSION_KEY, updated.id)
    return null
  }, [])

  const register = useCallback(async (name: string, email: string, password: string): Promise<string | null> => {
    const all = loadUsers()
    if (all.find(u => u.email.toLowerCase() === email.toLowerCase()))
      return 'Ya existe una cuenta con ese email'
    if (password.length < 6) return 'La contraseña debe tener al menos 6 caracteres'
    const nu: User = {
      id: Date.now().toString(),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'basic',
      createdAt: new Date().toISOString().slice(0, 10),
      lastSeen: new Date().toISOString(),
    }
    setUsers(prev => [...prev, nu])
    setUser(nu)
    localStorage.setItem(SESSION_KEY, nu.id)
    return null
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem(SESSION_KEY)
  }, [])

  const updateUserRole = useCallback((userId: string, role: UserRole) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, role } : u))
    setUser(prev => prev?.id === userId ? { ...prev, role } : prev)
  }, [])

  const removeUser = useCallback((userId: string) => {
    if (userId === 'admin') return
    setUsers(prev => prev.filter(u => u.id !== userId))
    localStorage.removeItem(`finanzas_tx_${userId}`)
    localStorage.removeItem(`finanzas_inv_${userId}`)
  }, [])

  const refreshUsers = useCallback(() => setUsers(loadUsers()), [])

  return (
    <AuthContext.Provider value={{ user, users, login, register, logout, updateUserRole, removeUser, refreshUsers }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
