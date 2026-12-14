# Telnyx staged integration

2026-11-24 introduces inventory search only. Live forwarding, authenticated callbacks, number purchase/release, porting, recordings and messaging remain pending. Do not enable purchase based on this search adapter.

Use provider `carrier`, transport `native`, endpoint `https://api.telnyx.com/v2/available_phone_numbers`, and encrypted credentials with `service` set to `telnyx` and `apiKey` set privately. Keep the connection disabled until setup review. The server host allowlist must include `api.telnyx.com` while preserving `api.resend.com` for email.

Search supports US/Canada, local/toll-free, area code, city and voice capability. Approximate matches are disabled and filtered from results. Quotes require Telnyx-returned USD monthly and upfront costs. Conversion uses integer decimal arithmetic, rounding fractional cents upward to fit the existing cent-based ledger. Missing prices or other currencies fail rather than inventing a quote. Existing quotes expire after five minutes.

No Telnyx secret was received, configured or used during this build. Parser checks only. Live search acceptance is a separate setup step.

References

- https://telnyx.com/products/phone-numbers
- https://github.com/team-telnyx/telnyx-node/blob/master/src/resources/available-phone-numbers.ts
- https://github.com/team-telnyx/telnyx-node/blob/master/src/resources/shared.ts


## Native inbound messaging application code (2026-12-13)

2026-12-13 Telnyx messaging continuation adds authenticated inbound SMS/MMS-metadata intake at /webhooks/telnyx/messages, raw-body Ed25519 verification with five-minute timestamp tolerance, exact workspace/profile binding, event/message duplicate/conflict protection and inbox refresh/status. It requires explicitly enabled native carrier credentials plus inboundMessaging/publicKey/messagingProfileId; existing production configuration remains unchanged. Outbound SMS, automatic forwarding, media downloads, Telnyx voice/purchase/port execution remain open. Thirty-two local tests passed, with signed fixtures only and no outbound job or provider request.

Deferred configuration: the existing encrypted native carrier JSON may additionally contain `inboundMessaging: true`, `publicKey` (Telnyx base64 Ed25519 public key) and `messagingProfileId`. The carrier connection must be enabled. Register the HTTPS webhook `/webhooks/telnyx/messages` in the matching Telnyx messaging profile only after configuration review. No endpoint, credentials, profile or switch was changed by this build. The adapter responds to `message.received` only; outbound status events are not yet processed. MMS stores content-type metadata and a placeholder, never downloads remote files. No outgoing text or forwarding job is queued.

References checked for this implementation:

- https://developers.telnyx.com/docs/messaging/messages/receiving-webhooks
- https://support.telnyx.com/en/articles/4334722-how-to-leverage-webhooks


## Basic native voice application code (2026-12-14)

Signed /webhooks/telnyx/voice callbacks and durable answer/transfer/hangup commands are implemented for basic US/Canada forwarding. Deferred native carrier credentials additionally require inboundVoice:true, publicKey and connectionId. Explicit local receiving-number bindings are managed at /settings/telephony; no bindings or carrier configuration were made in production. Global delivery enablement and exact api.telnyx.com allowlisting are independently required. Existing Twilio bindings must be removed before switching a number.

Bridge-time settlement waits 30 seconds after hangup, handles reordered bridge events within that window and qualifies once. Native call-control identifiers remain internal. Commands have stable IDs and expire after 60 seconds. Basic target eligibility and buyer/renter contracts apply; advanced attached flows/groups/rules/menus fail closed. Telnyx purchase/release/ports, recordings, fallback/press-1/caller-ID preferences, simultaneous calls and browser media are still application work. No real command, call, purchase or live verification was executed.

Protocol references checked:

- https://developers.telnyx.com/api-reference/call-commands/answer-call
- https://developers.telnyx.com/api-reference/call-commands/transfer-call
- https://support.telnyx.com/en/articles/4334722-how-to-leverage-webhooks


2026-12-14: `/live` supports native hang-up requests through `/api/voice/telnyx-hangup` for staff with call controls. Requests cancel queued answer/transfer jobs and fence new dialing. Stable command identities prevent repeated stop requests from queuing duplicates. Carrier callbacks alone finalize calls and billing; queued status is not proof of termination. No live command was sent.


## Native number operations and porting cases — 2026-12-14

