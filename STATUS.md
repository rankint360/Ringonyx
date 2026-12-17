# Ringonyx build status

Latest checkpoint: 2026-12-16 - all 140 local tests pass. Added Twilio interactive/media flows, mixed barrier batches, consented private voicemail and explicit Telnyx pre-bridge cross-buyer reassignment. Configuration/live testing remain deferred; remaining carrier/graph limits are recorded.

2026-12-14 application continuation adds paginated/time-zone-aware audit and opt-in retention, buyer bid connection editor with exact-host saved-login selection, expanded pixel tokens/custom business keys, mapped migration previews/atomic import/history with source-ID replay guards, opt-in customer call/invoice notifications, session last-active/current-device metadata, and basic signed Telnyx voice with durable expiring commands and bridge-time settlement. All 37 automated tests passed after the session-metadata follow-up. Local browser checks confirmed migration mapping/commit, disabled bidder connection save, notification defaults, audit controls and unconfigured telephony. No production settings, live provider verification or CallVane spending occurred. Full parity is still incomplete.

2026-12-13 Telnyx messaging continuation adds authenticated inbound SMS/MMS-metadata intake at /webhooks/telnyx/messages, raw-body Ed25519 verification with five-minute timestamp tolerance, exact workspace/profile binding, event/message duplicate/conflict protection and inbox refresh/status. It requires explicitly enabled native carrier credentials plus inboundMessaging/publicKey/messagingProfileId; existing production configuration remains unchanged. Outbound SMS, automatic forwarding, media downloads, Telnyx voice/purchase/port execution remain open. Thirty-two local tests passed, with signed fixtures only and no outbound job or provider request.

2026-12-13 routing/scheduling continuation adds reusable versioned routing rules with shared number bindings, eligibility-aware sticky callers, priority/weighted choice, round robin, price and recorded-earnings ranking, attempt limits, reversible pause/archive and local phone/voicemail/message fallbacks. Nested target groups enforce up to eight levels, reject cycles, reserve ancestor capacity and retain hierarchy/config evidence. Adds opt-in per-customer weekly/monthly invoice schedules and publisher manual-statement schedules using closed settled-period cutoffs and IANA time zones, with duplicate-run protection and no transfers or automatic emails. Thirty-one tests passed; local browser save/reopen confirmed routing and disabled schedule preferences. No CallVane changes or spending occurred. Full parity remains incomplete.

2026-12-13 buyer/developer/protection continuation adds direct-number buyer reservations and exactly-once settlement with contract minimum/repeat snapshots, capacity/budget gates, ordinary call-to-buyer-invoice links and report deduplication. Signed Twilio callbacks support these basic buyer routes; complex live graphs/groups fail closed. Adds explicit blocked outcomes and pre-dial local screening, configurable call-spike press-1 challenges with replay protection and reservation release, graph target-group steps with site hours/ZIP gates, expired import-preview payload cleanup, expanded scoped REST keys and stateless HTTP MCP resource reads. Twenty-eight automated tests passed; developer/protection pages were checked locally. No source account changes, spending, live provider calls or production configuration changes occurred. Full application/visual parity remains incomplete.

2026-12-13 application continuation adds atomic tenant/buyer/forward setup projects and number-resume flow, customer contacts, pricing/duplicate-call terms snapshotted at call start, bulk call annotations, normalized block-list import, three-level reports with reordered columns/saved views/CSV, filtered audit, expanded team roles with server enforcement and session revocation, number grouping/bulk quarantine, bidding diagnostics/counters, explicit AI place results and verified booking rates, printable invoices, manual payout statements/receipts, installable PWA and encrypted native Web Push, and portal image/sender/domain-proof branding. Twenty-six tests passed, plus local browser checks for guided setup, saved report grouping, numbers, bidding, phone app, branding, invoices/payouts and overview. No CallVane spend or saved source mutations. Provider execution and other application gaps remain listed in CALLVANE_PARITY.md; full parity is not claimed.

2026-12-13 group follow-up adds ordered, round-robin, deterministic weighted and ring-all local target-group decisions; shared hourly/daily/weekly/monthly/total/concurrent limits with pending reservations; live propagation to explicitly attached sites; member order/weights editing; reversible group detachment; and immutable group/flow decision evidence on staff call details. Twenty automated tests passed, including two-site group reservation/release/propagation and original flow-version evidence. Browser checks confirmed saving/reopening a round-robin group with shared concurrency. Existing pre-upgrade copied group attachments require explicit reattachment to activate the new binding. Advanced live carrier execution remains pending.

2026-12-13 continuation adds versioned call-flow graphs and editor (greeting/menu/question/branch/list/split/target/webhook/profile/voicemail/hangup steps), immutable simulation traces, restore conflicts, site attachment and a scoped reusable audio library. Adds local US/Canada screening with risk-list archive/restore, site overrides, 50,000-number bulk checks, CSV export and a 100-number scoped developer endpoint; a no-match result explicitly excludes external risk data. Adds personal email event preferences and daily/weekly 8 AM workspace-time-zone digests through the existing durable queue, including delivery-only worker scheduling. Developer keys now have shared 600/minute counters. Recording retention supports 730 days and no automatic expiry. Nineteen tests passed, including flow paths/versions/fallback/loops/audio, screening/API scoping, DST digest periods/deduplication, rate limits and retention. Local browser checks confirmed flow creation/simulation, preference save, local risk-list persistence and flagged lookup. No CallVane spend or source mutations occurred. Full parity is still incomplete; CALLVANE_PARITY.md lists remaining application code and provider execution work.

2026-12-13 logged-in CallVane inspection and parity build adds reusable target registry/editing, per-day and overnight hours/holidays, per-period and concurrent limits with pending reservations, caller geography/tag/list eligibility, groups, 100,000-value list tools, reusable encrypted host-scoped logins, GET/POST event pixels, workspace search, live local monitoring, dial/pool/AI diagnostics, pool event counters and staged CSV call-history imports without new charges. Detailed page evidence and remaining gaps are in CALLVANE_PARITY.md. All fifteen automated tests passed, with local browser checks for target/list/pixel persistence, search, import mapping and diagnostic pages. Full feature/visual parity remains incomplete. No CallVane purchases, paid calls/lookups, upgrades, trial starts, or configuration changes were made. No production integration settings were edited.

Hostname fix validation: all 12 automated tests passed, including the two new routing checks, existing tenant/session isolation, signed carrier callbacks and workspace accounting tests. This does not verify the hosted deployment or Telnyx credentials.

2026-11-24 fixes the customer/public hostname boundary. In production, customer HTML routes on ringonyx.com and www.ringonyx.com redirect to the same path and query on app.ringonyx.com. Customer session/data APIs return 404 on the public domain. The marketing homepage, public tracking/intake/publisher/developer endpoints, health and carrier webhooks keep their routes. The app root redirects to /overview. Admin host restrictions remain in place. Optional RINGONYX_PUBLIC_HOST and RINGONYX_APP_HOST override the default hostnames. Two focused routing tests passed and server syntax passed. Hosted deployment checks remain pending.

2026-11-24 Telnyx adoption starts with a native US/Canada number inventory adapter under the existing carrier connection. It validates USD quotes using integer decimal conversion, filters approximate results and reuses the scoped search/result workflow. Purchase and live Telnyx voice execution remain pending. TELNYX.md records this boundary. No Telnyx key configured or live request sent.

2026-11-24 adds supervised startup through npm start. The optional RINGONYX_DELIVERY_WORKER_ENABLED=true starts a delivery-only worker alongside the web server with the same database and environment. Child exits stop the paired processes so Render can restart the service. The delivery-only worker does not run invoice scheduling, renewal or recording retention. Global dispatch remains independently controlled by RINGONYX_DELIVERY_ENABLED. Parser checks only; hosted operation awaits configuration.

2026-11-24 adds native Resend email delivery through the existing email provider. The service credential selects Resend or SendGrid while existing connections retain SendGrid behavior. See RESEND.md for the private credential shape and deferred setup. No messages sent or provider configuration performed.

2026-11-23 provider execution build adds native SendGrid email, Slack alerts, HubSpot lead upserts, JSON/form lead delivery, Twilio inventory and caller lookup, OpenAI transcription/analysis, and JSON/form buyer bids. Native result application is account scoped. Delivery batches run concurrently with lease fencing and bid timeouts. Visitor marketing context now includes page paths, UTMs and ad-click identifiers. Existing connections keep gateway mode. Configuration, regression execution and live verification are deferred. Remaining application work is explicitly listed in [BUILD_BACKLOG.md](BUILD_BACKLOG.md). All pending features are not yet complete.

