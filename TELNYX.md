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
