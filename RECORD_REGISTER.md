# Ringonyx record register

2026-12-13 application release: added application, roles, reporting, finance-workbench, phone-app and branding modules and their dashboard pages/tests. Integrated repeat-call billing evidence, scoped role guards before mutation handlers, private encrypted push subscriptions, VAPID native dispatch and expiry handling, DNS TXT portal ownership, public image validation, and owner-only wallet visibility. Installed pinned web-push 4.0.0 with install scripts disabled; registry audit reported zero vulnerabilities. No VAPID keys, push subscriptions, production credentials or external integrations were enabled. Twenty-six tests passed. Browser testing caught and fixed a missing branding API registration; setup and report-view persistence were verified on fictional local data. Deployment/configuration and remaining parity work are explicit in APPLICATION_RELEASE.md.

2026-12-13 target-group continuation: expanded routing-workbench.mjs and its group editor, added groups.test.mjs, persisted per-call group decisions/configuration and displayed flow/group evidence in staff call details. Renter portal projections omit internal graph/group payloads. Added priority ordering, round-robin turns, stable weighted selection, ring-all candidate evidence, shared caps and current-membership propagation across bound sites. Twenty tests passed, plus browser save/reopen checks. Corrected two non-UTF-8 separator characters found during UI inspection. No CallVane account mutation or spending.

2026-12-13 continuation: implemented flows.mjs + public/flows.js (graph editor, local execution, version history, audio prompts); alerts.mjs + public/alerts.js (personal preferences, event notices, worker digests); screening.mjs + public/screening.js (local lists, bulk evidence, scoped screening API). Added three regression files and shared developer rate-limit/retention assertions. Updated dashboard navigation, hostname route registration and admin static-module allowlist. Nineteen tests passed and local UI checks confirmed the new workflows. Browser-discovered graph CSS specificity was corrected. Source CallVane TCPA page was inspected read-only; no screening, payment, trial, upgrade or settings actions were submitted there. No production provider connection changed. Remaining differences are retained in CALLVANE_PARITY.md.

2026-12-13 CallVane parity session inspected the user's logged-in dashboard and nested routing, targets/groups, lists, flows/audio, bidding, screening, calls/import/live, reports, renters/buyers/setup, numbers/port, wallet/invoices/payouts/disputes, security/team/branding/plan/notifications/integration/developer/migration pages. Read-only source inspection; no spending, purchases, upgrades, trials, source records or settings saved. Added routing-workbench.mjs, pixels.mjs, call-import.mjs, new frontend workbenches/diagnostics, scoped search, pool usage events and route aliases. New regression assertions cover tenant boundaries, local target enforcement, vault redaction/host restrictions, pixel idempotency and non-billing import replay/conflicts. Fifteen tests passed. Local browser checks confirmed target creation/evaluation, list deduplication, disabled-pixel saving, search results, import column mapping and live/report screens. CALLVANE_PARITY.md records exact implementation limits and open work. Hosted acceptance remains pending.

Hostname fix validation follow-up: npm test passed all 12 tests. No hosted DNS or environment settings changed.

2026-11-24 hostname separation session fixes customer pages being served on both the public and app domains. Added server-side public-to-app redirects preserving query strings, public-domain customer API rejection, app-root routing and canonical www handling. Marketing and documented public integration endpoints remain available. Two focused tests cover host boundaries, methods, query preservation, local behavior and redirect destination validation. Server parser check passed. Hosted verification pending. Telnyx HTTP 401 diagnosis remains pending separately.

2026-11-24 Telnyx inventory session adds US/Canada local/toll-free voice number search and provider price conversion. Carrier purchase and voice execution remain pending. Parser checks passed; no provider request or configuration performed. User separately confirmed Resend domain verification, saved encrypted email credentials, hosted delivery-worker startup and successful password-reset delivery and sign-in.