Application follow-up on 2026-11-23 adds Workspace tools for subscription trials and plan requests, wallet accounting and usage, carrier operation requests, durable delivery and encrypted credentials, invoice schedules and lifecycle, payout preparation, audio upload/playback/retention, reviewed charge adjustments, and routing policies with target editing and version restore. Public registration enters a platform approval queue. Password recovery queues a single-use reset email. Reports support custom dates, saved views, and column selection.

The same build adds timed buyer auctions with rechecked eligibility and winning-bid settlement, plus request/result processing for transcription, model analysis, caller data, and booking confirmation. Transcript terms produce stored alerts and optional queued notifications. The optional job worker handles deadlines, maintenance, and delivery. Native transports now cover the subset listed above, with other providers still requiring application work.

Existing workspaces retain legacy access until an owner opts into a managed plan. Draft plan prices of $19 and $69 follow the supplied screenshots and require commercial confirmation before payment activation. Payment and carrier requests await signed adapter events. Native provider adapters, OAuth, live WebRTC/voice/AI execution, configuration, visual acceptance, and end-to-end provider testing remain deferred. The generic HTTPS outbox is implemented, with dispatch disabled by default.

Platform admin console manages workspace approval, user access, provider connection metadata and encrypted credentials, and the Twilio inbound voice switch. Admin routes require both the designated owner account and the configured admin hostname.

On 2026-11-23 the user confirmed Render domain verification and certificates for ringonyx.com, www.ringonyx.com, app.ringonyx.com, and admin.ringonyx.com. The user reached Platform administration through the admin domain, signed into the customer dashboard through app.ringonyx.com, saw the marketing homepage at ringonyx.com, and confirmed the www redirect to the root. The user also confirmed that the admin path tested outside the admin hostname returned an Unknown endpoint error. These are user-reported browser checks.

Update this file after each feature. Record changes and verification in [RECORD_REGISTER.md](RECORD_REGISTER.md).

Phase 2 local acceptance passed on 2026-11-11. Carrier integration and live acceptance remain deferred.

Phase 3 local billing passed integration tests and browser acceptance on 2026-11-12. External booking confirmation, invoice delivery, and payment processing remain deferred.

Phase 4 local network passed integration tests and browser acceptance on 2026-11-12. External buyer bids, live carrier routing, and payout transfers remain deferred.

Phase 5 local web lead intake, routing, and reporting passed integration tests and browser acceptance on 2026-11-12. External chat providers and buyer delivery endpoints remain deferred.

Phase 6 local analytics and conversation workflows passed integration tests and browser acceptance on 2026-11-12. Audio transcription, model-backed analysis, and live voice answering remain deferred.

Phase 7 local operations passed integration tests on 2026-11-12. Outbound delivery, platform sync, and hosted monitoring remain deferred.

Phase 8 local release preparation passed on 2026-11-12. The production-mode test restored a SQLite snapshot on a fresh server and verified account access and persisted records. The README covers staging, acceptance, recovery, and rollback.

| Phase | Step | Feature | Status |
|---|---|---|---|
| Foundation | 01 | Local server and persistent SQLite database | Implemented |
| Foundation | 02 | Operator dashboard and local key access | Implemented |
| Site rentals | 03 | Tracking-site and number mapping | Implemented |
| Site rentals | 04 | Renter directory | Implemented |
| Site rentals | 05 | Historical renter assignments and handoffs | Implemented |
| Calls | 06 | Inbound routing simulator | Implemented |
| Calls | 07 | Call completion and call log | Implemented |
| Billing | 08 | Idempotent per-call qualification and charge recording | Implemented |
| Site rentals | 09 | Renter portal with scoped call and charge history | Implemented |
| Foundation | 10 | Workspace sign-in, roles, and tenant isolation | Implemented and tested locally |
| Calls | 11 | Carrier number provisioning | Search requests, quoted inventory, purchase reservations, and signed activation events implemented. Native carrier adapter deferred |
| Calls | 12 | Live forwarding and authenticated carrier callbacks | Implemented locally; carrier acceptance pending |
| Calls | 13 | Number porting | Port request queue and signed completion processing implemented. Carrier submission deferred |
| Attribution | 14 | Dynamic number insertion | Local number pools, visitor leases, and embed script implemented; carrier-backed pools deferred |
| Attribution | 15 | Visitor and campaign attribution | Local source and campaign capture verified on simulated calls |
| Calls | 16 | IVR builder | Local keypad menus applied to call simulations; carrier execution deferred |
| Calls | 17 | Fallback and ring-tree routing | Target editor, revisions, hours/ZIPs, weighted/round-robin/ring-all simulations implemented. Carrier execution deferred |
| Calls | 18 | Recording and consent settings | Local consent, audio upload, scoped playback, byte ranges, and retention maintenance implemented. Carrier audio capture deferred |
| Calls | 19 | Browser callbacks | Local request queue and cancellation implemented; dialing deferred |
| Calls | 20 | Inbound SMS | Local simulated inbox implemented; carrier delivery deferred |
| Billing | 21 | Recurring and hybrid rent | Local monthly rate schedules and invoice generation implemented |
| Billing | 22 | Verified booking-based charges | Operator verification and signed booking-result processing implemented. Native booking adapter deferred |
| Billing | 23 | Invoice generation and delivery | Local schedules, due dates, voiding, and email jobs implemented. External delivery configuration deferred |
| Billing | 24 | Payment reconciliation and dispute adjustments | Local payment, credit, and dispute resolution implemented |
| Network | 25 | Buyer contracts and portal | Implemented locally |
| Network | 26 | Buyer coverage, caps and concurrency limits | Implemented for simulated calls |
| Network | 27 | Publisher offers and portal | Implemented locally |
| Network | 28 | Publisher payout ledger and statements | Accrual, statements, payout reservations, and delivery jobs implemented. Transfers deferred |
| Network | 29 | Buyer ping/post and live bidding | Local contracts and timed bid request/response auctions implemented. Native buyer adapters and live connections deferred |
| Network | 30 | Publisher-side ping/post | Local authenticated endpoints implemented |
| Network | 31 | Predictive routing | Local historical revenue ranking implemented |
| Network | 32 | Traffic quality and suppression rules | Duplicate reference protection, regional suppression, partner pauses, and routing decisions implemented locally |
| Leads | 33 | Web form lead intake | Local hosted intake and campaign attribution implemented |
| Leads | 34 | Chat lead intake | Local asynchronous chat message intake implemented |
| Leads | 35 | Validation and deduplication | Contact validation and site-scoped deduplication implemented |
| Leads | 36 | Direct-post lead delivery | Local buyer inbox delivery implemented |
| Leads | 37 | Ping/post lead delivery | Local price quotes and buyer inbox delivery implemented |
| Analytics | 38 | Transcription | Transcript entry, recording-based requests, and signed result storage implemented. Transcription provider adapter deferred |
| Analytics | 39 | AI summaries and qualification | Local rules and human review plus signed model-result, scoring, and transcript alert workflows implemented. Model provider adapter deferred |
| Analytics | 40 | Conversation coaching | Suggested and editable coaching notes implemented locally |
| Analytics | 41 | AI answering | Local response configuration and simulation implemented; live voice integration deferred |
| Analytics | 42 | Campaign and financial reports | Local campaign, renter invoice, and network settlement reporting implemented |
| Integrations | 43 | Signed outbound webhooks | Durable signed HTTPS jobs, attempts, retries, and replay/cancel controls implemented. Dispatch configuration deferred |
| Integrations | 44 | Ad conversion exports | Local conversion CSV implemented. Ad platform sync deferred |
| Integrations | 45 | CRM integration | Local contact CSV implemented. CRM sync deferred |
| Integrations | 46 | CSV migration | Local tracking site import implemented |
| Integrations | 47 | Scoped developer API | Local site and campaign read scopes implemented |
| Integrations | 48 | MCP access | Local read-only stdio bridge implemented |
| Operations | 49 | White-label portals | Local workspace name and accent implemented |
| Operations | 50 | Audit log | Recent successful authenticated changes logged |
| Operations | 51 | Health monitoring and backups | Local health endpoint and SQLite snapshot command implemented. Hosted monitoring deferred |
| Release | 51a | Marketing homepage, interactive call walkthrough, and Ringonyx brand assets | Implemented, including buyer fallback, campaign attribution, and settlement demos |
| Release | 52 | GitHub source publication | Phases 1–8 published to main |
| Release | 53 | Staging deployment | User confirmed Render deployment and health check. New changes await deployment verification |
| Release | 54 | Acceptance testing | User confirmed hosted simulated call through renter invoice. New UI and live provider acceptance deferred |
| Release | 55 | Public launch | Launch checks documented. Public rollout deferred |

