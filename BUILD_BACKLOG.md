# Ringonyx application backlog

Latest checkpoint: 2026-12-16 — all 117 tests pass. Added reviewed remote risk-feed ingestion, paginated feed evidence/history and immutable-revision flow split results. Configuration/live verification remain deferred; full parity is incomplete.

2026-12-14 application continuation adds paginated/time-zone-aware audit and opt-in retention, buyer bid connection editor with exact-host saved-login selection, expanded pixel tokens/custom business keys, mapped migration previews/atomic import/history with source-ID replay guards, opt-in customer call/invoice notifications, session last-active/current-device metadata, and basic signed Telnyx voice with durable expiring commands and bridge-time settlement. All 37 automated tests passed after the session-metadata follow-up. Local browser checks confirmed migration mapping/commit, disabled bidder connection save, notification defaults, audit controls and unconfigured telephony. No production settings, live provider verification or CallVane spending occurred. Full parity is still incomplete.

2026-12-13 Telnyx messaging continuation adds authenticated inbound SMS/MMS-metadata intake at /webhooks/telnyx/messages, raw-body Ed25519 verification with five-minute timestamp tolerance, exact workspace/profile binding, event/message duplicate/conflict protection and inbox refresh/status. It requires explicitly enabled native carrier credentials plus inboundMessaging/publicKey/messagingProfileId; existing production configuration remains unchanged. Outbound SMS, automatic forwarding, media downloads, Telnyx voice/purchase/port execution remain open. Thirty-two local tests passed, with signed fixtures only and no outbound job or provider request.

2026-12-13 routing/scheduling continuation adds reusable versioned routing rules with shared number bindings, eligibility-aware sticky callers, priority/weighted choice, round robin, price and recorded-earnings ranking, attempt limits, reversible pause/archive and local phone/voicemail/message fallbacks. Nested target groups enforce up to eight levels, reject cycles, reserve ancestor capacity and retain hierarchy/config evidence. Adds opt-in per-customer weekly/monthly invoice schedules and publisher manual-statement schedules using closed settled-period cutoffs and IANA time zones, with duplicate-run protection and no transfers or automatic emails. Thirty-one tests passed; local browser save/reopen confirmed routing and disabled schedule preferences. No CallVane changes or spending occurred. Full parity remains incomplete.

2026-12-13 buyer/developer/protection continuation adds direct-number buyer reservations and exactly-once settlement with contract minimum/repeat snapshots, capacity/budget gates, ordinary call-to-buyer-invoice links and report deduplication. Signed Twilio callbacks support these basic buyer routes; complex live graphs/groups fail closed. Adds explicit blocked outcomes and pre-dial local screening, configurable call-spike press-1 challenges with replay protection and reservation release, graph target-group steps with site hours/ZIP gates, expired import-preview payload cleanup, expanded scoped REST keys and stateless HTTP MCP resource reads. Twenty-eight automated tests passed; developer/protection pages were checked locally. No source account changes, spending, live provider calls or production configuration changes occurred. Full application/visual parity remains incomplete.

This checkpoint supersedes older open entries for direct-number buyer settlement, basic signed Twilio blocking/spike enforcement, graph group nodes, site hours/ZIP composition, broader developer scopes/HTTP MCP and import-preview payload expiry. Nested groups, unified advanced routing/sticky rules, customer-specific invoice scheduling, full migration mapping, live carrier/media executors and provider adapters remain application code work.

2026-12-13 application checkpoint supersedes earlier open entries for unified setup/contact fields, local call annotations/block-list import, report grouping/columns, team-role enforcement, invoice printing/manual payout records, number grouping/quarantine, AI place/booking summaries, PWA/push application code and portal branding/domain proof. These now have code and tests. Remaining work is still not configuration only: live carrier execution and direct-number buyer settlement, nested routing/group composition, advanced rule controls, call-spike enforcement, migration/API breadth, provider-specific billing/CRM/ad adapters and final visual parity remain open.

2026-12-13 group checkpoint: reusable groups now have strategy, order, weights, shared caps, bound-site propagation and immutable local call evidence. Nested groups, selecting groups as graph steps, site-policy composition with group rules and live multi-target dialing remain open. Existing copied group memberships are not guessed into bindings; operators explicitly attach a group to adopt the new behavior.

2026-12-13 second checkpoint: visual local call-flow graphs, reusable prompt audio, local bulk screening/API, personal email preferences/digests, shared developer rate limiting and extended recording retention now have application code. Advanced flows still require a live carrier executor; webhook/profile/speech/voicemail steps are simulated and do not execute providers. Screening has no external data and no live carrier interception. Role-matrix expansion, onboarding/contact metadata, group strategies/shared limits, richer reports/bulk actions, white-label assets/domains, phone/PWA push/WebRTC, provider-specific adapters and full visual parity remain application work. This checkpoint does not describe all pending work as configuration only.

2026-12-13 follow-up supersedes portions of the original checkpoint below. Reusable targets/lists/groups, encrypted partner login references, event pixels, scoped workspace search, local live/dial/pool/AI views and staged historical CSV imports now have application code. CALLVANE_PARITY.md is the current detailed parity register and lists the open fields, interactions, execution adapters and gated inspection paths. Full feature and visual parity is not complete. Fifteen local tests and selected browser checks passed. Carrier, payment and full public-release verification remain open.

Updated 2026-11-23. This is a source implementation checkpoint, not a claim of release readiness. Configuration and verification are deferred at the owner's request.

## Implemented in this build

- Native transport selection alongside the existing signed gateway transport. Existing connections retain gateway behavior.
- SendGrid registration, approval, password recovery and invoice text emails. Recovery links use the application token fragment and a configured trusted origin.
- Slack incoming webhook alert formatting.
- HubSpot email-keyed contact upserts for captured leads. Call activity sync is still open.
- External lead delivery in JSON and URL-encoded form formats with optional bearer authentication.
- Twilio available-number search with US/Canada and local/toll-free filters, explicit configured retail quotes, and local result application.
- Twilio caller name and line-type lookup with local result application.
- OpenAI recording transcription from account-scoped retained audio and structured transcript analysis. The model is explicitly configured. Result validation, alerts, usage and configured billing review reuse the existing application workflows.
- Buyer JSON/form bid requests, buyer-specific endpoints and tokens, integer-cent response field mapping, deadline-limited fetches, and local auction result application.
- Concurrent bounded batches of up to ten delivery jobs with existing worker lease fencing.
- Bounded provider JSON response consumption and account-scoped result application.
- Visitor page/referrer paths, UTM medium/term/content and Google/Meta click identifiers are retained with the lease and snapshotted onto calls. Completed-call delivery includes that attribution.

