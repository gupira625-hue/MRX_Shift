# MRX Shift — MVP 0.6.1

## Seed schedule
2 work / 2 off; first work day 2026-12-04; shift 08:00–20:00. Pay remains unset until entered.

## Features
- Three selectable visual themes: Midnight, Obsidian Luxe, and Pearl; theme preference is stored both in the app settings and a dedicated local preference key
- Monthly calendar and configurable repeating cycle, including custom cycle lengths
- Per-date overrides: work, off, or restore cycle
- Shift times, cycle anchor date, pay per shift / hourly rate / monthly salary
- Configurable two-date payroll schedule with custom earning periods
- Upcoming payday forecasts based on scheduled workdays and selected pay model
- Per-device personal settings (cloud accounts and cross-device sync are not implemented)
- Monthly advance deduction and expected remaining pay
- Custom shift types with individual times, colors and optional per-shift rates
- Per-date shift assignment and legacy schedule migration
- Shift-aware hours, income calculations and iCalendar export
- Monthly shift/hour/income estimates
- Export visible month as an iCalendar (.ics) file
- Local browser storage
- Basic Russian command parsing and browser speech recognition where supported
- PWA offline shell with versioned cache

## Deploy
Enable GitHub Pages from branch main, folder /(root). Open the Pages URL in Safari and use Share → Add to Home Screen.

## Limitations
The agent is currently a deterministic local command parser, not an LLM. No accounts, cloud sync, server-side AI, subscriptions, or push notifications are implemented. Never expose an AI provider key in frontend code; connect an authenticated backend.
