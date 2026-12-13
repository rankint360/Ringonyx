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