No connections or credentials were added. Dispatch remains controlled by the existing server switch and hostname allowlist.

## Application code still open

- Native carrier purchase, release, porting, outbound calls, inbound SMS, carrier audio ingestion, browser WebRTC dialing, and live advanced IVR/ring-tree execution.
- Native checkout, payment webhook verification, recurring collection, refunds, customer payment methods, connected payout onboarding and transfers. Existing financial ledgers and gateway contracts remain implemented.
- Google Ads and Meta conversion submission, Salesforce activity sync, OAuth authorization/refresh, and provider-specific booking confirmation.
- Arbitrary vendor bidder schemas and real-time publisher call bridging. Explicit restricted XML/nested JSON response fields and exact USD strings are implemented; see BID_RESPONSES.md.
- Live AI answering and advanced carrier flow execution remain open. Local versioned branch/split simulation and descriptive split-result reporting are implemented; statistical experiment inference and automatic winner selection are not claimed. External proprietary screening remains open.
- Full white-label logo assets and tenant domain routing, broader write-scoped developer API, scheduled monitoring/backup management, and detailed dial insights.
- Full screenshot layout parity and remaining specialized dashboard controls.

## Deferred work

Provider credentials, configuration, DNS changes, provider activation, automated regression execution, browser checks, live call/payment acceptance and public release verification are deferred. Only JavaScript syntax checks were performed for this build.

## API references used

- https://www.twilio.com/docs/phone-numbers/api/incomingphonenumber-resource
- https://www.twilio.com/docs/lookup/v2-api
- https://www.twilio.com/docs/sendgrid/api-reference/mail-send/mail-send
- https://api.slack.com/messaging/webhooks
- https://github.hubspot.com/hubspot-api-nodejs/classes/crm_contacts.BatchApi.html
- https://developers.openai.com/api/docs/guides/structured-outputs
- https://developers.openai.com/api/reference/resources/audio/subresources/transcriptions/methods/create/


## Stripe wallet application continuation — 2026-12-14

Built platform-controlled hosted wallet checkout, owner payment status page, signed raw-body webhook intake, exact amount/currency/mode/workspace matching, idempotent crediting, platform-admin refund requests and cumulative signed refund reconciliation. Duplicate and reordered events do not double-credit or double-debit. Refunds arriving before payment completion are retained for up to 30 days and reconciled atomically. Other-provider settlements are flagged for review without crediting twice; refunding an uncredited extra Stripe payment does not debit the wallet.

All 38 automated tests passed with mocked provider requests and signed local fixtures. The local payments page was inspected with Stripe unconfigured. No checkout, refund, production configuration, live verification or CallVane spending occurred. Configuration remains deferred; see STRIPE_WALLET.md. Full parity remains incomplete: customer merchant collections/Connect, subscriptions, automated payouts, advanced carrier/media execution and other items above still require application work.


## Live controls, screening retention and reporting continuation — 2026-12-14

Added permission-checked Telnyx hang-up requests from live calls, stable command deduplication, visible command status and queued answer/transfer cancellation. Requested hang-up fences later dialing; only signed carrier completion changes call outcomes and billing. Existing dispatch/configuration/allowlist gates remain authoritative. No real hang-up command was sent.

Screening history retention now defaults to no expiry, supports explicit 30–7,300-day policies and runs through worker maintenance. Expired results and empty old batch records are removed per workspace; active and archived risk lists are preserved. No production retention policy was changed.

Reports now include daily call/billable SVG charts, an accessible timeline table, weekday/hour heatmap with call-log filtering, and 100-row server-side call pagination with search/date/status/channel filters. Every matching call can be traversed beyond the old 1,000-row display ceiling. Local browser checks used 105 fictional records, confirmed the five-row second page and one-call heatmap filter. The database paging test traverses 1,051 records and checks foreign-workspace exclusion and local dates/hours. All 40 automated tests passed. Analytics/group/CSV still load the full workspace report dataset; database aggregation and streamed export remain scalability work. Full application and visual parity remains incomplete.

No CallVane changes or spending, provider calls, production configuration, or live verification occurred. Configuration and live verification remain deferred.


## Scoped MCP tools continuation — 2026-12-14

HTTP and loopback stdio MCP now advertise read-only tools for the existing sites/campaigns/calls/numbers/reports/config scopes. Tool discovery is filtered by the authenticated key; calls accept an empty arguments object only, use that key's workspace, reject foreign-account overrides/ungranted tool names and return structured/text results. Failed reads return tool errors without provider/private exception details. This adds no write tools, credentials, billing access, provider requests or protocol-version expansion. Existing rate limits, revocation and transport origin checks remain enforced. Extended developer tests passed; full suite remains 40 tests. Configuration and live verification are deferred. Source protocol reference: https://modelcontextprotocol.io/specification/2025-11-25/server/tools .


## Native number operations and porting cases — 2026-12-14

Built owner-only native Telnyx purchase/release submission and reconciliation at `/numbers/native`. Purchase POSTs are never automatically repeated. A durable pre-request intent survives ambiguous responses/process interruption; exact provider order reference, ID, phone and requirements must match before local provisioning and wallet capture. Reconciliation uses GET requests. New numbers remain quarantined and do not acquire Twilio bindings. Release requires a retained native ownership/credential record, rejects active calls, quarantines before deletion, and preserves fees until provider deletion is confirmed. Generic request cancellation/retry cannot bypass native reconciliation. The native carrier connection additionally requires the deferred `numberOperations:true` flag, global delivery enablement and exact api.telnyx.com allowlisting. No production flags were changed or provider requests sent.

Added monthly number wallet billing only for future purchases through this native workflow, using the quoted monthly rate, first-success activation date and original UTC month-day anchor. Month-end truncation preserves the original anchor for later months. Once-per-cycle receipts prevent duplicate charging. Insufficient available balance retains the due cycle and quarantines routing; it does not release the carrier number or automatically restore routing after funding. Confirmed release ends future renewals. Legacy/manually registered numbers are not enrolled. At most 12 missed cycles per number are processed in one maintenance pass.