The local slice covers a tracked call from simulated arrival through qualified charge and renter handoff. Live forwarding and customer-ready billing remain open.

Post-audit follow-up adds optional daily buyer budgets with pending bid reservations, saved network routing and settlement evidence, and renter call details linked to invoices. Live provider work and the remaining account, routing, and billing features are pending.

Operators can edit existing buyer budgets and see reserved and settled amounts for the current UTC call day.

Operators can record deposits against a buyer contract. The first deposit activates prepaid routing for that buyer, and later calls reserve or consume available credit. Payment collection remains pending.

Network operators can generate itemized buyer invoices, resolve disputes submitted from scoped buyer portals, and apply manual payments and credits. Payment collection remains pending.

Local follow-up includes single-use renter invitations and sign-in, guided setup for an existing tracking number, busy/no-answer/after-hours fallback simulations, publisher pauses based on a daily missed-call threshold, and per-record call and web lead evidence.

Added a dedicated renter-call record with qualification explanation and exact invoice-line navigation, a workspace activity timeline, and saved buyer exclusions and ranking evidence with configurable predictive trials. Earlier call completions and settlements lack event timestamps, and earlier routing audits retain their original evidence.

Render staging preparation adds configurable `RINGONYX_HOST`. Set it to `0.0.0.0` on Render. Hosted deployment and acceptance are pending.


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


## Screening owner-policy permission audit — 2026-12-15

Audited the new screening controls against workspace role projection. Added explicit server-side workspace-owner guards for gateway missing-evidence policy and platform-feed participation; projected internal owner roles used by workspace admins no longer satisfy these checks. The gateway-policy form uses workspaceRole precedence so admin/finance overlays do not expose an owner form. Other permitted setup work and read access are preserved.

All 66 automated tests passed. Extended signed-in role tests verify admin, manager, analyst, finance and publisher-manager accounts receive HTTP 403 for both policies while the actual owner succeeds. Gateway/feed regression tests also passed. No user roles, production settings, external requests or CallVane data/spending changed.


## Native Salesforce lead delivery and admin transport controls — 2026-12-15

Added modern Salesforce Lead upserts through a configured unique external-ID field, explicit contact-sharing permission and existing encrypted native transport. Owned form contacts are re-read from the database; delivery events require actual local delivery records. First-time answered signed-carrier callers receive a durable workspace-scoped admission and stable caller digest identity. Repeat/anonymous/simulator calls do not create extra first-caller jobs. Configuration supplies unknown-caller name/Company mappings; form messages are omitted unless separately enabled. Stable upsert identities preserve retries after uncertain responses and avoid capture/delivery duplicates for one lead.

Modern provider success/record/error/created fields must confirm the upsert before a workspace-scoped receipt is stored. `/settings/crm-delivery` shows confirmed records and job status without raw contacts or secrets. The administrator integration form now explicitly selects native versus signed-gateway transport and displays saved connection metadata; previously its missing transport input prevented native setup there. No credentials or connection settings were saved. CRM_DELIVERY.md documents scope, contracts and deferred setup.

All 68 automated tests passed, including native payload/consent/endpoint validation, authoritative contact data, lost-response retry identity, scoped receipts, a signed carrier-versus-simulator/first-repeat admission check and form queueing. Local browser checks confirmed CRM status and admin transport/state controls without errors. Provider HTTP was mocked; no CRM write, production configuration, live verification or CallVane action/spending occurred. OAuth refresh, two-way CRM sync, broader field mappings, cross-channel merging and HubSpot call engagements remain separate application work. Full parity remains incomplete.

## Consented Twilio recordings and private playback — 2026-12-15

Added a separately deferred native recording flag for supported sequential renter calls. A signed caller DTMF prompt records an immutable grant/decline before dialing. Declining continues unrecorded. Recorded attempts force a destination disclosure and press-one acceptance before bridging, even when the ordinary target does not require a whisper. Saved disclosure changes disable recording on subsequent legs. Signed per-attempt recording callbacks bind parent/account/RecordingSid and canonical provider URL, reject conflicting evidence and retain metadata without automatically downloading audio.

Call detail pages expose recording state and explicit private import/playback. Imports require accepted bridged final evidence, configured delivery and exact allowed hosts. Downloads pin public IPv4 DNS, enforce TLS, cap redirects/bytes and validate MP3 content. Basic credentials are sent only to the Twilio API origin, never redirected CDN hosts. Workspace/global storage caps, account isolation and retained deletion tombstones apply. Retention starts at the original call date, so late imports cannot restart it; expired metadata cannot revive deleted audio.

All 69 automated tests passed. Unit and signed local HTTP tests cover both-party consent, decline, immutable consent/metadata replay, invalid signatures and URLs, final bridge requirements, private-network rejection, redirect credential stripping, cached imports and retention expiry. Downloads were mocked; no real call, download, configuration, live verification or CallVane action/spending occurred. Advanced graphs/menus/groups/buyer switching, Telnyx recording and voicemail remain application gaps; full parity is incomplete. See TWILIO_RECORDINGS.md.


## Native HubSpot call engagements — 2026-12-15

Added an explicitly configured native HubSpot call-log service for signed-carrier calls. Workspace-owned terminal calls with a known caller create one durable workflow; simulator/anonymous/foreign calls do not. Stable workspace caller digests and per-call external keys drive separate unique-property contact and call upserts. Every stage has its own durable job/reference and receipt. Lost responses retry the same upsert identity or association, not a new record. Contact/call writes are followed by an idempotent association PUT and a separate GET verifying that exact contact relationship before completion.

Call properties use authoritative source, date, outcome, phones and milliseconds; queued spoofed fields, transcripts, recordings and profiles are excluded. Explicit contact sharing, portal ID, unique-property confirmation and mappings are required. Configuration fingerprints fence mid-workflow portal/mapping/token changes. `/settings/crm-delivery` displays stages and confirmed IDs without contact data/secrets. Form email upserts retain their existing separate behavior; automatic merging into pre-existing contacts by phone/email is not inferred.

All 70 automated tests passed. Mocked lost responses at all four stages, stable request identities, configuration changes, partial responses, tenant isolation, simulator exclusion and a signed local carrier queue are covered. No provider write, configuration, live verification or CallVane action/spending occurred. OAuth, two-way CRM sync and cross-channel merging remain open. HUBSPOT_CALL_LOG.md documents deferred setup and limits; full parity is incomplete.


## Twilio routing rules, nested sequential groups and DTMF menus — 2026-12-15

Extended the deferred sequential renter executor with independent rule/group/menu flags. Saved non-simultaneous routing rules now supply priority/weighted ordering, round robin, price/smart ordering, sticky choice, maximum attempts, rule timeouts and explicit phone fallback. Rule versions are snapshotted; changed/paused rules stop remaining legs. Current target constraints are rechecked. Final selected targets update sticky/history evidence. Existing renter billing terms remain the call-start snapshot.

Sequential priority/weighted/round-robin groups support nested eligibility and shared ancestor reservations. Rechecking acceptance temporarily excludes all of this call's own target/group reservations while retaining other calls. Fallback moves reservations to the next eligible hierarchy. Removed bindings/members and changed simultaneous groups stop further dialing. Plans are bounded to 100 distinct group destinations. Simultaneous ringing is not emulated by selecting one target.

Simple legacy DTMF menus now snapshot prompt/options per call, use signed nonce-bound callbacks and immutable answer receipts, retry invalid/empty input at most three times and then end unbilled. A valid selection precedes original renter/backups and the existing two-party recording consent. Menus combined with groups/rules/graphs remain unsupported. Call details display prompt choices and attempts.

