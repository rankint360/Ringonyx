# Native Telnyx number operations

Application code and mocked tests only. Configuration and live verification are deferred.

Owners queue a quoted purchase/release in Number management and explicitly submit it at `/numbers/native`. The encrypted native carrier connection must have service `telnyx`, API key and `numberOperations:true`. Global `RINGONYX_DELIVERY_ENABLED=true` and `api.telnyx.com` in `RINGONYX_DELIVERY_HOSTS` independently gate requests. Optional connectionId/messagingProfileId are included in purchase orders. No configuration was changed during development.

Submission records intent before the external request. An uncertain POST/DELETE is never automatically resubmitted. Purchase reconciliation reads the provider order and requires matching ID, customer reference, phone and successful regulatory requirements. Owners must supply the order ID after a response is lost. A changed API key blocks reconciliation pending platform review. Generic retry/cancel cannot reset native attempts.

Purchases use a recent five-minute inventory quote and reserve activation plus first month. Successful acquisition captures that reservation and registers the number quarantined. Native purchase proof authorizes later release; legacy or imported numbers cannot be released through this adapter. Release refuses active local calls, identifies the exact provider number, quarantines routing and stops recorded fees only after confirmed deletion/absence. Carrier prices/fees and operational behavior still require live verification; no provider-side price ceiling is claimed.

Future native purchases enroll at the quoted monthly retail amount. Monthly UTC day anchors survive short months. Full-worker/maintenance runs debit available wallet balance once per due cycle; delivery-only workers do not run financial renewals. Insufficient funds preserve the unpaid due date and quarantine calls; carriers may keep billing the platform until number release. Funding does not automatically re-enable routing. Confirmed release ends renewal. At most 12 overdue cycles per number per pass are processed. No legacy numbers are enrolled automatically.

Porting cases at `/numbers/port` are local preparation/evidence records with private supporting documents. They do not submit an LOA, prove authorization, check portability or transfer a number. Native port eligibility/submission/status integration remains open. Files have signature/size checks but are not malware scanned or transcoded; downloads remain owner authenticated.

Provider references:
- https://developers.telnyx.com/api-reference/phone-number-orders/create-a-number-order
- https://developers.telnyx.com/docs/numbers/phone-numbers/number-orders
- https://developers.telnyx.com/api-reference/phone-number-configurations/delete-a-phone-number


## Native port eligibility and draft tracking — 2026-12-14

Added owner-only carrier portability checks and native port-in draft creation to the private case workbench. Eligibility snapshots are scoped to the exact number and case revision, expire after 24 hours and have a one-minute repeat limit. Creating a draft requires local readiness, a current portable result and typed number confirmation. A durable pre-request intent prevents repeating an interrupted creation; recovery uses a known provider order ID and GET reconciliation. Exact order reference/number/identity and original credential fingerprint must match. Only sanitized status and requirements indicators are retained; carrier account details/PINs and raw responses are not stored or returned.

Deferred carrier connection opt-in `portingOperations:true`, native Telnyx mode, global delivery switch and exact api.telnyx.com allowance are required. No configuration was changed or actual carrier request made. Draft creation does not submit a transfer, send documents, confirm legal authority, provision a number, change routing or charge the wallet. Carrier-reported ported status is tracking evidence only. Native document fulfilment/confirmation, signed transfer lifecycle, ownership/enrolment and port-out processing remain application work. Full parity remains incomplete.

All 49 automated tests passed with fictional cases and mocked portability/order responses, including unknown-creation recovery without repeated POST, mismatched numbers, credential changes, scope isolation, snapshot staleness and private-response omission. Configuration and live verification remain deferred. No CallVane changes or spending occurred.


## Carrier draft documents and holder details — 2026-12-14

Extended native port-in drafts with owner-authorized private LOA/bill upload, durable upload intents, known-document GET reconciliation and explicit attachment to the exact draft. Provider reference, SHA-256, filename, content type and byte count must match the local private document. Interrupted uploads are not automatically repeated. Attachment rechecks provider file existence and the current draft, rejects archived/wrong-kind files and verifies returned document pointers. Unlinked provider documents may expire after 30 minutes. No public document URL is created.

Added structured US/Canada holder and service-address submission to a carrier draft. Optional billing account number and port PIN remain transient request fields: Ringonyx does not store them, return raw carrier responses or put request bodies in the operation audit. Carrier submission requires an active ready local case and matching original credentials. These edits do not invoke transfer confirmation, activate a number or charge a wallet. Transfer confirmation, signed lifecycle, final ownership/number fulfilment and native port-out processing remain application work.

All 50 automated tests passed with mocked carrier/file operations, including interrupted upload recovery, mismatched hashes, archived-file rejection and private-field omission. Local browser inspection confirmed case, draft, file and holder forms with all native actions disabled while configuration is absent; no browser errors were reported. No production configuration, live verification, actual upload/port/provider request or CallVane spending occurred. Full parity remains incomplete.

Provider API references: https://developers.telnyx.com/api-reference/documents/upload-a-document , https://developers.telnyx.com/api-reference/documents/retrieve-a-document , https://developers.telnyx.com/api-reference/porting-orders/edit-a-porting-order .


## Signed port status notices — 2026-12-14

Added owner registration of an existing native order's Ed25519 verification key and the raw-body `/webhooks/telnyx/ports` status-notification endpoint. The retained original key verifies in-flight notifications even while the connection is paused. Order ID and customer reference must match; signature timestamps, duplicate IDs and conflicting replays are checked. Only status/time/event identity and a content fingerprint are retained, without raw payloads or private carrier details. Notifications are visible on the case and request an explicit GET reconciliation. They do not change the last reconciled carrier status, provision numbers, bill funds or infer transfer success. Replacing an existing order key is rejected rather than silently widening trust.

