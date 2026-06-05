# Finanzas — App de gestión financiera personal

Aplicación mobile-first (estilo Treinta) para gestión de finanzas personales con soporte multi-moneda, panel de administración oculto y control de inventario.

## Tecnologías
- React 18 + TypeScript + Vite
- React Router v6
- Lucide React (iconos)
- Recharts (gráficos)
- localStorage (persistencia por usuario)

## Arquitectura
- **SPA mobile-first** — max-width 430px, bottom nav, diseño azul pastel/blanco
- **Auth por localStorage** — sesiones aisladas por usuario
- **Datos aislados por userId** — `finanzas_tx_{id}`, `finanzas_inv_{id}`
- **Ajustes globales** — `finanzas_settings` (tasas de cambio, planes)

## Monedas soportadas
- **USDT** — Tether (dólar digital)
- **BCB** — Boliviano (Bs)
- **EUR** — Euro (€)

Conversiones configurables desde el panel de administrador.

## Acceso Admin (CLAVE MAESTRA)
- Ir a **Perfil** → toca el ícono ⚙ (pequeño, esquina inferior derecha)
- Contraseña: `finanzas2026`
- Funciones: gestión de usuarios, planes, tasas de cambio, inventario global

## Usuario administrador por defecto
- Email: `admin@finanzas.com`
- Contraseña: `finanzas2026`

## Planes
- **Básico** — gratuito, funciones limitadas
- **Premium** — precio configurable en panel admin, badge dorado ⭐, acceso completo

## Páginas
- `/` — Dashboard (balance, ingresos/gastos del mes, tasas de cambio)
- `/transactions` — Movimientos (filtros, búsqueda, agregar)
- `/inventory` — Inventario (artículos, convertidor de monedas)
- `/profile` — Perfil (plan, configuración, acceso admin oculto)

## Deploy
- Configurado para Netlify (netlify.toml) y Replit static
- `npm run build` → `dist/`

## User preferences
- Diseño mobile-first tipo "Treinta" (azul pastel + blanco pastel)
- Idioma: Español
- Monedas del país: USDT, BCB, EUR