2026-11-24 delivery-worker session adds start.mjs process supervision and changes npm start to use it. An opt-in delivery-only worker shares the web service disk and environment, forwards termination and stops the service on an unexpected child exit. Billing and retention maintenance remain separate. No hosted settings or credentials changed. JavaScript syntax checked; hosted execution and functional verification deferred.

2026-11-24 Resend session adds native Resend request formatting for the existing registration, approval, password recovery and invoice email templates. Existing encrypted credentials, allowlist, paused dispatch and per-job idempotency headers are reused. Provider setup and live sending remain deferred. RESEND.md records the setup contract.

2026-11-23 native execution session implemented eight provider transports plus JSON/form bidder requests, native response application, concurrent bounded delivery batches, scoped transcription audio reads, and persisted marketing attribution. Added BUILD_BACKLOG.md to distinguish remaining application code from deferred configuration and verification. No provider credentials or connections were configured. JavaScript parser checks passed. Regression, visual and live provider verification were not run at the owner's request.

| Session | Steps | Change | Verification |
|---|---|---|---|
| 2026-11-11 | 01–02 | Created the local Node.js application, SQLite schema, dashboard, and operator key. | API integration test exercises authenticated access. |
| 2026-11-11 | 03–05 | Added tracking sites, renters, and effective-dated assignments. | API integration test changes the renter while a call is pending. |
| 2026-11-11 | 06–09 | Added call simulation, completion, charge qualification, and scoped renter portals. | API integration test covers duplicate completion, short and missed calls, and renter visibility. |

| 2026-11-11 | 52 | Published the prototype source to GitHub on main. | GitHub accepted commit 77c3e17. |

| 2026-11-11 | 51a | Reviewed competitor homepages and added the Ringonyx marketing page, interactive sample call walkthrough, and operator console route. | npm test and homepage, asset, console, and portal HTTP checks passed. |

| 2026-11-11 | 51a | Rebuilt the homepage around the CallVane section sequence with nine replayable feature panels, a volume calculator, comparison, setup, and reliability sections. | Integration test and homepage markup check passed. |

| 2026-11-11 | 51a | Added scenario inputs for routing, bidding, and ranking, a number finder and dialer preview, a cost breakdown, and vendor filters. Expanded FAQ and footer navigation. | Integration test, JavaScript syntax, and homepage container checks passed. |

| 2026-11-11 | 51a | Reorganized the nine feature demos into three call lifecycle chapters and replaced the repeated waveform with feature-specific product visuals and motion. | Integration test passed. Browser checks confirmed routing, bid-floor fallback, and ranking updates. |

| 2026-11-11 | 51a | Applied the Ringonyx palette and shared typography across the homepage, operator console, and renter portal. Updated controls, panels, focus indicators, and demo outcome colors. | Integration test passed. Checked page styles for remaining hard-coded legacy colors. |

| 2026-11-11 | 51a | Applied the dark graphite and electric lime identity, introduced the cut-corner waveform mark, and exported updated PNG logos, favicons, social graphics, feature icons, and a design system reference. | Verified the refreshed homepage in the browser and checked the PNG export sizes. |

| 2026-11-11 | 10 | Added workspace provisioning, password sign-in, expiring sessions, owner/operator/viewer roles, account-scoped rental data, and assignment history. | Integration tests cover workspace isolation, viewer restrictions, sign-out, and renter handoff. |

| 2026-11-11 | 12, 15 | Added signed Twilio inbound forwarding and completion callbacks, plus workspace-scoped tracking-number source mapping. | Local integration tests cover signed requests, retries, and charge qualification. Live carrier acceptance remains pending. |

| 2026-11-11 | 23 | Added local invoice generation for unbilled qualified calls, with operator and renter views. External integrations deferred. | Integration checks cover tenant isolation, duplicate billing, and renter visibility. |

| 2026-11-11 | 24 | Added local payment and credit entries with balance updates in the operator and renter views. | Integration checks cover duplicate references, workspace isolation, viewer restrictions, and overpayments. |