Added signed parent ending intake with immutable identity/duration evidence, a two-minute grace period for reordered final dial callbacks and six-hour abandoned-session cleanup. Parent-call duration never qualifies talk time or a charge. Late carrier evidence after cleanup is rejected for review rather than silently rebilling. A worker is required for cleanup. TWILIO_SEQUENTIAL.md documents the flags, status callback and remaining scope.

All 71 automated tests passed. Expanded signed HTTP tests cover rule timeout/attempt limits/fallback/revision changes/pauses, nested capacity across numbers, self-reservation acceptance, fallback hierarchy movement, simultaneous rejection, menu signatures/snapshots/replay/retry exhaustion and reordered parent completion. Unit tests cover abandoned prompts, expiry and parent-versus-dial duration. No real call, provider request, configuration/live verification or CallVane action/spending occurred. Advanced graph/media execution, simultaneous calling, buyer switching and Telnyx advanced routes remain open; full parity is incomplete.


## Private MMS upload library and temporary carrier links — 2026-12-15

Added `/messages/uploads` with direct private uploads, authenticated downloads, signature-derived image/audio/MP4/PDF types, canonical base64 validation, 3 MB/file, workspace/global storage caps, duplicate reuse and hourly upload limits. Files expire after seven days. No upload becomes public automatically. Explicit sharing consent issues a 256-bit bearer URL for 72 hours; the public HTTPS media origin must be separately configured. Share links are omitted from ordinary library reads and can be revoked or removed without waiting for a worker.

Public retrieval supports GET/HEAD with no-store, attachment disposition, nosniff and sandbox headers. Origin configuration changes fence old shares. MMS quote and pre-dispatch checks reject expired/revoked/deleted/foreign library links, alongside the independent native MMS host allowlist. Existing queued messages can be canceled to release reservations; revocation cannot recall carrier-cached bytes. Files are signature-checked, not scanned or transcoded. A copy with less than 72 hours remaining must be uploaded again before sharing.

All 73 automated tests passed. New tests cover role/workspace isolation, unsupported content, canonical large payloads, duplicate reuse, consent, revocation/deletion, retention, temporary public versus authenticated HTTP access and actual outbound pre-dispatch denial after link revocation. Local browser inspection confirmed the upload library and HubSpot CRM stages render with sharing disabled while unconfigured and no browser errors. No real file was shared, no provider request, production configuration, live verification or CallVane action/spending occurred. Transcoding and automatic attachment forwarding remain open. MESSAGE_UPLOADS.md documents configuration and limits; full parity is incomplete.


## Authorized automatic MMS attachment forwarding — 2026-12-15

Added owner-only per-number authorization for forwarding future signed-native inbound attachments to the saved external US/Canada recipient. Separate consent covers temporary public bearer links, recipient disclosure, a maximum MMS price and a conservative UTC daily attempted-cost cap. Authorization revisions/cutoffs/actor/time are retained. Number/recipient changes, opt-outs, quarantine, loops, missing media and unsupported attachment counts fail closed. Existing plain-text forwarding remains separate when attachment forwarding is not authorized.

A bounded worker claims durable jobs, downloads one to three attachments through the existing pinned allowlisted private downloader, copies supported bounded bytes into the upload library, prepares expiring links and queues one ordinary wallet-reserved MMS. Original message identity deduplicates retries. The worker rechecks authorization after every asynchronous download and before sharing/queueing. Disabling or replacing authorization cancels pending preparation and unsubmitted sends, releases those holds and fences later dispatch. Carrier-accepted work is not recalled or refunded automatically. Failed current jobs can be explicitly retried; old revisions cannot silently reactivate.

The outbox now exposes recipient-specific owner controls, caps, authorization history, stage/error history and retry controls. Native messaging, media downloads, public media origin, approved hosts and global delivery remain unconfigured/deferred. Existing temporary links retain their own expiry unless explicitly revoked in the upload library.

All 75 automated tests passed. Tests cover one-time media preparation/queueing, actual native MMS payload and wallet settlement through mocked HTTP, daily price limits, cancel/release, stale authorization denial, recipient/workspace/role boundaries, too many attachments and revocation during an in-flight download before any later sharing. Server role tests deny all non-owner overlays. Local browser inspection confirmed controls default off and no errors; no preference was saved. No real attachment was shared/forwarded, no provider request, production configuration, live verification or CallVane action/spending occurred. Transcoding and other documented application gaps remain open; full parity is incomplete. See ATTACHMENT_FORWARDING.md.


## Expanded read-only Ringba discovery and nested migration fields — 2026-12-15

Expanded source discovery to accounts, campaigns, numbers, targets, buyers, publishers and one campaign's details/routes/settings using fixed documented GET paths. Arbitrary URLs/actions are rejected. Source tokens remain request-only; redirects are refused, responses are bounded to 2 MB / 5,000 objects, concurrency is limited and per-process owner rate limits apply. A result explicitly represents one response, not an inferred complete paginated export.

The migration page offers collection selection, raw JSON review/download and explicit replacement of that collection in the editable export. Mapping/preview/commit remain separate; discovery creates no local resources, charges or carrier requests. Nested own scalar paths such as instructions.number are available in field mapping with bounded depth and prototype traversal rejection. Actual workspace-owner checks now protect migration mutations/discovery from projected admin-owner roles.

All 77 automated tests passed. New coverage checks all seven exact GET paths, token/header handling, role/enablement/host/identifier guards, response limits/invalid JSON/rate limits, nested field mapping and inherited/prototype denial. Existing atomic paused import/replay/accounting tests pass. Local browser inspection confirmed the collection controls with no errors; no token was entered or request submitted. No source/provider request, production configuration, live verification or CallVane action/spending occurred. Pagination/export-job collection, unsupported graph/group object migration and remote recording imports remain separate gaps. See RINGBA_DISCOVERY.md; full parity is incomplete.


## Private historical recording imports — 2026-12-16

Added explicit per-call recording import authorization, durable bounded worker jobs, private MP3/WAV downloads and playback for CSV-imported historical calls. Source URLs remain authoritative import metadata and their tokens never appear in status responses. Downloads require separate enablement/delivery switches and exact hosts, pin public IPv4 DNS on every hop, refuse URL credentials/fragments/nonstandard ports, bound redirects/time/bytes and validate supported MIME/signature pairs. Provider authorization headers are never forwarded or invented.

Imports retain original-call-date recording retention, workspace/global audio storage caps and deletion tombstones. Changed source hashes, expired calls and deleted retained files cannot silently revive. Failed jobs expose bounded retry; cancel revokes an active lease and prevents a downloaded response from being stored. Reauthorization requires fresh consent and retains actor/decision history. Call detail pages expose authorization, job state, cancel/retry/reauthorization, refresh and existing authenticated private playback. These imports create no new charges, invoices, conversions or delivery events.

All 81 automated tests passed. New coverage includes consent/tenant/role guards, private-network rejection, redirect fencing, source conflicts, original-date expiry, in-flight expiry/cancellation, reauthorization receipts and signed-in HTTP controls with configuration disabled. Downloads were mocked; no real audio was fetched, no provider request, production configuration, live verification or CallVane action/spending occurred. MP3/WAV public or signed URLs are supported; authenticated-provider-specific protocols and other documented application gaps remain open. See RECORDING_IMPORTS.md. Full parity is incomplete.


## Explicit private MMS transcoding — 2026-12-16

Added private conversion profiles for static JPEG images, mono MP3 audio clips (first 30 seconds) and small MP4 clips (first 15 seconds). Lossy conversion and clip trimming require explicit consent. Converted bytes become separate private upload objects; originals are retained. Nothing is shared, forwarded or sent by conversion. Valid completed copies are reused on retry. The upload library now exposes profile descriptions, disabled/unconfigured runtime state and conversion history.

The FFmpeg adapter uses a configured absolute executable, fixed argument arrays without a shell, file-only input protocols, disabled MOV external references, metadata stripping, single-thread settings, per-allocation limits, 20-second subprocess deadlines and a 300 KB accepted-output cap. Image retries use three bounded size/quality profiles. Temporary directories are generated privately and resolved within the intended temp root before recursive cleanup. One shared SQLite lease prevents concurrent conversions; ten attempts/hour/workspace, source-deletion checks, type/signature checks and ordinary upload quotas apply. Codec subprocesses receive no application secrets in their environment.

