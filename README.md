# MRX Shift — MVP 0.1.0

Mobile-first PWA for shift scheduling. Seed schedule: 2/2, first work days 4–5 Dec 2026, 08:00–20:00. Pay is intentionally unset.

## Run locally
Serve this folder over HTTPS or localhost (service workers require a secure context). For example: `python -m http.server 8000`, then open `http://localhost:8000`.

## Add to iPhone
Deploy the folder to an HTTPS host. Open the URL in Safari → Share → Add to Home Screen.

## Current scope
- Monthly calendar and 2/2 cycle calculation
- Editable cycle, shift times and pay-per-shift
- Estimated monthly hours and gross income
- Local browser storage
- Basic Russian command parser with explicit apply confirmation
- Speech input when supported by the browser
- PWA manifest and offline shell

## Not yet implemented
- A real LLM-backed AI agent; current command parser is deterministic and local
- User accounts, cloud sync, payments/subscriptions, push notifications
- Secure backend/API proxy and production-grade data protection

Never put model API keys in client-side code. AI calls must go through an authenticated backend.
