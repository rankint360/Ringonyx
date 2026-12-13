# CallVane dashboard inspection and Ringonyx parity register

Inspection date: 2026-12-13, America/Los_Angeles. Source: the user's signed-in CallVane tab, inspected through rendered pages and accessible controls. This register distinguishes observed UI from implemented behavior. Full product and pixel-level parity are **not complete**.

## Inspection boundaries

No numbers purchased, credits added, trials started, plans upgraded, calls placed, paid lookups run or screening requests submitted in CallVane. No source-account settings, credentials, contacts, routes or flows were saved. Forms were opened and dismissed. The source account has no call/number/customer history and some plan-gated tools, so populated record details and paid execution paths could not be verified. No user credentials, email addresses or IP addresses from the source account are included in this register.

## Page and feature map

| Inspected CallVane page | Observed tools | Ringonyx implementation / remaining difference |
| --- | --- | --- |
| `/dashboard` | Date presets, onboarding, calls, answer rate, billable revenue, attention cards, daily chart, profit and hourly heatmap | Existing `/overview`. Full arrangement, wallet/attention logic and chart interactions still differ. |
| `/start` | Essential checklist and optional tenant/buyer/website/team guidance | Existing guided setup and overview. Dedicated full checklist parity remains open. |
| `/calls` | Date range, filters, CSV, history import, bulk actions | Existing log, date filtering, exports and columns; staged CSV import added. Source filter checkbox did not expand during inspection. Bulk disposition tools remain open. |
| `/calls/import` | CSV upload, mapping and imports; recording downloads advertised | Added inspect/map/preview/commit, 5,000 rows / 2 MB, replay and conflict protection. Explicit ISO dates required. Recording links retained as metadata only. |
| `/live` | Calls in progress and target capacity | Added auto-refresh local pending-call list and target eligibility/usage. No carrier supervision or hang-up controls implemented. |
| `/dialer` | US/CA calls using owned numbers, recent calls | Existing queued callbacks. Actual WebRTC/Telnyx dialing remains pending. Source dialer is unavailable without a number. |
| `/messages` | Search and verification-code filter | Existing local inbox/search/code filter. Carrier SMS remains pending. |
| `/leads` | Dates, source site, contact/message search and CSV | Existing local intake, inbox and delivery. Full source UI flow remains different. |
| `/reports` | Metrics, timeline, route distribution, multi-dimension grouping, columns, views, exports and call log | Existing reports/views/export; full multi-level grouping, dragging and chart parity remain open. |
| `/reports/dial-insights` | Destination answer behavior | Added local destination selections, answered/missed/skipped, answer rate and talk averages. Limited to 5,000 recent simulated call snapshots. Carrier attempt timings remain pending. |
| `/reports/number-pools` | Visitor allocations and pool misses | Added current pool usage and new/reused/exhausted request event counts. Event history starts with this release and uses UTC days. No fabricated historical visitors. |
| `/insights` | Requested services, mentioned places and booked rates by tenant/target | Added intent counts, average score, sentiment, urgency and summaries from completed analysis. Place extraction and booked-rate dimensions remain open. Latest 100 processing requests only. |
| `/numbers` | Search, assignment/idle/quarantine filters, grouping, bulk actions | Existing number management and quarantine. Full buyer/phone grouping and idle workflow parity remain open. |
| `/numbers/buy` | Area/city/toll-free search and optional label | Existing queued search and Telnyx inventory adapter. Telnyx HTTP 401 remains unresolved; purchasing is not implemented. No source search/purchase was submitted. |
| `/numbers/port` | In/out porting tabs, eligibility checks and progress | Existing queued port requests. Native eligibility checks, authorization documents and port-out workflows remain pending. |
| `/sites` | DNI, form tracking and source reporting, gated by plan | Existing local tracking leases, source context and lead capture. Source editor could not be inspected because of the plan gate. |
| `/clients` | Search/status, add dialog, business/contact/email and pricing choices | Existing renter directory, rent/per-call/booking workflows. Full contact metadata and combined add-dialog parity remain open. |
| `/buyers` | Search/status, add dialog, invoice email, phone, hours, price and minimum talk | Existing buyer contracts, budgets and local billing. Additional contact fields and unified dialog remain open. |
| `/setup/tenant` | Combined website, tenant, contact, price, backup, coverage and number setup | Existing number/renter guided setup. Unified coverage/contacts form remains open. |
| `/setup/buyer` | Combined campaign, buyer, coverage, caps, price, duplicate window and invoice cycle | Existing contract tools separately. Matching guided wizard remains open. |
| `/setup/forward` | Name, destination, recording notice and number | Existing number setup / routes / recording settings. Separate source-like wizard remains open. |
| `/routing` | Priority, round robin, simultaneous, highest price, smart ranking; timeouts, max attempts, RTB floor/duration, sticky callers and fallback | Existing site policies, network price/ranking and simulations. Unified rule entity, sticky callers and all live execution remain open. |
| `/targets` | Search/status, owner phones, new target | Added `/targets` registry/search/status/editor and attachment to existing site routes. |
| `/targets/new` | Per-day/overnight schedules, holidays, time zone, hourly/day/week/month/total caps, concurrency, connected/billable counting, geography/tags, caller ID and press-1 | Added these local target settings and simulator checks for schedules/limits/coverage/rules. Caller ID, timeout and press-1 are saved preferences only. SIP and browser targets deliberately rejected until carrier support exists. |
| `/targets/groups` | Named groups with order/turns/weight/simultaneous choice and separate limits | Added reusable membership sets and attachment of destinations. Nested group selection, weights, shared limits and automatic propagation to existing attachments remain open. |
| `/flows` | Flow list and creation dialog; advertised menus/questions/branches/splits/profiles/webhooks | Added versioned visual graph builder with greetings/audio, menus, keyed questions, tag/answer/list branches, deterministic weighted splits, target eligibility/fallback, external-action placeholders, voicemail/hangup terminals, site attachment, bounded simulation and stored call traces. Live speech, webhook/profile execution, carrier playback/recording and source builder layout remain open. No source flow was created to expose the builder. |
| `/flows/audio` | Greeting/menu/question/voicemail/hang-up audio library | Added authenticated workspace prompt upload/playback/archive/restore, 10 MB per file and 100 MB library limit, and prompt selection in flows. Source upload remains gated. No live carrier prompt playback yet. |
| `/rtb` | Buyer/publisher ping counts, bid/win/timeout/error breakdown | Existing timed local auctions and JSON/form adapters. Complete aggregate source dashboard and live caller bridging remain open. |
| `/tcpa` | Local/provider screening, risk level, cache, bulk jobs and screening API | Added local risk lists, reversible archive/restore, per-site on/off/inherit, bulk CSV/text normalization and deduplication (50,000 numbers), evidence/history/CSV export, and screening-only API keys (100 numbers/request). Local matches block simulated routing before flows. Threshold/cache preferences are stored for a future provider, not applied to fabricated risk data. External screening, platform risk feed, live carrier enforcement and cache-backed provider adapter remain open. No source/provider checks were run. |
| `/blocklist` | Bulk upload, single number and lookup | Existing named caller lists affect simulation. Normalized bulk DNC import, explicit block outcome and live interception parity remain open. |
| `/value-lists` | CSV/text, replace/add/remove, case-insensitive deduplication, 100,000 values | Added account-scoped list editor, CSV/text input, add/remove/replace, safe CSV export and target list rules. UI and API support up to 100,000 values with input-size limits. |
| `/wallet` | Prepaid balance, top-up, auto-recharge and history | Existing wallet ledger/preferences/holds. Payment collection remains pending. |
| `/invoices` | Balances, due generation, search/status filters and exports | Existing local generation, schedules, due dates, voids, payments/credits/disputes. Full table/UI and printable invoice parity remain open. |
| `/payouts` | Weekly statements, schedule change, paid/open/void, export, manual external payments | Existing publisher ledger/statements/prepared payout jobs. Source-like schedule/status UI remains open; actual transfers remain pending. |
| `/disputes` | Open disputes for approve/reject | Existing local renter/buyer disputes and adjustments. Source populated detail unavailable. |
| `/settings/account` | Name, time zone, transcript terms, call-spike filter, AI billing review, retention, owner transfer/leave | Existing name/time zone/terms/review/retention/team transfer. Two-year and no-automatic-expiry retention are added. Spike automation and complete source layout remain open. |
| `/settings/branding` | Logo/favicon/domain/sender white-label feature list | Enterprise gated. Existing name/accent only; uploaded branding, tenant host verification and white-label email remain open. |
| `/settings/team` | Members, invitations, 2FA status and role comparison | Existing owner/operator/viewer and invitations. Source admin/manager/analyst/finance/publisher-manager matrix remains open and must be enforced server-side before UI exposure. |
| `/settings/activity` | Person/type/date-filtered audit | Existing workspace audit. Full retention, automatic-change and source-specific filters remain open. |
| `/settings/plan` | Usage, Free/Individual/Network, trials, renewal, add-ons and retail rates | Existing draft plans/trials/limits and queued upgrades. Price confirmation, native collection, addons and source UI remain open. No trials/upgrades were started. |
| `/settings/payments` | Connected Stripe described; source server says Stripe is not enabled | Existing local reconciliation. Native checkout, connected merchant account and signed payment webhooks remain open. |
| `/settings/integrations` | Ads/CRM/transcription/lookup/profiles/Slack | Existing subset of native adapters and generic signed gateway. Catalog now reflects saved enabled/paused configuration rather than always saying not connected. This is configuration state, not a live health check. |
| `/settings/tracking-pixels` | GET/POST, incoming/connected/converted, campaign attachments and safe tokens | Added workspace pixel definitions, site attachments, explicit tokens, encoded URL substitution, JSON body substitution, durable once-per-call/event jobs and allowlisted native dispatch. Connected event currently fires at completion. Publisher payout/caller-region/arbitrary-tag tokens remain open. |
| `/settings/logins` | Header, bearer, basic and URL-key credentials; encrypted and not displayed again | Added encrypted owner-only credential editing and exact-host restrictions. Native JSON/form bidder and lead-delivery adapters can reference a saved login ID. Dedicated buyer connection dropdown remains open; connection JSON supports the reference today. |
| `/settings/move-from-ringba` | Read-only API discovery, preview, history and number migration | Existing simple CSV site migration plus new mapped call-history CSV. Native Ringba discovery, token expiry, migration object mapping and remote recording import remain open. No source token was provided or used. |
| `/settings/developers` | Multi-scope keys, rate limit, MCP and webhooks | Existing site/campaign read scopes, key revocation, stdio MCP and durable webhook jobs; added screening scope and SQLite-backed 600/minute per-key limit. Broader scopes, HTTP MCP and full source API docs remain open. |
| `/settings/security` | Name/password, 2FA/recovery, session revoke, login/team history | Existing local authentication controls. Full location enrichment, session activity metadata and source retention remain open. Source credentials/security settings were untouched. |
| `/settings/email-alerts` | Per-user daily/weekly/off summaries, missed/paid/all calls, warnings/money/leads | Added per-user daily/weekly/off digests, missed/billable/both/all completed-call preferences, captured lead notices, unrouted-call warnings and invoice/payment operation notices. Recipients use their existing account email only. Summaries queue after 8 AM in the workspace time zone, cover completed local calendar days, and deduplicate per user/period. Delivery-only and full workers schedule them. Native Resend/SendGrid templates are added; no email was sent in this build. Warning/money categories are narrower than all possible source alerts. |
| `/settings/phone-app` | Installable app and incoming push alerts, browser routing with mobile fallback | Install/push/WebRTC workflow remains open. No permissions granted and no source calling activated. |