All 85 automated tests passed. New tests cover consent/role/workspace boundaries, matching profiles, trim limits, typed private outputs, separate copies, cached replay, global concurrency, deletion during processing, oversized/invalid output and temp cleanup. Codec execution was mocked because FFmpeg is not installed/configured here; actual codec decoding and carrier compatibility remain deferred verification. No runtime/configuration was installed or enabled, no public file was created, no provider request or CallVane action/spending occurred. Full parity remains incomplete. See MESSAGE_TRANSCODING.md.


## Signed carrier leg timings and dial insights — 2026-12-16

Added signed per-attempt Twilio child-leg progress callbacks for supported sequential routes. Number TwiML requests initiated/ringing/answered/completed events. Intake validates parent/destination/child/account/source identity, bounded sequence numbers and UTC carrier timestamps, retains immutable sequence receipts and accepts out-of-order arrival. Observed child identities also fence target acceptance and final Dial callbacks, preventing a different child from later claiming the attempt.

Call details and dial insights show provider setup/ringing timestamps, destination pickup, accepted bridging and actual attempt outcomes separately from simulation evidence. Missing evidence stays unknown; contradictory timing order is flagged and excluded from averages. Destination pickup can include a whisper and does not prove bridging. Progress events never complete a call or create a charge; signed final Dial evidence remains authoritative. Reports show at most 5,000 latest native attempts and filter by original call date. CSV exports retain both simulated/native fields without inventing missing values. Internal callback tokens are omitted from read responses.

All 86 automated tests passed. New unit and signed HTTP coverage checks reordered events, immutable replay, wrong signatures/parents/destinations, child reuse and final child mismatch, timestamp/sequence bounds, workspace isolation, missing/conflicting timing, and zero billing from pickup/progress alone. No real call, provider request, production configuration, live verification or CallVane action/spending occurred. Basic legacy/Telnyx progress collection and other documented application gaps remain open. See CARRIER_TIMINGS.md; full parity is incomplete.


## Telnyx call-spike caller challenges — 2026-12-16

Added signed press-one caller challenges to the basic Telnyx inbound adapter. Spike thresholds now count both supported carriers. Required protection queues answer/gather before any transfer, validates the parent/session, private challenge nonce and durable command submission, accepts only final valid digit 1, fences contradictory replay, and blocks timeout/unsupported runtime paths. Challenge progress never creates charges. Final settlement still requires authoritative bridged talk time; unpassed challenges cannot qualify. Routing eligibility is rechecked before transfer dispatch, with a hangup queued when eligibility is lost. Manual stop cancels queued gather commands too. Telephony settings display recent challenge states without exposing nonce tokens.

All 86 automated tests passed, followed by focused signed HTTP checks for unavailable runtime voice configuration. Added assertions for premature gather callbacks, wrong challenge identity, pre-approval bridging, duplicate/conflicting final decisions, failed digits, expiry, private read responses and zero additional charges. Provider execution was not performed. RINGONYX_TELNYX_CHALLENGE_ENABLED and native credential gatherVoice remain unconfigured; production settings, live verification and CallVane spending remain untouched. Advanced Telnyx routing/recording and other application gaps remain open. Full parity is incomplete. See TELNYX_CHALLENGES.md.


## Complete local migration mapping traversal — 2026-12-16

Added owner-only cursor pagination for source-to-local mapping history, namespace/object filters and a streamed full CSV export. The mapping UI can load every matching row beyond the former 1,000-row recent list and export the same filters. Pages retain the initial row-ID ceiling, preventing concurrent imports from entering an in-progress traversal. Cursors bind workspace/filter identity, validate bounds and return no fingerprints or raw source payloads. Exports fetch batches of 250 rows and use the existing backpressure/disconnect-safe, spreadsheet-formula-safe CSV stream. Legacy migration reads remain bounded for compatibility. Actual workspace-owner checks now also cover the legacy migration read endpoint.

The full suite remains 86 tests. Extended migration coverage traverses 1,005 mappings, checks stable snapshots during concurrent imports, rejects changed filters/workspace cursors/malformed cursors/invalid page sizes, and exports all matching rows without foreign namespaces or internal fingerprints. Source Ringba pagination/export jobs, graph/group migration and other known gaps remain open; this is local history traversal, not a claim of complete source discovery. No configuration, live verification, source token, CallVane action or spending occurred.


## Mapped nested target-group migration — 2026-12-16

Added an explicit `groups` collection to the offline migration mapper. Source-ID member/child arrays, priority/round-robin/weighted/ring-all strategies and bounded source-ID weights are normalized in previews. Missing references, duplicate/ambiguous references, unsupported strategies, cycles and more than eight new hierarchy levels are rejected. Commit creates empty groups first, then resolves owned target/group IDs and saves the hierarchy inside the existing atomic transaction; existing hierarchy constraints are rechecked on commit. Imported groups are unattached and imported targets remain paused. Source fingerprints guard replay/conflicts, and replay does not rewrite locally edited groups. Earlier persisted previews without a groups collection remain supported.

Extended the migration test with out-of-order parent/child imports, weights, replay, missing references, cycle rejection and changed-source conflicts. No sites were attached, carrier jobs created or charges added. Full graph/flow migration, source API pagination/export jobs and broader parity remain open. This adds reviewed offline group import, not automatic interpretation of arbitrary vendor group payloads. Configuration, live verification and CallVane actions/spending remain deferred.


## Explicit offline flow-graph migration — 2026-12-16

Added mapped `flows` exports with explicit Ringonyx definitions. Preview reuses the flow validator with source-reference checks; commit resolves source target/group IDs to owned local IDs and creates versioned unattached flows atomically. Menu/question/branch/split/target/group/terminal nodes retain normalized behavior; webhook/profile nodes retain their existing unexecuted simulation semantics. Duplicate IDs, unsupported nodes, unknown edges and missing source references fail preview. Source audio, saved-login and value-list references are rejected for later local configuration rather than guessed or silently rebound. Existing source fingerprints prevent changed replay, and unchanged imports reuse the original local flow without rewriting edits.

All 86 automated tests passed, including menu/group/target mapping, versioned replay, foreign source-audio rejection and broken edges. No flow was attached, source setting changed, external action executed, carrier job created or money spent. Automatic vendor-schema graph interpretation and live graph media/webhook/profile execution remain open. Configuration/live verification remain deferred; full parity is incomplete.


## Explicit Google Ads conversion adjustments — 2026-12-16

Added owner-approved Google Ads retractions and reduced-value restatements for confirmed original uploads with retained destination proof. Native original receipts now retain the submitted endpoint/action/order identity; legacy receipts without proof cannot be guessed into this workflow. Requests require an explicit reason, consent and replay reference, use one unresolved adjustment per original conversion, preserve stable order/time identity across retries, and reject changed customer/version/action destinations before any HTTP request. Retraction prevents further adjustments in this workflow. Local call outcomes, charges, invoices and wallets are never changed by ad adjustments.

Added a scoped adjustment ledger, durable native-only delivery, exact Google result matching including adjustment type/time/action/order, partial-failure rejection, acknowledgement history and pre-submission-only cancellation. The ad-conversions page exposes an owner form, state/reason history and cancellation of never-submitted jobs. Failed or uncertain submissions use ordinary durable delivery retry/review; no success is inferred from HTTP 200. Meta retractions/enhancement and OAuth remain outside this adapter.

Two focused tests pass for owner/consent/tenant/proof/value bounds, duplicate/conflicting references, sequential restatement/retraction, cancellation guards, partial failures, exact response identities, changed-destination fencing, stable retry bodies and reporting/accounting separation. All 88 automated tests passed. All provider HTTP responses were mocked. No configuration, production provider request, live verification, CallVane action or spending occurred. Full parity remains incomplete.


## Existing Stripe Standard-account OAuth — 2026-12-16

Added the explicit existing-account connection option alongside Standard-account creation/onboarding. Owner-bound random OAuth state is stored only as a hash, expires after ten minutes, binds trusted origin/client/key/mode configuration, and is superseded by a fresh authorization. Authorization code exchange is claimed once; lost/failed exchange responses are marked uncertain and are never automatically posted again. Successful grant identity/scope/mode is retained without access/refresh tokens or authorization codes. Canonical GET recovery reuses only the authorized connected account ID. Only exact US/Canada Standard accounts can bind, and a connected account cannot be attached to another workspace or silently replace the workspace merchant.

