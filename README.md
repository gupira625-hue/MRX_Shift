# MRX Shift — MVP 0.10.0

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


## 0.7.0
- Subtle motion and reduced-motion accessibility support
- Saved schedule templates (cycle, shift times, anchor and pay settings)
- Six-month income chart and monthly hours/income summary
- Countdown to next scheduled shift and next payday
- Vacation and sick-leave date statuses
- Shift transfer between dates with a mobile-friendly date control; calendar cells also support desktop drag-and-drop
- PWA countdown/statistics surface; a true iOS Home Screen widget requires a native WidgetKit companion and is not included in this web release


## 0.8.0 — Mindset & Finance
- MRX MINDSET daily curated motivational library, locally rotated; no AI connected
- MRX FINANCE manual income/expense tracking, debt balances and percentage budget allocation
- Finance data stored separately in local device storage; no bank connections or cloud sync
- No automatic bank connections, credit APR calculations, payment prioritization, AI financial advice, or subscription enforcement


## 0.8.1 — Debt payment modes
- Each debt can be tracked as a fixed monthly payment or as a payment with an annual interest rate
- Interest-rate field is shown only for the percentage mode; legacy debt entries remain readable
- This is manual tracking only: the app does not calculate amortization, accrued interest, or a bank repayment schedule


## 0.8.2 — Variable side-job income
- Dedicated side-job income entry: source, actual amount received, date, and optional note
- Side-job payouts are stored as individual income transactions and included in income and budget totals
- Earnings are summarized by source and payout count; no fixed wage or estimated payout is assumed


## 0.9.0 — Safe updates and personal data protection
- Personal schedule, preferences and finance remain in origin-scoped localStorage and are not cleared by service-worker cache updates
- A rolling set of up to three local snapshots backs up MRX-prefixed localStorage data on app startup
- Service worker updates wait for user confirmation; the in-app notice offers Update, Later, and an expandable iPhone Safari guide
- Update activation replaces app cache only; it does not intentionally clear localStorage
- Data remains device/browser-specific; no account or cloud sync exists. Do not delete the Home Screen app or clear Safari website data to troubleshoot updates


## 0.10.0 — Voice, local time and shift completion
- Compact mobile shift-transfer control; date field and action button no longer overlap
- Short fixed-height command input
- Speech recognition lifecycle, listening state and 12-second timeout; unsupported browsers fall back to iPhone keyboard dictation
- Command parser accepts spoken time phrases and 5,666-ruble shift pay
- Schedule status uses device local time and distinguishes active from completed shifts
- Fresh-install defaults: 2/2, 08:00–22:00, 5,666 ₽ per shift


## 1.0 Foundation — profile and portability
- Local profile preview with display name and device timezone; no account registration is claimed.
- Versioned JSON backup export for MRX-prefixed local data, including schedule, finance and profile.
- Validated backup import with size/schema checks, explicit confirmation and a pre-import local safety snapshot.
- In-app profile center explains local-only status and links to the user guide.
- Legal and privacy documents remain drafts until operator details and legal review are complete; no consent or payment flow is enabled.