Replaced the porting redirect with a dedicated owner-only port-in/out case workbench: scoped reference/replay protection, owned-number check for port-out, edit revisions, private PDF/PNG/JPEG documents, content hashes/deduplication, reversible document archive/restore, local readiness validation, external reference evidence and case activity. Documents are 5 MB maximum, 20 per case and 50 MB per workspace. Readiness means document presence only, not verified signatures/authority/provider acceptance. Cases and files are never automatically sent to a carrier; native eligibility, carrier port submission and signed transfer progress remain application work.

All 43 automated tests passed with mocked requests and fictional fixtures. Local browser checks confirmed unconfigured native-number controls and created/reopened a fictional local port case. No purchase/release/port/provider call, production configuration, live verification or CallVane spending occurred. Full parity remains incomplete. See NATIVE_NUMBERS.md for boundaries and deferred configuration.


## Recurring platform plans — 2026-12-14

Added owner-only monthly Stripe Checkout for Individual/Network plans, exact stored-price confirmation, native provider cancellation at period end, invoice/payment-failure history and recovery of a known interrupted Checkout session. Signed Checkout completion binds identities but does not grant access. Matching signed paid invoices alone settle the initial request and extend the exact paid monthly period. Early invoices are retained up to 30 days until Checkout binding arrives; duplicates/reordered events do not duplicate access or affect wallet funds. Wrong identity/price/mode/period goes to review. Paid access expires when its paid-through date ends; native subscriptions suppress duplicate local renewal requests. Local cancellation cannot leave native renewal running unnoticed. Ended subscriptions can be replaced after their paid period, with archived billing identities preserving history and preventing late old-subscription events from affecting the replacement.

Deferred flag `RINGONYX_STRIPE_SUBSCRIPTIONS_ENABLED=true` independently controls recurring Checkout creation, using platform Stripe keys/mode/origin and the shared signed `/webhooks/stripe` endpoint. No flag, secret or production billing was configured. Base monthly plans only: no add-ons, automatic tax/discounts, prorated switching, subscription refunds/chargebacks or connected customer merchant collections are implemented here.

All 44 automated tests passed with mocked Stripe requests and signed fictional events, including payment-before-checkout, duplicates, wrong price, renewal failure/recovery, paid-through expiry, cancellation, restart and old-event isolation. Local browser inspection confirmed disabled Checkout while configuration is absent. No live checkout/subscription/cancellation/payment, carrier action, production setting or CallVane spending occurred. Full parity remains incomplete. See STRIPE_SUBSCRIPTIONS.md.


## Outbound SMS, forwarding and private MMS files — 2026-12-14

Added `/messages/outbox` with explicit consent confirmation, GSM-7 extension/Unicode segment quotes, immutable quoted wallet reservations, server permission checks, 100-new-message/minute limits, stable carrier idempotency keys, signed sent/finalized receipts and known-provider-ID reconciliation. Accepted sends charge the agreed quote once, including failed delivery attempts. Definite provider rejection releases the reservation. Unsubmitted expiration releases it; ambiguous submitted expiration keeps it for reconciliation and never blindly re-sends after the 23-hour retry window. Late signed completion remains accepted after the connection is paused. Recipient/profile/text/tag identities and original public verification keys are retained internally; keys and private verification metadata are omitted from read APIs.

Verified inbound STOP-family keywords suppress future sends and cancel unsubmitted queued texts. Verified START/UNSTOP clears the local opt-out. Automatic text forwarding now uses the existing per-number destination plus a separate native connection opt-in. Ringonyx destinations and replies from the forwarding recipient are excluded to prevent loops; retries preserve the inbound reference. Attachment content is not forwarded. Forwarding failures are visible and can be retried after settings/funding are corrected.

Added `/messages/media`: signed inbound attachment metadata, private on-demand retrieval, workspace-scoped downloads and retention. Retrieval requires a separate exact-host allowlist and enable flag. HTTPS requests use validated public IPv4 DNS answers pinned to TLS connections, no redirects, 20-second request deadlines, 5 MB/file/message limits, 100 MB/workspace and two concurrent downloads per process. Supported signatures are PNG/JPEG/GIF/WebP/PDF/MP3/WAV/MP4; HTML/SVG/executable content is rejected. Files download as attachments and are not malware scanned. Metadata/source URLs are not exposed; cached URLs are cleared, and retention tombstones bytes and URLs (180-day default, configurable 0/30/90/180/365/730).

All 47 automated tests passed, including mocked interrupted/retried sends, exactly-once billing, late callbacks, opt-outs, forwarding/reply loops, SSRF boundaries, unsupported media, quotas, workspace isolation and retention. Local browser checks confirmed disabled Outbox/Attachment controls while configuration is absent. No real SMS, forward, download, provider request, production configuration, live verification or CallVane spending occurred. Full parity remains incomplete. Deferred configuration and limitations are recorded in NATIVE_MESSAGING.md.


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


## Database report aggregation and streamed exports — 2026-12-14

Replaced the Reports page's full-call-data download with scoped database summary/group queries and the existing paged call query. Metrics, daily timeline, weekday/hour heatmap, destination totals and up-to-three-dimensional grouping now aggregate in SQLite. Groups paginate at 100 rows with complete traversal. Timeline display is bounded to the most recent 3,660 active dates and destination display to the top 100, with explicit notices and group/export access for the rest. Search is debounced and stale responses are ignored.

Added authenticated no-store CSV streaming for all matching calls or groups, validated column/group identifiers, selected column order, date/search/status/channel filters, call-log heatmap filters, formula escaping and response backpressure/disconnect cleanup. CSV financial values remain integer cents; rows are emitted incrementally instead of building a full application-memory array. SQLite may still use temporary database storage for sorting/grouping; this is not a claim of unlimited throughput or production load verification. Separate summary/group/page requests are not a cross-request accounting snapshot. The legacy full-dataset reporting API is retained for compatibility but is no longer used by this Reports page.