OAuth-created local bindings do not require invented source-account metadata or modify existing merchant metadata. Existing checkout/refund/reconciliation code uses the retained platform key and exact account identity. Callback URLs clear code/state with a no-store, no-referrer redirect after success/denial. The customer-payments page adds explicit authorization consent, deferred configuration state and bounded attempt history. Deauthorization disables operations, and late account-updated callbacks cannot silently reverse revocation; explicit canonical reconciliation or fresh same-account OAuth is required.

Three new tests cover owner/workspace/actor isolation, expired/superseded/configuration-changed states, denied/wrong-scope/wrong-mode grants, lost exchange responses, canonical GET recovery without repeated exchange, cross-workspace account reuse, token/code non-storage and revocation/reconnection. All 91 automated tests passed, including five focused merchant tests. Same-timestamp adjustment and OAuth history now retain insertion order. Provider responses were mocked. RINGONYX_STRIPE_CONNECT_CLIENT_ID, redirect registration and live verification remain deferred. No external authorization, account creation, payment, production setting or CallVane action/spending occurred. Chargebacks and other documented application gaps remain open; full parity is incomplete.


## Full-period AI insights — 2026-12-16

Replaced the latest-100-processing-request limitation on `/insights` with workspace-scoped SQLite reporting across every call in the selected local-date period. Latest completed analysis per call is selected by completion/create/insertion order; later failures, unrelated transcription jobs, malformed JSON and cross-workspace request rows cannot override it. Intent/score and explicitly supplied place aggregates deduplicate per call. Verified booking rates use distinct booked calls across the full filtered call set, retain original renter assignments and stored destination evidence, and never count AI booking suggestions as verified.

Added 100-row conversation-evidence pages and full streamed CSV exports for evidence, intents, places, tenants and destinations. Group previews disclose their top-250 limit and total group count; exports contain all groups. Workspace time zones and real-calendar from/through dates apply. Date boundaries are converted once to UTC ranges, using an indexed call-period filter rather than formatting every call. Signed-in HTTP checks cover report/CSV endpoints and owner payment/advertising state reads. The new page avoids fetching the old bounded diagnostics/call arrays, includes request-race guards, and keeps all user content escaped. Existing bounded processing-history views remain unchanged.

A new 1,205-call test covers traversal/export beyond prior limits, latest-completed selection, malformed-result exclusion, explicit-place deduplication, truncated group disclosure, workspace isolation, local date boundaries, duplicate/wrong-account booking rows and invalid filters. All 92 automated tests passed. No analysis provider request, new AI processing, configuration, live verification or CallVane action/spending occurred. Production-scale load and exact source graphics remain deferred/open; full parity is incomplete.


## Merchant chargeback intake and text evidence — 2026-12-16

Added signed connected-account dispute notice intake, a separate notice log and owner-only canonical dispute/charge reconciliation. Notifications never overwrite canonical state. Canonical reads verify exact merchant/mode/currency/charge/payment-intent/amount and link only matching Ringonyx customer checkouts. Foreign or unrelated payments cannot receive evidence through this workflow. These dispute records do not silently reopen invoices, refund customers, reverse call charges or change wallets.

Added immutable local text-evidence reviews, explicit stage-versus-bank-submit choices, authority/fee acknowledgement, atomic one-time dispatch claims and exact provider receipt checks. Dispatch re-reads canonical state and refuses changed snapshots, expired deadlines, ineligible states and specialized compliance evidence. Unknown POST outcomes remain uncertain and are never posted again by this operation; canonical request metadata/evidence/submission counts can recover an exact acknowledgement. Only unsubmitted local drafts can be canceled. Customer payments now shows disputes, current evidence, review forms and operation history/recovery.

Three new mocked dispute tests cover notice/canonical separation, payment/workspace/role boundaries, text-field validation, review/deduplication, staging/submission, changed snapshots, deadline/compliance guards, lost-response recovery and no duplicate POST. The existing signed merchant webhook test also checks dispute callback routing. All 95 automated tests passed. File evidence, specialized evidence programs, automatic bank-loss invoice decisions and platform-wallet/subscription chargebacks remain separate open work. No provider submission, payment, fee, configuration, live verification or CallVane action/spending occurred. Full parity remains incomplete.


## Private merchant dispute file evidence — 2026-12-16

Added owner-authorized PDF/JPEG/PNG transfers from the private upload library to Stripe dispute-evidence storage, without public file links. Local preparation retains source hash/size/type, merchant/mode, actor and replay reference. Upload claims once, checks configuration before claiming, rechecks source bytes, and never repeats an attempted POST. Verification reads the exact provider file and privately downloads bounded bytes to compare the original SHA-256 digest. Purpose, generated filename, size/type, exact content URL and expiry must match. Unknown uploads require a known file ID for canonical recovery; no source bytes or provider tokens enter status responses.

Added verified-receipt selection for all nine supported file-evidence fields. Only the same workspace/merchant's verified unexpired receipts can be mapped into immutable dispute reviews. Authorization is checked again before dispute dispatch. Local revocation prevents future use and in-flight verification, while making no false claim that a previously uploaded Stripe copy or bank submission was deleted. Original-upload expiry/deletion does not remove an already transferred provider copy; provider retention is explicitly consented. Customer payments includes private source selection, two-step upload, receipt verification/recovery, revocation and file field selectors.

Three new file-lifecycle tests and a dispute attachment test cover role/tenant/merchant boundaries, consent, disabled preflight without burning an intent, exact content verification, lost responses without duplicate POST, expiry, deletion, in-flight revocation and revoked-attachment dispatch guards. Native multipart/account-header/read/download contracts are covered by the merchant payment mock. All 99 automated tests passed. Provider responses were mocked; no file was transferred, bank submission performed, configuration enabled, live verification run or CallVane action/spending incurred. Specialized evidence, other payment/telephony gaps and full parity remain open.


## Reviewed merchant dispute loss acceptance — 2026-12-16

Added owner-only loss-acceptance reviews and native dispute closing for canonically linked Ringonyx payments in needs_response state. Preparation records the immutable source snapshot, reason, actor and reference, and requires an explicit irreversible-loss acknowledgement. Dispatch requires a second typed acknowledgement, refreshes canonical state, refuses changed/unsupported decisions and claims one provider POST. Evidence and acceptance reviews mutually exclude pending/uncertain operations. Only unsubmitted reviews can be canceled.

A successful exact close response must confirm lost status. Unknown outcomes remain uncertain and cannot be posted again; explicit canonical reads may confirm lost state or a different terminal outcome without claiming which actor caused it. No invoice, wallet, refund or call-charge entry changes. Customer payments exposes reviewed acceptance, cancellation and canonical outcome recovery. Inquiry/under-review closing is not guessed from the needs_response contract.

Three new tests cover role/acknowledgement checks, evidence serialization, immutable reviews, duplicate dispatch, changed provider state, local cancellation and uncertain close recovery without a second POST. The native account-scoped close endpoint and rejection of unsupported charge/GET closing paths are mocked in the merchant payment test. All 102 automated tests passed. No dispute was closed, funds spent, configuration enabled, live verification run or CallVane action taken. Other documented application gaps remain open; full parity is incomplete.


## Ringonyx brand retained and daily chart interaction — 2026-12-16

The owner selected Ringonyx as the continuing platform brand. Resumed the application backlog without changing domains, provider configuration or live verification. Overview now shares the reporting SVG daily chart, comparing all calls with billable calls and exposing each active date's call count, billable count and recorded call revenue. It includes a daily table alternative and chronological date ordering. The shared chart supports pointer hover, visible keyboard-focus details, a single tab entry and Left/Right/Home/End navigation; reports receive the same interactions. Empty periods remain explicitly empty. These are call-revenue totals, not the separate overview money ledger including invoiced rent and bookings.

All 102 existing automated tests passed and the three modified JavaScript modules passed syntax checks. Browser/visual acceptance of these new interactions remains deferred. No CallVane activity/spending, provider request, configuration change or live verification occurred. Full application and visual parity remain incomplete.


## Explicit XML and nested buyer bid responses — 2026-12-16

Added separately selected JSON/restricted-XML response contracts, own-property nested field paths and explicit integer-cent/USD-string amounts. USD conversion is exact with no inferred units or rounding. The owner connection editor persists these settings; existing connections migrate with JSON/cents defaults and native credential definitions remain compatible. XML accepts only bounded plain-element documents with exact root-inclusive field paths; external entities/DTDs, attributes/namespaces, CDATA, ambiguous values, malformed documents and invalid amounts fail. Responses remain capped at 250 KB, 1,000 elements and 16 levels.

