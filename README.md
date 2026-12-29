# Monopulse - SaaS Revenue & Operations Dashboard

Reactive analytics dashboard built with Vue 3, Vite, TypeScript, Tailwind CSS v4, and Lucide Vue Next. Uses a pure crisp monochrome Light theme and a soothing grayscale Dark theme (no `#ffffff` in dark mode).

## Features

- Unified reactive filter state (`7d`, `30d`, `90d`, status pills, acquisition channel select, live search)
- Live KPI cards recalculating net revenue, transactions, paid rate, and AOV from the active slice
- Interactive SVG Area/Bar chart with hover crosshair, floating tooltip, and smooth transitions
- Sortable transaction table with slide-in detail drawer and live status mutation (`Mark Paid` / `Refund`)
- Keyboard-first command palette (`Ctrl+K` / `Cmd+K`)
- Channel and plan breakdown bars that cross-filter the dashboard
- Client-side CSV export matching active filters
- Light and Dark theme toggle persisted in `localStorage`

## Scripts

```bash
./runtest.sh    # Typecheck, Vitest unit tests, and production build inside Docker
./deploy.sh     # Build and start containerized preview on port 4183
./redeploy.sh   # Clean rebuild and restart
```