| 2026-11-11 | 21 | Added effective monthly rent rates and month-specific invoices that combine rent with unbilled qualified calls. | Integration checks cover tenant isolation, duplicate rent prevention, and ending rent with a zero rate. |

| 2026-11-11 | 25–32 | Built the local buyer and publisher console, partner statements, capacity-aware bidding, authenticated publisher ping/post, historical ranking, and suppression. | Integration tests exercised bid preview, capacity, duplicate submission, settlement, payout visibility, and workspace isolation. |

| 2026-11-11 | 17 | Returned to Phase 2 and added workspace-scoped fallback routing plans and a next-destination preview. | Integration checks cover renter-to-fallback selection, workspace isolation, and viewer restrictions. |

| 2026-11-11 | 16 | Added workspace-scoped phone menus with a spoken prompt, keypad options, and routing preview. | Integration checks cover valid and invalid keys, duplicate key rejection, and workspace access. |

| 2026-11-11 | 14–15 | Added visitor number pools, a browser embed, and source and campaign snapshots for simulated calls. | Integration checks cover lease reuse, pool exhaustion, duplicate numbers, call attribution, and workspace isolation. |

| 2026-11-11 | 18–20 | Added recording preferences with required disclosures, a callback request queue, and a simulated SMS inbox. | Integration checks cover disclosure validation, cancellation, SMS storage, and workspace isolation. |

| 2026-11-11 | 16–17 | Connected keypad and fallback settings to simulated calls. Recorded routing decisions and charged only calls sent to the assigned renter. | Integration checks cover keypad selection, invalid input, fallback destinations, and billing isolation. |

| 2026-11-11 | 18 | Applied recording preferences to simulated calls and saved the disclosure and consent decision at arrival. | Integration checks cover consent granted, declined, missing, invalid, and disabled, plus persistence after preference changes. |

| 2026-11-11 | 11, 13 | Added workspace-scoped provisioning and port request drafts, duplicate prevention, and cancellation. | Integration checks cover validation, draft reuse, cancellation, and access restrictions. Browser walkthrough verified sign-in, site creation, and saving and canceling a provisioning draft. |

| 2026-11-11 | 11–20 | Completed local Phase 2 acceptance in an isolated workspace. | Browser checks passed for cross-origin number insertion, campaign attribution, IVR and fallback simulation, recording consent, callback cancellation, and the SMS inbox. Integration tests passed for workspace isolation, read-only roles, and retry handling. |

| 2026-11-11 | 22–24 | Added operator-verified booking charges, invoice inclusion, and dispute resolution with optional credits. | Integration tests cover duplicate booking and resolution requests, over-credit rejection, workspace access, and renter invoice visibility. |

| 2026-11-11 | 21–24 | Added itemized invoices and payment and credit history to the operator console and renter portal. | All three integration tests passed, including booking line items and dispute credits in the renter portal. |

| 2026-11-12 | 21–24 | Completed local Phase 3 billing acceptance. | In the browser, generated a $70 call and booking invoice, recorded a $20 payment and a $10 dispute credit, and verified the $40 balance and line items in the renter portal. Integration tests passed for rent schedules, retries, and workspace isolation. |

| 2026-11-12 | 25–32 | Completed local network acceptance and added partner pause controls, routing decision logs, and stable responses to retried call submissions. | Browser checks confirmed pausing and resuming a buyer, call settlement, and separate buyer and publisher statements. Integration tests confirmed workspace isolation, capacity limits, and retry handling. |

| 2026-11-12 | 33–37 | Built hosted form and chat message intake, contact validation, deduplication, direct and quoted delivery, buyer inboxes, and source reporting across calls and web leads. | Browser acceptance covered public intake through quote acceptance and buyer receipt. Integration tests covered both channels and delivery modes, buyer pauses, bid floors, repeat requests, and workspace isolation. |