All 51 tests passed. The expanded reporting test traverses 1,051 calls and 1,051 groups, checks summary/heatmap/time-zone totals, full call/group CSVs, formula escaping, invalid filters and foreign-workspace exclusion. Local browser inspection confirmed 105 fixture calls, summary charts/groups and five calls on page two, without reported browser errors. No CallVane change/spending, production configuration, external provider request or live verification occurred. Full parity remains incomplete; other application differences in the register remain open.


## Full filtered audit CSV — 2026-12-14

Added authenticated streaming export for every activity entry matching person, operation, activity type and saved-time-zone date filters. The existing current-page export remains available. Report and audit downloads now share one incremental CSV writer with leading-whitespace formula escaping, correct quoted multiline cells, backpressure and disconnect cleanup. No retention policy or production setting changed.

All 52 automated tests passed. Extended audit tests cover complete filtered export and foreign-workspace exclusion; the stream test checks drain handling, formula/quote escaping, listener cleanup and iterator finalization after disconnect. No external requests, live verification or CallVane spending occurred. Full parity remains incomplete.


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


## Connected merchant invoice collections and refunds — 2026-12-15

Added owner-only connected Stripe Standard-account creation with durable idempotency and a 23-hour retry window, known-account identity recovery, hosted onboarding and capability refresh. Workspace metadata, creation intent, country and original API credential fingerprint bind the account. Identity and bank details remain on Stripe's hosted page. Signed account disconnection disables new collections; payment receipts remain reconcilable. Deferred configuration is documented in MERCHANT_PAYMENTS.md.

Replaced the customer-payments redirect with `/settings/payments`: merchant onboarding/status, exact outstanding buyer/renter invoice Checkout links, payment history, known-session reconciliation, refund requests and known-refund/charge recovery. Direct charges are scoped with Stripe-Account to the connected merchant; no platform fee, wallet credit or publisher payout is created. USD/card only. Return URLs never settle invoices. Matching signed Connect receipts or authenticated account-scoped GET reconciliation settle an invoice once. Duplicate/reordered events, wrong amount/mode/account/session/intent and payment identities reused by another checkout are fenced. Changed/void/already-paid invoices put received money into refund review without double-crediting.

Refunds use stable idempotent requests and bounded reservations. A successful refund request alone does not rewrite invoice accounting. Signed cumulative charge refunds or exact known-refund plus charge GET reconciliation append invoice reversals, reopen only refunded credited balances and preserve original payment entries. Early refunds are held for up to 30 days until payment identity is bound. Refunding an uncredited extra payment does not reopen the invoice. Invoice views and activity include reversal evidence. Recovery requires the original merchant identity and credentials; attempts older than the idempotency window need explicit known-ID reconciliation.

All 58 automated tests passed, including mocked onboarding/checkout/refund, duplicate and conflicting events, wrong identities/modes, early refunds, overpaid-invoice review, buyer/renter/workspace isolation and actual invoice balance reopening/repayment. Focused merchant tests passed again after the final paid-event guard. Local browser inspection confirmed the dedicated page and disabled creation/checkout while configuration is absent, without browser errors. No Stripe account/link/checkout/refund/provider request, production configuration, live verification or CallVane spending occurred.

Customer buyer/renter portals now expose only their matching active owner-issued payment link for the exact outstanding balance, while paid/changed balances hide it. Portal creation of new payment sessions is not enabled.

Still open: OAuth linking of pre-existing Standard accounts, chargebacks/dispute webhooks, extra currencies/payment methods, automated publisher transfers, saved-card wallet recharge and other application gaps in the register. Full parity remains incomplete.


## Saved-card wallet recharge — 2026-12-15

Added `/payments/card` with owner-only Stripe-hosted card setup, known-customer/session recovery, exact SetupIntent/customer/payment-method verification, safe brand/last-four/expiry display and local card forgetting. Saving a card does not enable automatic charging. Separate versioned consent captures threshold, recharge amount, UTC daily spending cap, minimum cooldown and actor/time history. Replacing/verifying or forgetting a card disables the old recharge consent. Forgetting removes Ringonyx's local charging reference; it does not detach the payment method from Stripe.

A deferred independent `RINGONYX_STRIPE_AUTOCHARGE_ENABLED=true` flag controls native operations. Existing platform Stripe key/signing secret/app origin/mode are reused; no flags were changed. The maintenance/full/delivery worker checks enabled authorizations and low available balances, skips pending manual wallet deposits, enforces cooldown/daily attempted-amount caps and submits at most five eligible charges per pass. Legacy wallet preferences alone never authorize a saved-card charge. Each request has durable pre-submission evidence and a stable provider key. Unknown results pause recharge and require known-PaymentIntent GET reconciliation; no blind re-POST occurs. Authentication/decline states pause future submissions. Disabling does not recall an already submitted payment.

Exact successful USD/customer/method/amount/mode evidence credits the existing wallet ledger once, including signed late completion after charging is paused. Existing signed wallet-refund accounting handles these deposits and early refunds. Manual Checkout cannot take over an automatic charge request. Webhook-before-API-response races now reload current payment evidence before changing state, preventing processing responses from regressing settled wallet or merchant payments. Non-success notifications cannot claim settlement. Card tokens, API keys and client secrets are omitted from read APIs.

All 59 automated tests passed; affected payment tests passed again after final race/worker-bound refinements. Mocked coverage includes separate consent, setup proof, first funding, pending/unknown exclusion, cooldown, daily cap, recovery, authentication pause, stale events, callbacks after pause, early refunds, tenant/role checks and webhook-before-response ordering. Local browser inspection confirmed disabled setup/authorization controls and no browser errors while configuration is absent. No card setup, automatic charge, refund, provider request, production configuration, live verification or CallVane spending occurred. Full parity remains incomplete.


## Scoped MCP writes and GET transport — 2026-12-15

Added HTTP and loopback stdio `create_site` and `replace_site_routes` tools for `config:write` keys only. Strict tool arguments reject account overrides and malformed destinations. Site registration starts quarantined and never purchases or claims carrier inventory. Route replacement uses the existing workspace-scoped validator and revision history. Durable account/reference payload receipts make same-input retries replay the original result across MCP and REST; reference reuse with changed arguments is rejected. Writes and audit receipt creation share one transaction. Existing REST clients without references retain their prior behavior. No billing, credentials or integration mutation tools were added.

