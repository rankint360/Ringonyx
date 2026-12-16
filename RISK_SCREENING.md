# External screening gateway and cache

This implements the Ringonyx `risk-json-v1` gateway contract. It is not a claim of a direct adapter to a specific commercial risk database. All provider configuration and live checks are deferred.

## Deferred configuration

Save an enabled native `screening` delivery connection with an exact HTTPS endpoint and encrypted JSON credentials `{ "service": "risk-json-v1", "apiKey": "..." }`. Its hostname must independently appear in the server delivery allowlist and global delivery must be enabled before dispatch or reconciliation. No configuration is added by this release. Changing endpoint/key invalidates the old cache for routing and stops pending checks made with the old fingerprint. Credentials never appear in screening read APIs.

## Gateway contract

POST to the configured endpoint uses Bearer authentication and the existing durable delivery job ID as `Idempotency-Key`. Body:

```json
{"reference":"RINGONYX_CHECK_ID","phone":"+12145550123"}
```

The gateway must persist an immutable result for that reference, honor idempotency across retries, and support GET at the same endpoint with `?reference=RINGONYX_CHECK_ID` for uncertain-response recovery. It must not run or bill a second lookup for a retried reference. Response:

```json
{
  "reference":"RINGONYX_CHECK_ID",
  "phone":"+12145550123",
  "reportId":"UNIQUE_PROVIDER_REPORT_ID",
  "matched":true,
  "riskLevel":4,
  "reason":"Provider-supplied explanation",
  "checkedAt":"2026-12-15T20:00:00.000Z",
  "expiresAt":"2027-01-14T20:00:00.000Z"
}
```

Risk levels are integers 0–6. Zero must mean no provider match (`matched:false`); positive levels require `matched:true`. The gateway must map its documented source categories to Ringonyx's saved threshold scheme. Ringonyx does not infer identity, risk or legal status. `reason` is nonempty and at most 500 characters. Report IDs are unique within a workspace and at most 200 characters. Dates must be canonical UTC ISO strings including milliseconds. Checked time cannot precede the request by more than one minute or exceed current time by over one minute; expiry must follow it by at most 365 days. Exact reference, phone and immutable response fingerprints are verified before cache writes.

## Application behavior

`/tcpa` supports explicit batches of 1–100 distinct US/Canada E.164 numbers, a stable client reference and affirmative consent that the configured provider may charge. Fresh cached results and existing pending checks are reused without another submission. Consent actor/time and batch receipt are retained. New requests are capped at 100/minute/workspace. Gateway fees are billed by the configured provider; this release does not invent a retail rate or debit the Ringonyx wallet.

Only validated responses populate cache. Effective freshness is the earlier of provider expiry and the workspace's saved cache duration. The saved threshold is applied on every read, so raising/lowering it need not incur another check. Active local risk or blocked-caller lists always take precedence. Missing/stale/unconfigured/credential-mismatched evidence remains unknown; it is never called a clean external result.

Owners may explicitly require fresh external evidence when workspace/site screening is enabled. A missing cache entry or missing/invalid caller then blocks routing. Without that policy, local lists still apply and missing external evidence stays unknown. Route previews, simulations and signed basic Twilio/Telnyx call handling use the same checks. Routing never performs a network lookup or automatically buys screening. Site overrides and screening off remain effective.

Unknown delivery results retain their pending request identity; GET reconciliation uses the original reference and does not submit a new lookup. Generic delivery retries retain their durable key. Reconciliation cannot change a previously accepted report. Late older results cannot overwrite newer cached evidence. Worker maintenance deletes provider-expired cache bytes; permanent check/batch receipts preserve replay protection. Screening history retains its independent opt-in retention policy.

The integration contract, routing policy, privacy behavior and live carrier behavior require deployment configuration and live verification later. No external screening, provider payment or CallVane spending occurred during development.

## Platform-wide feed versions

Platform administrators can stage manual JSON feed versions in `/admin`. Import requires a source label, stable version reference and 1–50,000 distinct US/Canada E.164 rows. Each row contains `phone`, `level` (1–6), `reason`, `checkedAt` and `expiresAt` using the same canonical UTC date format as the gateway. These are positive matching records, not a list of safe people. No source records are generated or included in the repository.

Staging stores a normalized, ordered SHA-256 digest and actor/time evidence but makes no routing change. A separate `ACTIVATE <row-count>` confirmation replaces the one active version; the previous version is archived. Exact-reference retries replay a matching draft and reject altered content. Administrators can explicitly deactivate the active version or restore a retained version that still has unexpired evidence. Every staged row must be unexpired and have an evidence lifespan of no more than 365 days. Retained versions provide audit history; no remote source is fetched automatically.

Workspaces are opted out by default. Only a workspace owner can enable feed participation in `/tcpa`. Saved workspace/site screening enablement, severity threshold and cache duration still apply. Evidence must be both unexpired and recent enough for that workspace's cache duration. Only a matching positive row is evidence: absence is unknown, never a clean provider check. A feed threshold match blocks independently of gateway cache. A below-threshold feed entry does not satisfy a workspace policy specifically requiring fresh gateway evidence. Local block/risk lists remain authoritative.

Customers see active source metadata and evidence for numbers they check, not the complete platform feed or other workspace settings. Import/activation/deactivation APIs are confined to the existing platform-admin host, authentication and authorization boundary. Version mutations are audited. Feed bytes and source data are not published to GitHub. External feed acquisition, synchronization credentials and live verification remain deferred.