| 2026-11-12 | 38–42 | Added transcript review, rule-based booking signals and coaching, answering profile simulation, and campaign and financial reports. | Browser acceptance covered transcript preview and saving, answering simulation, and campaign charge totals. Integration tests covered qualification, verified bookings, invoice and network totals, and workspace isolation. |

| 2026-11-12 | 43–51 | Added signed event previews, CSV exports and site migration, scoped developer access, local MCP resources, portal branding, audit history, health checks, and SQLite snapshots. | Integration tests verified migration rollback, token scope and revocation, MCP resource contents, signatures, branding, audit isolation, health, and backup integrity. |

| 2026-11-12 | 52–55 | Prepared the release source and documented staging, acceptance, recovery, and rollback. Hardened SQLite snapshots against missing sources and destination collisions. | All three integration tests passed. A fresh production-mode server started from a snapshot and returned the original site and call records after owner login. Hosted staging, live provider acceptance, and launch remain deferred. |

| 2026-11-12 | 01–55 | Reviewed the local workflows and release status. Tightened phone input validation and preserved UTF-8 across request chunks while enforcing the body limit in bytes. | All three integration tests passed, including new assertions for malformed phone input and oversized multibyte requests. Hosted and live provider checks remain deferred. |

| 2026-11-12 | 51a | Added animated buyer fallback, visitor attribution, and settlement scenarios to the homepage using Ringonyx brand colors. Restored the brand border token on the homepage. | Homepage served successfully, JavaScript syntax checked, and all three integration tests passed. |

| 2026-11-12 | 08–09, 26–32 | Added optional daily buyer budgets, stored candidate decisions and settlement terms, and surfaced renter billing rules and invoice references in call details. | Verified budget reservation, release on a missed call, saved candidate evidence, and scoped invoice linkage in the integration suite. |

| 2026-11-12 | 25–26 | Added budget editing for existing buyer contracts and visible daily reserved and spent amounts. | Integration tests verified that changes affect routing, reservations appear in the console API, and viewers and other workspaces cannot edit the budget. |

| 2026-11-12 | 25–26 | Added operator-recorded prepaid deposits, credit history, available balance, and simulated routing enforcement. | Integration coverage includes workspace isolation, duplicate deposits, conflicting amounts, reservation, settlement, and replenishment. |

| 2026-11-12 | 25, 28 | Added itemized network buyer invoices, buyer portal visibility, and invoice references on network calls. | Integration tests covered workspace and role restrictions, invoice totals, portal line items, and duplicate billing prevention. |

| 2026-11-12 | 25, 28 | Added operator-managed network invoice disputes and buyer portal visibility. | Integration tests verified workspace isolation, viewer restrictions, resolution retries, and buyer visibility. |

| 2026-11-12 | 24–25, 28 | Added manual network invoice reconciliation with payment and credit references, entry history, and outstanding balances. | Integration tests covered workspace and viewer restrictions, duplicate retries, conflicting references, and prevention of entries above the balance. |

| 2026-11-12 | Local follow-up | Added buyer dispute submission, renter invitations and sign-in, existing-number setup, fallback scenarios, publisher quality pauses, and lead details. | All three integration tests passed, including scoped access, single-use invitations, guided setup, fallback selection, and automatic pauses. |

| 2026-11-12 | Local improvements | Added a dedicated call record, invoice-line navigation, shared activity, and expanded buyer routing evidence with predictive trials. | All three integration tests passed, including workspace isolation, invoice linkage, timeline events, and coverage exclusions. |

| 2026-11-13 | 53 | Added a configurable bind address for Render staging. | All three local integration tests passed. |

| 2026-11-14 | Platform administration | Added an administrator-only console for user access, workspace approval, and Twilio configuration status and inbound controls. | Integration coverage checks administrator isolation and disabled-user session revocation. |