## Verification performed

- Fifteen automated tests passed, including new target/list/group routing, tenant isolation, search isolation, saved-login encryption/host scoping, pixel encoding/idempotency, CSV import replay/conflict/no-billing and existing account/voice/accounting checks.
- Local browser checks covered target creation, eligibility results, list creation/deduplication, disabled pixel save, saved-login form, workspace search, live monitor, CSV column mapping and the three diagnostic pages.
- No live carrier, payment, external notification or provider test was performed during this session. Existing production connections were not edited.
- The changes preserve the existing Ringonyx dark/orange branding. Full visual identity with CallVane is not claimed. Navigation, tables, forms and interactions remain under active parity work.

## Operational notes

Saved credentials use the existing vault key. They are never returned by read APIs. Each saved login restricts its destination hosts; the server delivery host allowlist must independently permit the request. A changed credential is picked up by later dispatches.

Pixels require an enabled native `pixels` connection, an allowed initial connection endpoint host, and an allowed actual pixel destination host. Definitions alone queue eligible events but do not activate a new connection. Tokens never include caller phone/profile data. Historical imports do not enqueue call webhooks/pixels or qualify charges.

Pixel template expansion failures are recorded separately and can be retried by an owner after editing the template; they do not block call completion or charge accounting. Pool request outcomes are stored as daily aggregate counters rather than one database row per visitor request.

