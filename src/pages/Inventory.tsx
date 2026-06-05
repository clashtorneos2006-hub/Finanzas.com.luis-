import { useState, useMemo, FormEvent } from 'react'
import { Plus, Trash2, Pencil, X, Package, RefreshCw } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useInventory, useSettings, convertCurrency } from '../store'
import { formatAmount, INVENTORY_CATEGORIES, CURRENCIES, CURRENCY_LABELS, CURRENCY_SYMBOLS } from '../utils'
import { Currency, InventoryItem } from '../types'
import styles from './Inventory.module.css'

type FormState = {
  name: string; description: string; quantity: string
  price: string; currency: Currency; category: string
}
const BLANK: FormState = { name: '', description: '', quantity: '1', price: '', currency: 'BCB', category: INVENTORY_CATEGORIES[0] }

export default function Inventory() {
  const { user } = useAuth()
  const { items, addItem, updateItem, deleteItem } = useInventory(user!.id)
  const { settings } = useSettings()
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(BLANK)
  const [displayCurrency, setDisplayCurrency] = useState<Currency>('BCB')
  const [converterAmt, setConverterAmt] = useState('')
  const [converterFrom, setConverterFrom] = useState<Currency>('USDT')

  const totalValue = useMemo(() => items.reduce((sum, item) => {
    const converted = convertCurrency(item.price * item.quantity, item.currency, displayCurrency, settings.exchangeRates)
    return sum + converted
  }, 0), [items, displayCurrency, settings.exchangeRates])

  const convAmt = parseFloat(converterAmt) || 0

  function handleEdit(item: InventoryItem) {
    setEditId(item.id)
    setForm({ name: item.name, description: item.description, quantity: String(item.quantity), price: String(item.price), currency: item.currency, category: item.category })
    setShowForm(true)
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const qty = parseFloat(form.quantity)
    const price = parseFloat(form.price)
    if (!form.name.trim() || !qty || !price) return
    const data = { name: form.name.trim(), description: form.description.trim(), quantity: qty, price, currency: form.currency, category: form.category }
    if (editId) { updateItem(editId, data); setEditId(null) }
    else addItem(data)
    setForm(BLANK)
    setShowForm(false)
  }

  function handleClose() { setShowForm(false); setEditId(null); setForm(BLANK) }

  const grouped = useMemo(() => {
    const map = new Map<string, InventoryItem[]>()
    for (const item of items) {
      if (!map.has(item.category)) map.set(item.category, [])
      map.get(item.category)!.push(item)
    }
    return Array.from(map.entries())
  }, [items])

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Inventario</h1>
        <div className={styles.totalCard}>
          <div>
            <p className={styles.totalLabel}>Valor total del inventario</p>
            <p className={styles.totalValue}>
              {CURRENCY_SYMBOLS[displayCurrency]} {totalValue.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className={styles.totalSub}>{items.length} artículo{items.length !== 1 ? 's' : ''}</p>
          </div>
          <div className={styles.currencyBtns}>
            {CURRENCIES.map(c => (
              <button key={c} className={`${styles.currBtn} ${displayCurrency === c ? styles.currActive : ''}`} onClick={() => setDisplayCurrency(c)}>{c}</button>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.converterCard}>
          <div className={styles.converterHeader}>
            <RefreshCw size={14} />
            <span>Convertidor de monedas</span>
          </div>
          <div className={styles.converterRow}>
            <input
              className={styles.converterInput}
              type="number"
              inputMode="decimal"
              placeholder="0.00"
              value={converterAmt}
              onChange={e => setConverterAmt(e.target.value)}
            />
            <select
              className={styles.converterSelect}
              value={converterFrom}
              onChange={e => setConverterFrom(e.target.value as Currency)}
            >
              {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          {convAmt > 0 && (
            <div className={styles.converterResults}>
              {CURRENCIES.filter(c => c !== converterFrom).map(c => {
                const val = convertCurrency(convAmt, converterFrom, c, settings.exchangeRates)
                return (
                  <div key={c} className={styles.convResult}>
                    <span className={styles.convLabel}>{c}</span>
                    <span className={styles.convVal}>{CURRENCY_SYMBOLS[c]} {val.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {items.length === 0 ? (
          <div className="empty-state">
            <p className="empty-icon">📦</p>
            <p className="empty-title">Inventario vacío</p>
            <p className="empty-sub">Agrega artículos para controlar tu stock y su valor</p>
          </div>
        ) : (
          grouped.map(([category, catItems]) => (
            <div key={category} className={styles.group}>
              <p className={styles.catLabel}>{category} <span>({catItems.length})</span></p>
              <div className={styles.itemList}>
                {catItems.map(item => {
                  const convertedTotal = convertCurrency(item.price * item.quantity, item.currency, displayCurrency, settings.exchangeRates)
                  return (
                    <div key={item.id} className={styles.itemRow}>
                      <div className={styles.itemIcon}><Package size={16} /></div>
                      <div className={styles.itemInfo}>
                        <p className={styles.itemName}>{item.name}</p>
                        <p className={styles.itemMeta}>
                          {item.quantity} uds × {formatAmount(item.price, item.currency)}
                        </p>
                      </div>
                      <div className={styles.itemRight}>
                        <p className={styles.itemTotal}>
                          {CURRENCY_SYMBOLS[displayCurrency]} {convertedTotal.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                        <div className={styles.itemActions}>
                          <button className={styles.editBtn} onClick={() => handleEdit(item)}><Pencil size={13} /></button>
                          <button className={styles.deleteBtn} onClick={() => deleteItem(item.id)}><Trash2 size={13} /></button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))
        )}
      </div>

      <button className="fab" onClick={() => setShowForm(true)}>
        <Plus size={26} strokeWidth={2.5} />
      </button>

      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && handleClose()}>
          <div className="modal-sheet">
            <div className="sheet-handle" />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h2 className="sheet-title" style={{ margin: 0 }}>{editId ? 'Editar artículo' : 'Nuevo artículo'}</h2>
              <button onClick={handleClose} style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}><X size={16} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="field-group">
                <label className="field-label">Nombre del artículo</label>
                <input className="field-input" type="text" placeholder="Ej: Laptop Dell" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required autoFocus />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="field-group">
                  <label className="field-label">Cantidad</label>
                  <input className="field-input" type="number" inputMode="decimal" min="0.01" step="0.01" placeholder="1" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} required />
                </div>
                <div className="field-group">
                  <label className="field-label">Precio unitario</label>
                  <input className="field-input" type="number" inputMode="decimal" min="0.01" step="0.01" placeholder="0.00" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="field-group">
                  <label className="field-label">Moneda</label>
                  <select className="field-input" value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value as Currency }))}>
                    {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="field-group">
                  <label className="field-label">Categoría</label>
                  <select className="field-input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {INVENTORY_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="field-group">
                <label className="field-label">Descripción (opcional)</label>
                <input className="field-input" type="text" placeholder="Detalles del artículo..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <button type="submit" className="btn-primary" style={{ marginTop: 8 }}>
                {editId ? 'Guardar cambios' : 'Agregar artículo'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