All 51 automated tests passed, including signed fictional late/duplicate/conflicting events, wrong reference, paused configuration and unchanged carrier status after a ported notice. No webhook URL, carrier key, production setting or provider action was configured. Transfer confirmation, final number fulfilment, native port-out, advanced voice/media, merchant collections/payouts and other recorded application differences remain open. Full parity is not complete. No CallVane spending or changes occurred.

Source schema: https://developers.telnyx.com/docs/numbers/porting/port-in-notifications .


## Carrier port-in submission and fee settlement — 2026-12-14

Added an owner-only carrier confirmation step with exact typed number, authority acknowledgement and immutable explicit port-fee quote. A fresh exact-order GET must show a draft with requirements met before the wallet reservation and durable submission intent are saved. The native confirm POST is never automatically repeated after interruption; known-order GET reconciliation recovers progress. Definitive 400/401/403/404/422 rejection releases the reservation. Unknown/exception/pending submissions retain it. Only a canonical reconciled ported state captures the agreed fee once; reconciled cancellation releases it. Unexpected completion after a released reservation goes to review and does not silently charge again.

The deferred native connection additionally needs an explicit integer `portingFeeCents` (0–1,000,000). No default retail port price is invented. Existing porting opt-in, global dispatch and exact Telnyx host controls remain required. The case displays pricing, submission state and reconciliation controls. This does not activate routing or enrol the incoming number for monthly billing; final carrier number ownership/enrolment and native port-out still require application work. Port notifications remain informational until canonical GET reconciliation. No production configuration, carrier request, transfer, wallet transaction or CallVane spending occurred.

All 54 automated tests passed with fictional wallets and mocked confirmation/reconciliation, including durable pre-request reservation, no repeated interrupted POST, exact fee/authority/role validation, once-only capture, cancellation and late-completion review. Porting async button error recovery was also corrected and syntax checked. Configuration and live verification remain deferred. Full parity remains incomplete.

Confirmation API reference: https://developers.telnyx.com/api-reference/porting-orders/submit-a-porting-order .


## Ported number ownership and monthly enrolment — 2026-12-14

Added owner-confirmed enrolment of a reconciled completed port-in. The original carrier credential fingerprint, settled port fee and canonical ported order must match; a separate carrier phone-number GET must return the exact ID, E.164 number, active state and US/Canada country. A foreign-workspace number, old Twilio binding, active call or existing carrier/billing enrolment prevents registration. Raw carrier phone records and external PINs are not retained.

The explicit deferred `portedNumberMonthlyCents` quote is accepted by the owner before the first month's reservation/capture and renewal schedule are saved atomically with inventory/ownership evidence. Repeated enrolment does not charge again or repeat the lookup. The original UTC month-day renewal anchor starts at confirmed Ringonyx enrolment; earlier carrier costs are not backfilled. Newly enrolled numbers stay quarantined, acquire no automatic voice binding and can use the existing ownership-checked Telnyx release workflow. Routing and provider connection configuration remain deferred.

All 55 automated tests passed. New mocked checks cover wrong carrier number, foreign workspace, exact first-month pricing, first-charge/renewal idempotency, quarantine and private-response omission. No carrier GET, port, purchase, charge, production setting, live verification or CallVane spending occurred. Full parity remains incomplete; native port-out handling, rejected-submission retry UX, advanced voice/media, merchant collections/payouts and the other recorded application gaps remain open.

Carrier number schema: https://developers.telnyx.com/api-reference/phone-number-configurations/retrieve-a-phone-number .


## Explicit rejected-port recovery — 2026-12-14

Added owner-confirmed retry only after a definitive rejected carrier submission, a newly reconciled ready draft and a fresh exact fee/number acknowledgement. Each attempt uses a new wallet reservation reference; earlier rejected attempts are retained and shown. Released reservations are never reused. Unknown/submitted/review states cannot enter this retry path. Existing pre-attempt submissions retain their legacy reservation reference through an additive migration. Corrected async port control error handling remains in place.

All 55 automated tests passed, including a mocked HTTP 401 rejection/release, no resend without explicit retry, new attempt/history, interrupted second submission without resend and once-only final capture. No production data/configuration, live verification, carrier request or CallVane spending occurred. Native port-out processing and the other remaining application gaps are still open; full parity is not complete.


## Native single-number port-out — 2026-12-15

Added owner-only attachment and canonical GET reconciliation of receiving-carrier-initiated Telnyx port-out requests. The exact number, request ID and original native carrier ownership/credential record must match. Full single-number transfers without hosted messaging are supported; multi-number or hosted-messaging requests fail closed. Only bounded carrier/status/FOC metadata is retained, without raw billing addresses or account details.

Added explicit typed-number authority confirmation for authorize/reject decisions, required rejection reasons, durable pre-PATCH decision records and visible history. Interrupted decisions are not repeated; canonical status resolves them. Definitively rejected API requests can be corrected explicitly. Reconciled completed port-outs quarantine the number, end future monthly renewals once, remove the Telnyx voice binding and SMS forwarding, and remove native ownership so the number cannot be released through the old account. Existing call records remain; no carrier deletion or refund is inferred. Completed transfers cannot regress silently.

All 56 automated tests passed, including mismatched numbers, hosted messaging, foreign workspace, changed credentials, interrupted decision/replay prevention, canonical authorization, once-only completion/renewal shutdown and private-response omission. No carrier request/decision, production configuration, live verification or CallVane spending occurred. Bulk/hosted-messaging port-out and broader remaining application gaps are still open; full parity is not complete.

Primary API contract: https://github.com/team-telnyx/telnyx-node/blob/master/src/resources/portouts/portouts.ts .