The native delivery path uses existing HTTPS/host/login/pause/deadline controls and applies only the ordinary scoped auction bid result. No carrier bridge, invoice, wallet or charge behavior was added. Three new tests cover malformed/oversized XML, nested JSON, exact amounts, legacy schema migration, owner/workspace isolation and mocked dispatch failures. All 105 automated tests passed; modified JavaScript syntax checks passed. Configuration and live verification remain deferred. No buyer request, CallVane action or spending occurred. Arbitrary vendor schemas, publisher call bridging and other application gaps remain open; full parity is incomplete. See BID_RESPONSES.md.


## Full-period bidding reports and auction evidence — 2026-12-16

Replaced the Live bidding page's latest-100 auction/5,000 target reporting window with workspace-scoped SQLite summaries across all matching UTC dates. Added independent 100-row auction/buyer/individual-bid pages, auction-specific inspection and complete streamed CSV exports. On-time/late/pending/error/no-response categories remain separate; expired queued jobs are no longer called pending. Awards use stored network winners. Reading the new report never settles auctions, queues delivery or changes money. Legacy RTB metrics remain available for compatibility.

Added request-race guards, explicit UTC/counter semantics, per-auction counter omission and exact owned-auction filters. Two new tests cover 1,205 auctions, full traversal/export, no mutation on read, tenant/date isolation, result categories and authenticated HTTP/CSV endpoints. All 107 automated tests passed. Visual acceptance, provider configuration and live verification remain deferred. No CallVane action, provider request or spending occurred. Full parity remains incomplete. See RTB_REPORTING.md.


## Authenticated historical recordings and signed Telnyx destination evidence — 2026-12-16

Added owner-consented basic/bearer/custom-header saved logins to private historical recording imports. Only supported exact-host owned logins are offered. Authorization binds the encrypted credential version; changed secrets/hosts/selection require fresh consent. Every hop retains existing public-IP/DNS pinning/host/size/type/retention controls. Authenticated redirects cannot leave the original origin. Current lease and credential checks run before download and before private storage; cancellation or in-flight rotation prevents storage. Existing unauthenticated imports remain supported. Provider-specific token acquisition/proprietary protocols remain open.

Added a signed Telnyx destination-progress collector behind existing verified voice intake, with exact route/session/control identity, unique basic destination legs, immutable event receipts and bounded original-call timestamps. Call details, dial insights and source-labeled CSV now show destination pickup, initiation-to-pickup, parent bridge observation and timing conflicts. Missing evidence remains unknown; initiation-to-pickup is not called ringing. Progress reporting does not create charges or alter final settlement.

Three authenticated-import/vault tests and a destination-progress unit test were added; signed voice HTTP coverage now checks reordered child events, control/destination conflicts, scoped private reads and exactly-once final charges. All 111 automated tests passed. Configuration, live verification and visual acceptance remain deferred. No source/provider request, CallVane action or spending occurred. Full parity remains incomplete. See RECORDING_IMPORTS.md and TELNYX_TIMINGS.md.


## Reviewed remote risk ingestion, evidence inspection and split results — 2026-12-16

Added explicit platform-admin remote feed preparation/retrieval/cancellation with a reviewed version reference and raw SHA-256. The bounded UTF-8 JSON artifact must match the digest and source identity before existing row validation stages a draft. Pinned public-IP HTTPS GET, no redirects, two shared active leases, five-attempt history, private credentials/status, source-configuration fencing and in-flight cancellation apply. No fetched version is automatically activated and workspace opt-in remains separate. The source endpoint, allowlist and token remain unconfigured. Proprietary vendor APIs and periodic unattended synchronization remain open.

Added 50-version history pages, 100-row feed evidence inspection, phone/level/expiry filtering and complete streamed filtered CSV, all behind existing admin-host/owner checks. Added flow split results and call evidence with owned flow/revision/date filters, immutable original path weights, repeated-path deduplication, recorded call outcomes/revenue and complete paginated/exported evidence. Configured percentages are descriptive allocation weights; no statistical significance, automatic winner or live graph execution is claimed.

Six new tests cover remote lifecycle/privacy/conflicts/redirects/cancellation, 1,105-call flow traversal/export/revision/date isolation, HTTP authentication/module wiring, feed evidence traversal and history beyond 50 versions. All 117 automated tests passed. Configuration, live verification and visual acceptance remain deferred. No external source/provider request, CallVane action or spending occurred. Full application/visual parity is incomplete. See REMOTE_RISK_FEED.md and FLOW_EXPERIMENTS.md.


## Carrier menu prompt playback and server-filtered call log — 2026-12-16

Added active owned MP3/WAV selection for simple keypad menus, retained in routing revisions. Supported Twilio menus render Play inside Gather behind a new deferred prompt switch, with text fallback. Temporary bearer media links bind content/account/session/origin and an active pending menu, expire after ten minutes, deny archived/changed media and parent/menu endings, and use GET/HEAD with no-store/nosniff. The registry retains token hashes; private replay TwiML retains its URL. No permanent public prompt library was created. Full graph/media execution and actual codec/carrier playback remain open.

Rebuilt /calls around server-paginated reporting with date presets, billable/caller/site/campaign/source/latest-stored-transcript filters, selectable columns, separate saved call-log views, full matching CSV and explicit cross-page bulk annotation review. Transcript search never triggers processing, exposes transcript text in list exports or accepts foreign/failed/analysis jobs. Selection and annotation reuse existing 100-call atomic ownership/permission checks without touching outcomes or charges. Applied filters and exports share the same database predicates.

Two new prompt/revision unit tests and one call-log HTTP/filter test were added; signed Twilio coverage now tests media GET/HEAD, origin/archive denial, text fallback and preserved billing. All 120 automated tests passed and modified JavaScript syntax checks passed. Configuration, live verification and visual acceptance remain deferred. No CallVane action/spending, provider request or production setting change occurred. Full parity remains incomplete. See CARRIER_PROMPTS.md and CALL_LOG_FILTERS.md.


## 2026-12-16 — routing history and rule auctions

Added paginated immutable routing-rule history, revision inspection and conflict-checked restore as a new revision, preserving current lifecycle state. The editor submits expected revision IDs and exposes validated, disabled-by-default bidding controls. Explicit standalone auctions use the saved floor/timeout, currently eligible rule targets mapped to owned regional buyers and the publisher payout floor. Exact references replay without duplicate requests; changed terms conflict. Award rechecks the original binding/revision, quarantine and target eligibility before existing buyer budget/cap checks. Initial candidate reasons and final rule eligibility checks remain inspectable in RTB reports. Private optional caller context is excluded from bidder payloads and evidence and cleared when the auction closes. These auctions create network reservations, not tracking calls, charges or carrier bridges.

All 122 local automated tests passed, including 52-revision pagination/restore, authorization and stale revisions, signed bid intake, scoped candidates, replay, capacity changes, target pause at award, evidence and no-charge boundaries. No CallVane action/spending, provider request, configuration change or live verification occurred. Automatic inbound rule-to-carrier auction bridging, advanced live flows, browser media and other previously recorded gaps remain open. See [RULE_AUCTIONS.md](RULE_AUCTIONS.md).


## 2026-12-16 - basic Twilio destination progress

Added optional signed progress collection for the legacy single-destination Twilio path, including direct renter/buyer forwards. New dial plans snapshot the parent, destination and call; callback receipts enforce exact identity/source, bounded sequences and timestamps, immutable replay and child exclusion across basic/sequential attempts. Arrival order does not change measured event order. Progress is observational and never changes settlement or charges. Existing completion behavior is preserved. Call details and dial insights expose pickup/setup/ringing evidence, unknown/malformed ordering and separate basic-plan semantics. Plans awaiting an anti-robocall challenge are not presented as confirmed dialing. No callback token or child control identity is exposed by timing reads.

All 124 local tests pass, with new unit/HTTP coverage for reorder/replay/conflicts, workspace/authentication boundaries, missing/invalid timestamps and no progress-based charges. RINGONYX_TWILIO_BASIC_PROGRESS_ENABLED defaults off; changing it affects only new basic dial plans, while existing signed progress callbacks remain readable/acceptable. Configuration/live verification and other application gaps remain deferred/open as previously listed. No CallVane action/spending, live carrier request or production configuration change occurred. See [CARRIER_TIMINGS.md](CARRIER_TIMINGS.md).