GET `/mcp` now supports stateless SSE heartbeat comments with origin/version/authentication checks, two streams per key, a global 100-stream cap, backpressure bounds and one-hour expiry. Revoked/suspended keys close on the next 15-second heartbeat check. No subscription, replay/event IDs or server notifications are advertised; Last-Event-ID requests are rejected. Existing 2025 protocol revisions remain the only supported versions. Developer UI documentation is updated.

All 59 automated tests passed. Extended developer coverage checks write scope isolation, strict inputs, replay/conflict behavior, quarantine, foreign-site denial, cross-transport REST replay and SSE limits. Configuration/live provider verification remain deferred. No CallVane changes or spending occurred. Other application gaps remain in this register; this release does not establish full parity.


## Private MMS attachment previews — 2026-12-15

Added explicit previews for privately stored PNG/JPEG/GIF/WebP, MP3/WAV and MP4 attachments. The existing workspace-authenticated file API supplies bytes; the preview creates a local object URL and never loads the carrier source URL. Audio/video controls do not autoplay. PDFs remain download-only. Modal close, pagehide, rerender, failed decoding and overlapping preview requests release resources and prevent stale dialogs. Existing download/retention controls are preserved. Syntax checks and the private-media isolation/retention test passed. No remote media retrieval, live verification, configuration changes or CallVane spending occurred. Outbound MMS remains open.


## Native outbound MMS URL attachments — 2026-12-15

Extended the Telnyx outbox with up to three public approved-host HTTPS media URLs and a required caption. Explicit MMS permission, exact media-host allowlist and an integer retail MMS rate are independently required; SMS pricing is preserved. MMS queues snapshot the URL list/one-message quote, share consent/opt-out/quarantine/wallet/retry controls and recheck native permissions before dispatch. Provider payloads use MMS type and media_urls without SMS encoding. Canonical/signed receipts must match exact MMS media, message identity, recipient, profile, text, tag and part count before once-only accounting. Outbox composition/history and configuration documentation are updated. Ringonyx does not fetch outgoing media; upload/storage/transcoding/automatic MMS forwarding remain open.

All 59 automated tests passed. Expanded messaging coverage checks media-host/token/duplicate rejection, quote differences, reference conflicts, permission removal before dispatch, native MMS payload shape and signed exactly-once delivery settlement. Provider calls were mocked. No native configuration, real sends, live verification or CallVane spending occurred. Full application parity remains incomplete.


## Reviewed bulk native release execution — 2026-12-15

Added durable owner-only batches for 1–20 existing queued release requests with native ownership. The native-number page lists exact numbers/references for selection, requires RELEASE plus the selected count and records the reviewed manifest/actor/time. Staging makes no carrier request. Native execution advances one number per API call through the existing ownership, active-call, credential, dispatch and deletion checks. The UI processes pending steps sequentially and stops at uncertain/blocked results.

Batch receipts prevent reference conflicts and reuse of one request across batches. Snapshot hashes reject changed release payloads. In-flight steps block overlapping execution and remain barriers after restart. Only failures with no durable native intent can reset; known/uncertain native attempts use GET reconciliation without repeating DELETE. Explicit exact-number skipping affects only batch progress, retains the carrier operation and warns that reconciliation may still be required. No automatic worker starts batches. Direct inventory-to-batch request creation and multi-number port orders remain separate gaps.

All 60 automated tests passed. New coverage checks owner/workspace boundaries, atomic invalid manifests, replay/conflicts, stop-on-unknown, preflight-only reset, canonical reconciliation, concurrency, restart barriers and skip preservation. Native calls were mocked. No numbers were released, no carrier requests or production settings were changed, and no CallVane spending/live verification occurred. Full application parity remains incomplete.


## Bulk releases directly from native inventory — 2026-12-15

Added owner-reviewed inventory selection to the bulk native release workflow. Up to 20 exact native-owned numbers can stage local release requests and their batch atomically. Existing open releases are rejected with guidance to batch the existing request. Foreign/invalid selection rolls back without creating partial requests. Stable references replay the original site manifest and reject changes. Generic queued/failed carrier jobs for newly staged releases are canceled in the same transaction, so staging cannot silently dispatch them through another delivery adapter. Explicit batch execution remains required and uses the native single-number safeguards.

All 60 automated tests passed after this follow-up. Extended tests cover direct inventory staging, atomic foreign-site rejection, replay, open-release exclusion and canceled generic jobs without provider submission. Local browser inspection verified native batch controls, disabled unconfigured MMS inputs and updated MCP documentation without browser errors. Production configuration and live verification remain deferred. No release/send/payment/provider request or CallVane action/spending occurred. Multi-number port orders, advanced live voice, publisher transfers and other documented application gaps remain open.


## External screening gateway and evidence cache — 2026-12-15

Added an explicit native `risk-json-v1` gateway contract through the encrypted delivery connection, durable job identity and exact host allowlist. This is Ringonyx's gateway protocol, not an unverified direct commercial-vendor adapter. Operators can explicitly authorize 1–100 US/Canada checks with stable batch references; cached/pending checks are reused and new checks are rate limited. Responses require exact workspace/request/phone/report identity, immutable replay fingerprints, bounded UTC dates and coherent level/match evidence. Provider GET-by-reference reconciliation recovers uncertain responses without a new lookup. No retail fee is invented or wallet debit applied; configured providers may charge externally and the queue requires explicit consent.

Saved threshold/cache preferences now govern fresh external evidence. Active local lists always take precedence. Expiry, configured credential fingerprint and workspace cache duration fence cache use. Missing, expired or changed-provider evidence stays unknown. An owner-only policy can require fresh evidence before screened routing, including anonymous/invalid callers. Local previews, simulated calls and signed basic Twilio/Telnyx forwarding share this decision; routing never starts provider requests. `/tcpa` adds provider queue/policy/reconciliation/history and configuration state, and gateway/cache maintenance is integrated into workers.

All 61 automated tests passed, including new gateway consent, tenant/role isolation, batch replay, cached/pending reuse, exact identities, threshold precedence, local overrides, key rotation, expiry and lost-response GET recovery. Provider requests were mocked. No configuration, live verification, external lookup or CallVane action/spending occurred. Platform-wide risk feeds and particular proprietary vendor APIs remain separate gaps; full application parity remains incomplete. Contract and deferred setup are documented in RISK_SCREENING.md.


## Versioned platform risk feeds — 2026-12-15

