---
name: Finanzas App Architecture
description: Key decisions and patterns for the Finanzas SaaS-style personal finance app
---

# Architecture

## Auth & Data Isolation
- All auth and data stored in localStorage — no backend/DB
- Users array: `finanzas_users`, session: `finanzas_session`
- Per-user transactions: `finanzas_tx_{userId}`, inventory: `finanzas_inv_{userId}`
- Global settings: `finanzas_settings` (exchange rates, plans)
- Admin user seeded on first load: `admin@finanzas.com` / `finanzas2026`

## Admin Panel Access
- Hidden gear icon (⚙) in bottom-right corner of Profile page, opacity 0.4
- Tap it → password modal → enter "finanzas2026" → AdminPanel component opens
- AdminPanel is a full-screen modal with tabs: Users | Plans | Rates | Inventory

## Design System
- Mobile-first, max-width: 430px centered
- Light blue + white pastel theme (Treinta-like)
- Primary: #4178F5 gradient
- Bottom navigation (4 tabs: Home, Transactions, Inventory, Profile)
- No sidebar — all navigation at bottom
- FAB (+) button for adding transactions/inventory items

## Currencies
- USDT (Tether), BCB (Boliviano/Bs), EUR (€)
- Exchange rates editable by admin in settings panel
- Default: 1 USDT = 6.90 BCB, 1 USDT = 0.925 EUR

## Plans
- basic: free, 50 tx/month, 10 inventory items
- premium: configurable price/currency in admin panel, gold badge ⭐

**Why localStorage:** Free tier — no Firebase/Supabase available. For real multi-user isolation, would need a real DB.
**How to apply:** Any new feature that stores per-user data must use `finanzas_{feature}_{userId}` key pattern.
