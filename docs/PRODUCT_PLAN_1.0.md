# MRX Shift 1.0 — Product plan

## Product direction
MRX Shift is a shift-work life planner, not just a calendar. The product helps people understand their working time, income, rest days and commitments.

## Account model
- Guest mode remains available without registration.
- Account creation is optional and is introduced when the user wants cloud backup, multi-device sync or a paid subscription.
- Guest data is migrated into the new account only after explicit confirmation.
- Migration must be idempotent, backed up and verifiable. Never silently overwrite a non-empty cloud profile or local profile.
- Signing out must not erase local data. The user can keep using the app in guest mode.
- Deleting an account requires explicit confirmation and a clear explanation of what cloud data is deleted. Local data remains unless the user separately requests its deletion.

## Plans
### Free
- One work schedule / one workplace.
- Calendar, standard and custom shift types, manual day editing.
- Basic hours and shift-income calculations.
- iCalendar export.
- Local-only storage and existing local backup mechanism.
- Basic command parsing and core reminders.

### MRX PRO
- Multiple workplaces and schedules.
- Advanced earnings, overtime/night/weekend rules and income history.
- Advanced statistics, goals and financial planning.
- Cloud backup and sync across devices.
- AI assistant with explicit confirmation before applying schedule or finance changes.
- Priority support and advanced notifications when operationally available.

### MRX Teams (later product)
- Organization, manager and employee roles.
- Published rosters, shift swaps and approvals.
- Team reports.
- Employer access is strictly separated from personal finance data. Employers never receive personal financial records.

## Proposed launch pricing (test hypotheses, not a promise)
- Monthly: 249 RUB
- 3 months: 599 RUB
- 6 months: 999 RUB
- 12 months: 1,790 RUB

Prices are experiments. Validate willingness to pay, conversion, refunds, payment fees and retention before locking them. Do not launch the 999 RUB monthly price for a calendar-only feature set. A future PRO+ tier may be tested only after substantial AI and analytics value exists.

## Subscription rules
- Entitlements are verified server-side. The client must never grant PRO based only on local storage.
- Store provider payment IDs, status, plan, start/end timestamps and renewal/cancellation events.
- Support active, trial (if introduced), past_due, canceled, expired and refunded states.
- A canceled recurring subscription remains active through its paid-through date.
- Payment provider webhooks are signature-verified and idempotent.
- Subscription restore is available after sign-in.
- No payment credentials or secret API keys are stored in the PWA.

## UX principles
- Do not block first use with registration.
- Show account creation contextually when a user requests sync, backup or PRO.
- Explain exactly which feature requires an account and why.
- Show plan, renewal date and cancellation status clearly.
- Do not use deceptive countdowns, preselected add-ons or hidden recurring billing.
- Preserve the existing dark themes and mobile-first layout.

## Release sequence
1. Stabilize the calendar engine and local data model.
2. Build account and cloud foundation behind a feature flag.
3. Add guest-to-account migration and multi-device conflict handling.
4. Add subscription catalog and server-side entitlements in test mode.
5. Integrate a suitable payment provider after legal, tax and platform requirements are checked.
6. Launch PRO to a small beta group.
7. Build Teams only after Personal/PRO retention is validated.

## Success measures
- Guest-to-account conversion.
- Successful migration rate and sync conflict rate.
- Paid conversion by plan duration.
- Renewal and churn.
- Support tickets per active subscriber.
- Calendar correctness and data-loss incidents (target: zero).