Added platform-admin-only JSON feed import, normalized evidence validation, stable version references, SHA-256 manifests, draft staging, explicit count-confirmed activation, single active version, archive/reactivation and explicit deactivation. Imports support 1–50,000 distinct US/Canada positive risk rows with levels/reasons and bounded unexpired UTC evidence. Feed staging makes no routing change and fetches no remote source. All mutations use the existing platform-admin hostname/authentication/authorization and audit boundary. No production source data is bundled.

Workspaces default to opted out; owners can choose participation in `/tcpa`. Shared checks apply local lists first and enforce feed matches only with screening enabled, the saved threshold and fresh evidence within workspace cache duration/provider expiry. A missing row stays unknown. Feed matching does not pretend to be a completed gateway lookup or satisfy a policy specifically requiring gateway evidence. Customers see active source metadata and their checked-number evidence, never the entire feed or other workspace preferences. UI now includes administrator draft/activation controls and workspace participation controls.

All 62 automated tests passed. New feed tests cover platform authority, draft/replay/conflict validation, atomic malformed/duplicate/expired rejection, activation confirmation, opt-in/site overrides, cross-workspace defaults, threshold behavior, replacement, deactivation and expiry. Local browser checks confirmed disabled unconfigured gateway queue controls, workspace feed preferences and the administrator feed form without browser errors. No feed was activated, no configuration or live verification performed, and no external lookup/CallVane action/spending occurred. Remote feed synchronization/vendor-specific connectors and other application gaps remain open; full parity is incomplete.


## Signed Twilio sequential fallback and target acceptance — 2026-12-15

Added a deferred `RINGONYX_TWILIO_SEQUENTIAL_ENABLED=true` executor for renter-assigned legacy routes. It snapshots distinct fallback destinations and retains the original renter billing assignment, chooses the policy's initial route, checks current hours/quarantine/block/screening/target eligibility before each leg, reserves current target capacity and advances busy/no-answer/failed destinations. Caller cancellation stops the chain. Target timeout and caller-versus-tracking caller-ID preferences now produce TwiML under this flag.

Durable per-attempt tokens bind signed callback paths to parent and unique child SIDs, validate statuses/durations and explicit DialBridged evidence, retain immutable replay receipts, and prevent the legacy completion route from bypassing this ledger. Only a final bridged/accepted reported dial duration can settle one original call. Target press-one uses separate signed child prompt/acceptance callbacks, exact parent/child/destination identity and irreversible acceptance receipts. Declined whispers, no bridge, expired eligibility and targets paused before acceptance do not qualify as answered calls. Acceptance rechecks exclude the current call's own capacity reservation while preserving other reservations. Call detail pages show workspace-scoped attempt/acceptance evidence.

All 64 automated tests passed. New unit/signed-HTTP coverage includes fallback order, timeouts/caller ID, no-answer exhaustion, child identity conflicts, signature rejection, immutable replay, original renter terms after handoff, legacy callback denial, missing bridge proof, decline fallback, acceptance with self-reservation, paused-before-acceptance and unbridged zero revenue. No real call, external command, configuration/live verification or CallVane action/spending occurred. The flag is disabled by default. Complex graphs/menus/groups/ring-all, buyer switching, advanced Telnyx execution, browser media and recording/voicemail remain open. TWILIO_SEQUENTIAL.md documents scope and deferred setup.


## Native qualified-call Google Ads and Meta uploads — 2026-12-15

Added native Google Ads offline click conversions and Meta phone-call Lead uploads, guarded by new explicit service/consent/credential fields plus existing delivery enablement and exact-host allowlists. Existing configurations are not activated. Only answered positive-revenue calls backed by signed Twilio/Telnyx records automatically queue native ad events; simulator, unqualified and form events are excluded. Google also needs retained click attribution. Dispatch reads the authoritative workspace call/ledger and stored attribution, rejects forged revenue/event/click identities, and retains stable completion time and provider order/event IDs for retries. Meta sends a SHA-256 caller-phone digest, not raw phone, IP, transcript, recording or profile data.

Google's exact conversion response is checked, including HTTP-200 partial failures; Meta must acknowledge one received event. Once-only workspace receipts are stored after accepted identity proof. The new `/settings/ad-conversions` page shows connection state, acknowledgements and pending/failed jobs without secrets or raw caller data. An API acknowledgement is not represented as matched attribution or bidding success. OAuth acquisition/refresh, account discovery, enhanced conversions and refund/retraction feedback remain separate work. AD_CONVERSIONS.md documents the contracts and deferred configuration.

All 66 automated tests passed. Tests cover authoritative carrier identity, consent, endpoint/customer/click fencing, revenue spoof rejection, normalized hashes, event age, response partial-failure handling, duplicate delivery, workspace receipts and a locally signed real-carrier-versus-simulator queue check. Local browser inspection confirmed the conversion status page renders with no errors while unconfigured. All provider HTTP was mocked; no actual ad upload, credential/configuration change, live verification or CallVane action/spending occurred. Full application parity remains incomplete.