Reusable target constraints currently apply to local routing simulation. Basic Twilio inbound handling and pending Telnyx execution do not automatically gain these constraints. Existing calls made before target registration do not count toward new reusable-target caps. Group attachments currently copy member destinations into a site rule.

Call-import previews expire after 24 hours for commit purposes. Their payload remains stored until separately removed or maintained; automatic preview deletion is still open. Recording URLs from imports are stored but not fetched, preventing arbitrary remote media requests.

## Continuation verification and boundaries

Nineteen automated tests passed after the continuation. Local browser checks covered creating/opening/simulating a flow, saving personal email preferences (all off), adding a fictional local risk entry and checking its flagged result. No external request was made by these UI checks. Source account remained read-only.

Flow attachments affect local simulations, not the basic live Twilio handler or pending Telnyx executor. Graph execution is bounded at 100 steps and versions are retained; webhook/profile nodes record an unexecuted external action. Speech questions accept supplied simulator answers only. Voicemail is a terminal decision and does not record a live caller. Audio prompts are private workspace files. Saved audio payloads are bounded but not transcoded or content-inspected.

Personal digest scheduling runs with maintenance or a running delivery worker, without changing deployment switches. All new preferences default off. It schedules the current eligible local day (weekly on Monday) after 8 AM; missed past periods are not backfilled. Summaries use local charge records and do not include imported historical revenue or network buyer revenue. Money notices describe audited invoice/payment/payout operations, not guaranteed bank settlement; warnings currently cover simulated unrouted calls.

Screening history records local checks, including preview calls. Local matches are rechecked every time; provider threshold/cache settings have no effect until a real provider adapter exists. Local list results do not establish consent, litigation status, or compliance. No authoritative risk database is bundled or copied. Bulk screening payload/history retention maintenance remains open.