| 2026-11-15 | Platform administration | Restricted admin routes to a configured hostname and admin sign-in to the designated owner. | All three integration tests passed, including host separation, customer sign-in rejection, and host-only cookies. |

| 2026-11-22 | Console redesign | Added screenshot-referenced sidebar and overview, calls, numbers, dialer queue, messages, and reports views. | JavaScript syntax checks and all three integration tests passed. Visual browser verification and remaining screenshot controls are pending. |

| 2026-11-22 | Screenshot management | Added settings and customer management views, team invitations, profile/password/session controls, authenticator setup and recovery, and number filters. | Four tests passed, including an RFC TOTP vector, replay/recovery checks, invitation scope, owner restrictions, and archived-customer assignment prevention. Visual acceptance remains pending. |

| 2026-11-23 | Screenshot follow-up | Added business-time-zone report periods, heatmap and group totals, sign-in/device history, named caller blocking for simulations, and account departure. | Five automated tests passed. Coverage includes date boundaries, role isolation, caller blocking, and session revocation. Visual acceptance and carrier screening remain pending. |

| 2026-11-23 | Application services | Added commerce, carrier request, delivery, lifecycle, recovery, registration, and routing-policy services with corresponding Workspace tools. Added durable job retries, signed provider events, wallet reservations, recording retention/playback, invoice schedules/voiding/email requests, payout preparation, reviewed credits, signup approval, report views, number quarantine, and flow revisions. | Ten automated tests passed. Coverage includes settlement retries, atomic number activation and rollback, credit deduplication, retention, scoped recordings, permissions, approval, recovery, and retry history. Native provider adapters/configuration, visual verification, and live acceptance remain open. |

| 2026-11-23 | Provider result contracts | Added timed buyer auctions, stored bid responses and awards, conversation and caller-data requests/results, booking confirmations, and a continuous job worker. | Ten automated tests passed with additional assertions for returned-bid settlement, result replay, booking deduplication, and transcript alerts. No provider configured or live acceptance performed. |

| 2026-11-23 | 53–54 | Recorded custom-domain DNS, HTTPS, and hostname checks completed by the user. | User confirmed certificates for all four hostnames, admin and customer access on their respective domains, the public homepage, www-to-root redirect, and rejection of the admin path outside the admin hostname. Live telephony acceptance remains pending. |

For subsequent sessions, append the date, STATUS.md step numbers, change, and verification result.


| 2026-12-13 | Buyer/developer/protection continuation | Direct-number buyer accounting and invoicing, scoped REST/HTTP MCP, signed pre-dial blocks/spike challenges, group graph nodes, site-policy gates and expired preview cleanup. | 28 tests passed; local developer/protection UI inspected. Signed callbacks used fixtures only. No CallVane spend or saved mutations; full parity still open. |


| 2026-12-13 | Routing and customer schedules | Added reusable rules/sticky eligibility/revision evidence, nested groups and hierarchy reservations, and per-customer invoice/manual publisher-statement schedules. | 31 tests passed, including DST/cutoff/no-transfer and scoped role checks; local browser saves confirmed. Source forms inspected and dismissed without saving or spending. |


| 2026-12-13 | Telnyx inbound inbox | Added signed SMS/MMS-metadata webhook, encrypted configuration lookup, exact profile/number workspace scope, duplicate/conflict guards, inbox status and five-second visible-page refresh. | 32 local tests passed; generated Ed25519 fixtures cover tamper, expiry, wrong profile, replay and zero outbound jobs. No live credentials/configuration or provider requests. |


| 2026-12-14 | Application parity continuation | Audit cursor/time-zone/retention controls; buyer bid connection UI; custom pixel keys; mapped object migration; customer notices; session activity; signed basic Telnyx voice command/settlement pipeline. | All 37 tests passed after the session-metadata follow-up. Local browser checked new pages with fictional data. No source mutations/spend, provider requests or production configuration. Full parity remains open. |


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