## Screening owner-policy permission audit — 2026-1ength,e(f.updated),'<a href="/flows?id='+e(f.id)+'">Open builder</a>']))+'</section>';
    if(writable)root.innerHTML+=form('New call flow','flows/save',field('name','Name'),'Create and open builder');
    const f=root.querySelector('form');f?.addEventListener('submit',async event=>{event.preventDefault();event.stopPropagation();try{const created=await request('flows/save',{name:new FormData(f).get('name'),definition:{start:'greeting',nodes:[{id:'greeting',type:'play',label:'Greeting',text:'Welcome. Please hold.',next:'end'},{id:'end',type:'hangup',label:'End call',text:'Thank you for calling.'}]}});location.assign('/flows?id='+encodeURIComponent(created.id));}catch(error){status.textContent=error.message;}});return true;
  }
  let flow=await request('flows/detail?id='+encodeURIComponent(id)),definition=structuredClone(flow.definition),selected=definition.start,trace=[],dirty=false;
  const listState=await request('routing-workbench'),logins=(await request('workspace-tools')).delivery.credentials;
  root.innerHTML+='<div class="console-toolbar"><div><h1>Call flow builder</h1><p>Local simulation and versioned routing. No provider calls are made by previewing.</p></div><button type="button" id="export-flow">Export definition</button></div><label>Flow name<input id="flow-name" value="'+e(flow.name)+'" '+(!writable?'readonly':'')+'></label><div class="console-toolbar">'+(writable?'<select id="add-flow-type" aria-label="Step type">'+state.kinds.map(k=>'<option>'+k+'</option>').join('')+'</select><button type="button" id="add-flow-step">Add step</button><button type="button" id="save-call-flow">Save version</button>':'')+'<span id="flow-save-state">Saved</span></div><div class="flow-builder"><section id="flow-map" aria-label="Flow map"></section><section id="flow-step-editor"></section></div><div class="workbench-grid"><section><h2>Test this flow</h2><form id="simulate-call-flow"><label>Caller<input name="caller" placeholder="+12145550100"></label><label>ZIP / postal code<input name="zip"></label><label>State / province<input name="state"></label><label>Source<input name="source"></label><label>Split-test seed<input name="seed" value="preview"></label><div id="flow-inputs"></div><button '+(!writable?'disabled':'')+'>Run saved flow</button></form><div id="flow-simulation-result" aria-live="polite"></div></section><section><h2>Use this flow</h2><form id="attach-call-flow">'+select('site','Tracking site',sites,'id','name')+(writable?'<button>Attach saved flow</button>':'')+'</form><h3>Version history</h3><div id="flow-versions"></div></section></div>';
  const mark=()=>{dirty=true;document.getElementById('flow-save-state').textContent='Unsaved changes';};
  const targetsOptions=(value)=>'<option value="">Choose target</option>'+targets.map(t=>'<option value="'+e(t.id)+'" '+(t.id===value?'selected':'')+'>'+e(t.name)+'</option>').join('');
  const nodeOptions=value=>'<option value="">End path</option>'+definition.nodes.map(n=>'<option value="'+e(n.id)+'" '+(n.id===value?'selected':'')+'>'+e(n.label)+' ('+e(n.id)+')</option>').join('');
  const control=(name,label,value='',type='text')=>'<label>'+label+'<input data-field="'+name+'" type="'+type+'" value="'+e(value)+'"></label>';
  function draw(){
    const positions=new Map(definition.nodes.map((n,index)=>[n.id,{x:180+(index%2)*350,y:55+Math.floor(index/2)*150}])),height=Math.ceil(definition.nodes.length/2)*150+50;
    const edges=[];for(const n of definition.nodes)for(const [label,destination] of [['next',n.next],['fallback',n.otherwise],['yes',n.yes],['no',n.no],...Object.entries(n.options||{}),...(n.paths||[]).map((p,i)=>['split '+(i+1),p.next])])if(destination&&positions.has(destination))edges.push({from:n.id,to:destination,label});
    const svg='<svg class="flow-connections" viewBox="0 0 710 '+height+'" aria-hidden="true">'+edges.map(edge=>{const a=positions.get(edge.from),b=positions.get(edge.to);return '<path d="M '+a.x+' '+(a.y+32)+' C '+a.x+' '+(a.y+85)+', '+b.x+' '+(b.y-60)+', '+b.x+' '+(b.y-32)+'"/><text x="'+((a.x+b.x)/2+8)+'" y="'+((a.y+b.y)/2)+'">'+e(edge.label)+'</text>';}).join('')+'</svg>';
    document.getElementById('flow-map').innerHTML='<h3>Caller path</h3><label>Starts at<select id="flow-start">'+nodeOptions(definition.start)+'</select></label><div class="flow-canvas" style="height:'+height+'px">'+svg+definition.nodes.map(n=>{const p=positions.get(n.id);return '<button type="button" class="flow-node '+(n.id===selected?'selected ':'')+(trace.includes(n.id)?'traced':'')+'" data-node="'+e(n.id)+'" style="left:'+((p.x-130)/710*100)+'%;top:'+(p.y-32)+'px"><small>'+e(n.type)+'</small><strong>'+e(n.label)+'</strong><span>'+e(n.id)+'</span></button>';}).join('')+'</div>';
    document.getElementById('flow-start').disabled=!writable;document.getElementById('flow-start').onchange=event=>{definition.start=event.target.value;mark();};
    for(const button of root.querySelectorAll('[data-node]'))button.onclick=()=>{selected=button.dataset.node;draw();};
    const node=definition.nodes.find(n=>n.id===selected)||definition.nodes[0];selected=node.id;
    let html='<h3>'+e(node.type)+' settings</h3>'+control('label','Label',node.label);
    if(['play','menu','question','voicemail','hangup'].includes(node.type))html+='<label>Spoken text<textarea data-field="text" rows="4">'+e(node.text||'')+'</textarea></label><label>Audio prompt<select data-field="audio"><option value="">Computer voice</option>'+state.audio.filter(a=>!a.archived||a.id===node.audio).map(a=>'<option value="'+e(a.id)+'" '+(a.id===node.audio?'selected':'')+'>'+e(a.name)+'</option>').join('')+'</select></label>';
    if(node.type==='menu')html+='<label>Keypad paths<textarea id="node-menu-options" rows="5">'+e(Object.entries(node.options||{}).map(([digit,next])=>digit+' | '+next).join('\n'))+'</textarea></label><p>One digit and destination step ID per line, for example 1 | step2.</p>';
    if(node.type==='question')html+=control('key','Answer name',node.key||'answer')+'<label>Input mode<select data-field="mode"><option '+(node.mode==='keypad'?'selected':'')+'>keypad</option><option '+(node.mode==='speech'?'selected':'')+'>speech</option></select></label>';
    if(node.type==='branch')html+='<label>Field<input data-field="field" list="branch-fields" value="'+e(node.field||'zip')+'"><datalist id="branch-fields">'+[...state.fields,...definition.nodes.filter(n=>n.type==='question').map(n=>'answer.'+(n.key||'answer'))].map(field=>'<option>'+e(field)+'</option>').join('')+'</datalist></label><label>Comparison<select data-field="operator">'+['equals','not-equals','contains','in-list','not-in-list','present'].map(v=>'<option '+(node.operator===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'+control('value','Value or list ID',node.value||'')+'<p>Lists: '+listState.lists.map(l=>e(l.name)+' = '+e(l.id)).join(' · ')+'</p><label>If yes<select data-field="yes">'+nodeOptions(node.yes)+'</select></label><label>If no<select data-field="no">'+nodeOptions(node.no)+'</select></label>';
    if(node.type==='split')html+='<label>Weighted paths<textarea id="node-split-paths" rows="5">'+e((node.paths||[]).map(p=>p.weight+' | '+p.next).join('\n'))+'</textarea></label><p>One weight (1–100) and destination step ID per line. A stable caller/seed keeps a test repeatable.</p>';
    if(node.type==='group')html+='<label>Target group<select data-field="group"><option value="">Choose group</option>'+listState.groups.map(g=>'<option value="'+e(g.id)+'" '+(g.id===node.group?'selected':'')+'>'+e(g.name)+'</option>').join('')+'</select></label><p>Group order, eligibility and shared caps are evaluated at this step.</p>';
    if(node.type==='target')html+='<label>Destination<select data-field="target">'+targetsOptions(node.target)+'</select></label>';
    if(node.type==='webhook')html+=control('url','Webhook HTTPS URL',node.url||'')+'<label>Saved login<select data-field="login"><option value="">No login</option>'+logins.map(l=>'<option value="'+e(l.id)+'" '+(l.id===node.login?'selected':'')+'>'+e(l.name)+'</option>').join('')+'</select></label><p>Saved as an external action. Simulation never sends this request.</p>';
    if(node.type==='profile')html+='<p>Caller-profile enrichment is an external action. Supply profile context for simulation; no provider is queried.</p>';
    if(!['hangup','voicemail','branch','split'].includes(node.type))html+='<label>Next step<select data-field="next">'+nodeOptions(node.next)+'</select></label>';
    if(['menu','question','target','group'].includes(node.type))html+='<label>Fallback step<select data-field="otherwise">'+nodeOptions(node.otherwise)+'</select></label>';
    if(writable)html+='<button type="button" id="remove-flow-step">Remove step</button>';
    const editor=document.getElementById('flow-step-editor');editor.innerHTML=html;
    for(const input of editor.querySelectorAll('[data-field]')){input.disabled=!writable;input.onchange=()=>{node[input.dataset.field]=input.value;mark();draw();};}
    const menu=document.getElementById('node-menu-options');if(menu){menu.disabled=!writable;menu.onchange=()=>{node.options=Object.fromEntries(menu.value.split(/\r?\n/).filter(v=>v.trim()).map(line=>line.split('|').map(v=>v.trim())));mark();draw();};}
    const split=document.getElementById('node-split-paths');if(split){split.disabled=!writable;split.onchange=()=>{node.paths=split.value.split(/\r?\n/).filter(v=>v.trim()).map(line=>{const [weight,next]=line.split('|').map(v=>v.trim());return {weight:Number(weight),next};});mark();draw();};}
    document.getElementById('remove-flow-step')?.addEventListener('click',()=>{if(definition.nodes.length===1){status.textContent='A flow needs at least one step.';return;}definition.nodes=definition.nodes.filter(n=>n.id!==node.id);if(definition.start===node.id)definition.start=definition.nodes[0].id;selected=definition.start;mark();draw();});
    document.getElementById('flow-inputs').innerHTML=definition.nodes.filter(n=>['menu','question'].includes(n.type)).map(n=>'<label>'+e(n.label)+' — simulated input<input data-simulation-step="'+e(n.id)+'"></label>').join('');
  }
  const versions=()=>{document.getElementById('flow-versions').innerHTML=state.versions.filter(v=>v.flow===flow.id).map(v=>'<p>'+e(v.created)+' '+(writable?'<button type="button" data-version="'+e(v.id)+'">Restore as new version</button>':'')+'</p>').join('');for(const button of root.querySelectorAll('[data-version]'))button.onclick=async()=>{try{await request('flows/restore',{id:flow.id,revision:button.dataset.version,expectedRevision:flow.revision});await renderFlows({request,escape:e,session,form,field,select});}catch(error){status.textContent=error.message;}};};
  draw();versions();document.getElementById('flow-name').oninput=mark;
  document.getElementById('add-flow-step')?.addEventListener('click',()=>{if(definition.nodes.length>=100)return;const type=document.getElementById('add-flow-type').value,id='step'+crypto.randomUUID().slice(0,8);definition.nodes.push({id,type,label:type,next:null,...(type==='menu'?{options:{}}:{}),...(type==='branch'?{field:'zip',operator:'equals',value:''}:{}),...(type==='split'?{paths:[]}:{}),...(type==='question'?{key:'answer',mode:'keypad'}:{})});selected=id;mark();draw();});
  document.getElementById('save-call-flow')?.addEventListener('click',async()=>{try{await request('flows/save',{id:flow.id,name:document.getElementById('flow-name').value,definition,expectedRevision:flow.revision});await renderFlows({request,escape:e,session,form,field,select});status.textContent='Flow version saved.';}catch(error){status.textContent=error.message;}});
  document.getElementById('simulate-call-flow').addEventListener('submit',async event=>{event.preventDefault();event.stopPropagation();try{if(dirty)throw Error('Save your changes before simulating.');const context=Object.fromEntries(new FormData(event.currentTarget));context.inputs=Object.fromEntries([...root.querySelectorAll('[data-simulation-step]')].map(el=>[el.dataset.simulationStep,el.value]));const result=await request('flows/simulate',{id:flow.id,context});trace=result.trace.map(s=>s.step);document.getElementById('flow-simulation-result').innerHTML='<h3>'+e(result.terminal)+'</h3><p>'+e(result.next?.destination||'No phone selected')+'</p><ol>'+result.trace.map(step=>'<li>'+e(step.label)+' · '+e(step.type)+(step.externalAction?' · '+e(step.externalAction):'')+'</li>').join('')+'</ol>';draw();}catch(error){status.textContent=error.message;}});
  document.getElementById('attach-call-flow').addEventListener('submit',async event=>{event.preventDefault();event.stopPropagation();try{await request('flows/attach',{flow:flow.id,site:new FormData(event.currentTarget).get('site')});status.textContent='Flow attached to the tracking site for local simulation.';}catch(error){status.textContent=error.message;}});
  document.getElementById('export-flow').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({name:document.getElementById('flow-name').value,...definition},null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='ringonyx-flow.json';a.click();URL.revokeObjectURL(url);};
  return true;
}