Built owner-only native Telnyx purchase/release submission and reconciliation at `/numbers/native`. Purchase POSTs are never automatically repeated. A durable pre-request intent survives ambiguous responses/process interruption; exact provider order reference, ID, phone and requirements must match before local provisioning and wallet capture. Reconciliation uses GET requests. New numbers remain quarantined and do not acquire Twilio bindings. Release requires a retained native ownership/credential record, rejects active calls, quarantines before deletion, and preserves fees until provider deletion is confirmed. Generic request cancellation/retry cannot bypass native reconciliation. The native carrier connection additionally requires the deferred `numberOperations:true` flag, global delivery enablement and exact api.telnyx.com allowlisting. No production flags were changed or provider requests sent.

Added monthly number wallet billing only for future purchases through this native workflow, using the quoted monthly rate, first-success activation date and original UTC month-day anchor. Month-end truncation preserves the original anchor for later months. Once-per-cycle receipts prevent duplicate charging. Insufficient available balance retains the due cycle and quarantines routing; it does not release the carrier number or automatically restore routing after funding. Confirmed release ends future renewals. Legacy/manually registered numbers are not enrolled. At most 12 missed cycles per number are processed in one maintenance pass.

Replaced the porting redirect with a dedicated owner-only port-in/out case workbench: scoped reference/replay protection, owned-number check for port-out, edit revisions, private PDF/PNG/JPEG documents, content hashes/deduplication, reversible document archive/restore, local readiness validation, external reference evidence and case activity. Documents are 5 MB maximum, 20 per case and 50 MB per workspace. Readiness means document presence only, not verified signatures/authority/provider acceptance. Cases and files are never automatically sent to a carrier; native eligibility, carrier port submission and signed transfer progress remain application work.

All 43 automated tests passed with mocked requests and fictional fixtures. Local browser checks confirmed unconfigured native-number controls and created/reopened a fictional local port case. No purchase/release/port/provider call, production configuration, live verification or CallVane spending occurred. Full parity remains incomplete. See NATIVE_NUMBERS.md for boundaries and deferred configuration.


## Outbound SMS, forwarding and private MMS files — 2026-12-14

Added `/messages/outbox` with explicit consent confirmation, GSM-7 extension/Unicode segment quotes, immutable quoted wallet reservations, server permission checks, 100-new-message/minute limits, stable carrier idempotency keys, signed sent/finalized receipts and known-provider-ID reconciliation. Accepted sends charge the agreed quote once, including failed delivery attempts. Definite provider rejection releases the reservation. Unsubmitted expiration releases it; ambiguous submitted expiration keeps it for reconciliation and never blindly re-sends after the 23-hour retry window. Late signed completion remains accepted after the connection is paused. Recipient/profile/text/tag identities and original public verification keys are retained internally; keys and private verification metadata are omitted from read APIs.

Verified inbound STOP-family keywords suppress future sends and cancel unsubmitted queued texts. Verified START/UNSTOP clears the local opt-out. Automatic text forwarding now uses the existing per-number destination plus a separate native connection opt-in. Ringonyx destinations and replies from the forwarding recipient are excluded to prevent loops; retries preserve the inbound reference. Attachment content is not forwarded. Forwarding failures are visible and can be retried after settings/funding are corrected.

Added `/messages/media`: signed inbound attachment metadata, private on-demand retrieval, workspace-scoped downloads and retention. Retrieval requires a separate exact-host allowlist and enable flag. HTTPS requests use validated public IPv4 DNS answers pinned to TLS connections, no redirects, 20-second request deadlines, 5 MB/file/message limits, 100 MB/workspace and two concurrent downloads per process. Supported signatures are PNG/JPEG/GIF/WebP/PDF/MP3/WAV/MP4; HTML/SVG/executable content is rejected. Files download as attachments and are not malware scanned. Metadata/source URLs are not exposed; cached URLs are cleared, and retention tombstones bytes and URLs (180-day default, configurable 0/30/90/180/365/730).

All 47 automated tests passed, including mocked interrupted/retried sends, exactly-once billing, late callbacks, opt-outs, forwarding/reply loops, SSRF boundaries, unsupported media, quotas, workspace isolation and retention. Local browser checks confirmed disabled Outbox/Attachment controls while configuration is absent. No real SMS, forward, download, provider request, production configuration, live verification or CallVane spending occurred. Full parity remains incomplete. Deferred configuration and limitations are recorded in NATIVE_MESSAGING.md.
