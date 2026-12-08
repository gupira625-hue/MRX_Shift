# MRX Shift — Account and Cloud Architecture

## Status
Foundation specification for MRX Shift 1.0. No production authentication, payment or cloud sync is enabled by this document.

## Proposed stack
- PWA frontend: existing vanilla JavaScript application, progressively enhanced.
- Backend: REST API with versioned routes.
- Database: PostgreSQL.
- Authentication: managed identity provider or audited passwordless email flow. Select the provider before implementation; do not build custom password storage casually.
- Billing: provider adapter with signed webhooks; provider selection is a separate decision based on legal entity, geography, recurring payments, refunds and App Store/Google Play constraints.
- Hosting: HTTPS, managed secrets, automated backups and monitoring.

## Logical components
1. Identity: users, sessions, verified email and account deletion.
2. Profile: display name, avatar reference, locale, IANA timezone.
3. Schedule: workplaces, schedule templates, shift types, date assignments and pay rules.
4. Sync: versioned snapshots or change sets, optimistic concurrency and conflict resolution.
5. Entitlements: plans, subscriptions, provider events and feature checks.
6. Finance: private user-owned records, isolated from organization/team APIs.
7. Audit/security: security events and administrative actions, never logging sensitive finance payloads.

## Data ownership
- User-owned data is scoped by user_id.
- Team-owned data is scoped by organization_id and explicit membership/role.
- Personal finance data is user-owned and inaccessible to employer roles, team endpoints and team exports.
- All API reads and writes enforce ownership on the server. Hiding a UI element is not authorization.

## Initial PostgreSQL model
- users(id UUID PK, email_normalized UNIQUE, email_verified_at, created_at, deleted_at)
- profiles(user_id UUID PK/FK, display_name, avatar_key, locale, timezone, created_at, updated_at)
- devices(id UUID PK, user_id FK, device_label, last_seen_at, revoked_at)
- workplaces(id UUID PK, user_id FK, name, color, timezone, created_at, updated_at)
- shift_types(id UUID PK, workplace_id FK, name, start_time, end_time, pay_mode, pay_rate, color, is_default)
- schedule_rules(id UUID PK, workplace_id FK, rule_type, rule_payload JSONB, effective_from, effective_to)
- shift_assignments(id UUID PK, workplace_id FK, local_date DATE, shift_type_id FK nullable, status, override_payload JSONB, version BIGINT)
- finance_transactions(id UUID PK, user_id FK, type, amount_minor BIGINT, currency CHAR(3), category, source, occurred_on DATE, note, created_at, updated_at)
- debts(id UUID PK, user_id FK, name, balance_minor BIGINT, currency CHAR(3), payment_minor BIGINT, rate_basis_points INTEGER nullable, updated_at)
- plans(id, code UNIQUE, title, active)
- subscriptions(id UUID PK, user_id FK, plan_id FK, provider, provider_subscription_id, status, current_period_start, current_period_end, cancel_at_period_end, created_at, updated_at)
- payment_events(id UUID PK, provider, provider_event_id UNIQUE, signature_verified_at, received_at, processed_at, payload_hash)
- entitlements(user_id FK, feature_code, valid_until, source_subscription_id FK, PK(user_id, feature_code))

Amounts use integer minor currency units, never floating point. Timestamps are UTC; shift assignments are based on local calendar dates and the workplace/device IANA timezone. Preserve original timezone context when calculating shifts crossing midnight or daylight-saving changes.

## API outline
- POST /v1/auth/start — begin passwordless sign-in.
- POST /v1/auth/verify — verify one-time code/link.
- GET /v1/me — profile and current entitlements.
- PATCH /v1/me — update safe profile fields.
- GET /v1/sync/snapshot — fetch account-owned data and version.
- PUT /v1/sync/snapshot — submit data with base version; reject stale writes with 409 and return conflict metadata.
- GET /v1/billing/plans — public plan catalog.
- POST /v1/billing/checkout — create provider checkout session on server.
- POST /v1/billing/restore — refresh subscription status from provider.
- POST /v1/webhooks/{provider} — verify signature, persist event idempotently and update entitlements.

## Guest migration protocol
1. Create a local backup of all MRX-prefixed data.
2. User signs in and explicitly selects “Transfer this device's data to my account”.
3. Client uploads a versioned, validated snapshot.
4. Server checks payload size, schema version, ownership and invariants.
5. Server creates the account snapshot atomically.
6. Client fetches the canonical snapshot and verifies checksums/version.
7. Only then mark this device as linked. Never delete the original local data.
8. If an account already has data, offer a conflict preview and explicit choice; do not overwrite automatically.

## Sync and conflict policy
- Each snapshot has schema_version and monotonically increasing revision.
- Every write includes base_revision.
- Server accepts the write only if base_revision matches current revision, otherwise returns 409.
- Calendar changes should eventually be merged by assignment ID/date and updated_at, but finance records must not be silently merged in a way that duplicates or loses transactions.
- Offline changes stay in a local outbox until acknowledged.
- UI clearly indicates local-only, syncing, synced and conflict states.

## Security requirements
- HTTPS everywhere; secrets only in backend secret storage.
- Short-lived access tokens and revocable refresh sessions.
- Rate-limit sign-in, verification, sync and billing endpoints.
- Validate all payloads and enforce ownership/role checks server-side.
- Encrypt backups and database storage at rest; consider application-level encryption for highly sensitive finance fields.
- Minimize telemetry; never send raw financial notes to analytics or AI by default.
- AI requests use backend mediation, data minimization and explicit consent. AI output is untrusted and must be previewed before writes.
- Account export and deletion workflows are required before public launch.
- Log security metadata, not passwords, codes, access tokens or financial payloads.

## Operational requirements before production
- Database migrations and rollback plan.
- Automated encrypted backups and tested restore drills.
- Monitoring for API errors, webhook failures and sync conflicts.
- Staging environment with test payment credentials.
- Privacy policy, terms, retention schedule and support process.
- Security review and basic penetration testing.