## 2026-12-16 - advanced telephony workstream: Telnyx target terms

Started the advanced telephony workstream with optional immutable target execution terms for new basic Telnyx forwards. The per-call snapshot retains owned target ID, destination, timeout, caller-ID preference, destination press-one requirement and explicit support reasons. Supported transfers carry the saved timeout through the durable command to the native request instead of always using 30 seconds. Legacy commands retain their 30-second default. Changed target configuration does not rewrite an existing snapshot. An unsupported destination acceptance or original-caller identity requirement prevents transfer and rejects bridge qualification. Current eligibility/pause/quarantine checks remain in force. The telephony page exposes the latest 100 snapshots with support reasons.

RINGONYX_TELNYX_TARGET_TERMS_ENABLED is disabled by default and no production configuration changed. This increment does not implement multi-target dial/bridge fallback, simultaneous calling, SIP/browser destinations, destination acceptance or caller-ID diversion. Those remain first-workstream tasks; subsequent workstreams have not been declared complete. Local tests use signed fixtures and mocked request construction, not real carrier requests. No CallVane activity or spending occurred. See TELNYX_TARGET_TERMS.md.

Validation for the target-terms increment: all 126 local automated tests passed, including native timeout construction and signed HTTP rejection of unsupported target bridging. Modified JavaScript syntax checks passed. No live configuration or carrier request was performed.


## 2026-12-16 - multi-target fallback then simultaneous routing

Implemented optional Telnyx sequential fallback for basic renter-assigned routes, followed by optional Twilio simultaneous renter routing. Telnyx snapshots up to eleven distinct destinations and saved target timeouts, queues uniquely identified transfers, checks current screening/schedules/caps/quarantine and advances only on explicit unbridged failure causes. Each destination callback requires the correct per-attempt state, submitted command, parent session and unique child identity. Closed-attempt bridges reject; parent bridge notices do not replace the selected child evidence. Answered/ambiguous endings stop instead of guessing fallback. Exhaustion requests hang-up; signed endings retain existing delayed exactly-once renter settlement. Six-hour abandoned fallback cleanup is zero-charge and never invents conversation duration.

Twilio ring-all site policies render up to ten Number destinations in one Dial. The shared timeout is the smallest supported member timeout. Per-target signed screening rechecks eligibility and binds a unique child; final Dial completion must identify a screened winner with bridge proof before exactly-once settlement. Pending reservations cover every registered target and are excluded only from that same call's screening check; losing reservations release at completion/expiry. Legacy completion cannot bypass this executor. Call detail/settings pages expose bounded scoped evidence without control tokens.

Both new runtime switches default off: RINGONYX_TELNYX_FALLBACK_ENABLED and RINGONYX_TWILIO_SIMULTANEOUS_ENABLED. No production configuration/live calls/provider requests/CallVane actions or spending occurred. This does not complete cross-carrier parity: Telnyx simultaneous routing, buyer fallback, advanced group/rule/menu/graph composition, SIP/browser media and destination press-one remain open. See ADVANCED_ROUTING.md.

Routing follow-up audit: selected destination evidence follows the actual attempt/winner. Known terminal Telnyx legs may supply reordered bridge proof within the original settlement grace when no later attempt exists; failed-leg bridges remain rejected. Basic single-leg timing collection is kept separate from multi-attempt evidence. Local signed HTTP tests include exhaustion, own-capacity exclusion and reordered final proof. No production switch, configuration or live provider action was performed.

Validation: all 128 local automated tests passed for the routing release, including signed Telnyx fallback/exhaustion/reordered proof and signed Twilio ring-all/winner/replay/capacity checks. JavaScript syntax checks passed. Configuration and live verification remain deferred; no CallVane spending or production carrier request occurred.


## 2026-12-16 - Telnyx simultaneous routing, then buyer/group/flow composition

Added deferred Telnyx simultaneous routing using separate linked native Dial jobs with bridge_on_answer and prevent_double_bridge. Each leg retains its own nonce, command, destination, timeout, unique control identity and signed receipts. Signed winner evidence selects one destination; queued losers are canceled and identified losing/late child legs get scoped hang-up jobs, including after parent settlement. Unbridged pending plans expire after five minutes with zero duration; bridged abandoned sessions retain the six-hour safety boundary. No parent-only bridge notice creates a charge. Competing child bridge proofs are retained as conflicts: unresolved calls do not automatically charge, and already settled ledgers are not silently rewritten.

Then added opt-in immutable carrier composition snapshots. Buyer fallback/parallel paths use only the original buyer's explicitly contracted destination and backup and retain one existing financial reservation. Group and homogeneous nested-group routing compose with sequential or simultaneous execution, including shared ancestor capacity, own-reservation exclusion and preserved winner accounting evidence. Routing-only flow paths (branch/list checks, split, target/group selection) retain the flow revision and can select these executors. Current binding/revision/group-structure changes fence later dispatch. Original renter assignment and qualification terms survive selection of a different group destination.

Interactive questions/menus, prompts/recordings, external webhook/profile actions, voicemail, mixed sequential/ring-all nested batches, cross-buyer reassignment and browser/SIP execution remain application work. This is not full graph or cross-carrier composition parity. RINGONYX_TELNYX_SIMULTANEOUS_ENABLED and RINGONYX_TELNYX_COMPOSITION_ENABLED default off; existing fallback activation remains separate. No production configuration, live testing, carrier request or CallVane activity/spending occurred. See TELNYX_PARALLEL.md and CARRIER_COMPOSITION.md.

Validation: all 134 automated local tests passed. Six new signed HTTP scenarios cover native parallel dialing/winner cleanup, original buyer backup settlement, shared group capacity through a routing-only flow, late children after settlement/expiry, unsupported external-action flows and competing bridge proof. Changed flow/group fences and scoped dispatch identities are asserted. Modified JavaScript syntax checks passed. No live test, production configuration, carrier request or CallVane activity/spending occurred.


## 2026-12-16 - interactive/media flows, mixed batches and pre-bridge buyer reassignment

Built optional Twilio live flow sessions over immutable graph revisions. Signed per-prompt callbacks drive text/owned MP3-WAV playback, DTMF menus, keypad/speech questions, answer-based branches, deterministic splits, target/group dialing and explicit-consent voicemail. Callback identity, bounded answers/steps, exact replay receipts, child screening, final bridge evidence and parent-ending grace protect exactly-once settlement. Prompt media uses expiring content/host/active-call-bound bearer links. Voicemail stores canonical signed recording evidence and supports explicitly requested pinned private MP3 retrieval, retention and deletion tombstones; voicemail duration is never qualified talk time.

Mixed nested groups compile into bounded ordered batches and simultaneous barrier waves. Targets and ancestors reserve shared capacity, exclude only their own call during rechecks and release losing reservations. Group structure/version changes fence later batches. This is a Twilio flow executor with explicit batch barriers, not independently advancing concurrent branch pipelines. Telnyx interactive/media and mixed-batch execution, external webhook/profile nodes, broader branch context and additional carrier composition remain open.

Added actual-owner-reviewed ordered cross-buyer fallback rules for owned same-region buyer numbers. Deferred Telnyx sequential execution snapshots the rule revision; before a new leg, an atomic operation reserves the replacement under its current budget/cap/repeat/minimum/price terms, closes the prior unbridged reservation and retains supersession history. Unavailable candidates roll back without releasing the prior reservation or creating unmatched extra calls. Bridged/ended/settled calls cannot reassign. Replaced reservations are excluded from combined lead reporting; only the final linked buyer settles. Parallel cross-buyer financial reservations remain unsupported.

New runtime switches default off: RINGONYX_TWILIO_FLOWS_ENABLED and RINGONYX_CROSS_BUYER_ENABLED. Existing Telnyx fallback/composition switches remain separate. Configuration/live testing stayed deferred. No production credentials/settings, real carrier requests, CallVane action or spending occurred. See INTERACTIVE_FLOWS.md and CROSS_BUYER_ROUTING.md.

Validation: all 140 local automated tests passed, including four new interactive/media/voicemail/batch cases and two cross-buyer reservation/reporting cases. Private media tests use explicit HTTP Host headers; provider downloads are mocked. JavaScript syntax checks passed. No production configuration, live test, real carrier request or CallVane activity/spending occurred.
