# MRX Shift 1.0 — Implementation roadmap

## Phase 0 — Protect the current product
- Keep guest mode and local-first behavior working.
- Add regression tests for schedule cycles, shift overrides, overnight shifts, daylight-saving boundaries and earnings.
- Add schema versioning for local data.
- Verify backup and restore behavior before any account migration work.
- Do not change existing user schedule or finance data during releases.

## Phase 1 — Account UX and data contract
- Add Profile screen in disabled/preview state.
- Define local profile settings and stable IDs for workplaces, shift types and assignments.
- Add exportable versioned data snapshot and validation.
- Add migration preview and explicit confirmation.
- No production login or payment UI until backend is ready.

## Phase 2 — Backend and identity
- Provision staging backend and PostgreSQL.
- Select managed identity provider.
- Implement account, profile and device endpoints.
- Implement account deletion and export.
- Security tests for cross-user access.

## Phase 3 — Cloud sync
- Implement initial one-way guest migration.
- Implement snapshot revision and conflict response.
- Add offline outbox, retry and sync status.
- Test multi-device scenarios and data recovery.

## Phase 4 — PRO subscription
- Confirm legal entity, payment geography, recurring billing and app distribution rules.
- Select payment provider.
- Implement test checkout, signed webhooks, idempotency, entitlements, cancellation and restore.
- Add plan screen with proposed 249 / 599 / 999 / 1,790 RUB pricing as experiments.
- Beta test before public billing.

## Phase 5 — PRO capabilities
- Multiple workplaces.
- Earnings analytics and shift premiums.
- Goals and financial planning.
- AI agent with confirmation and consent controls.

## Phase 6 — Teams
- Organizations, roles, roster publishing, shift swaps and approvals.
- Strict separation of personal and employer data.

## Definition of done for 1.0
- Guest mode works without network or account.
- Guest data migrates without loss and remains locally backed up.
- Multi-device sync handles stale writes without silent overwrite.
- Entitlements are server-authoritative.
- Subscription lifecycle and restore are tested.
- User can export and delete account data.
- No employer role can access personal finance data.
- Mobile Safari/PWA regression tests pass.
