# Authorized attachment forwarding

The outbox adds automatic forwarding of future signed Telnyx inbound attachments. It is disabled by default. This code does not activate any provider, send a real message or change production configuration.

## Authorization and eligibility

Only the actual workspace owner can authorize each sending number. A saved external US/Canada forwarding recipient is required; Ringonyx destinations are rejected to prevent loops. The owner separately consents to disclosure of files via 72-hour bearer links, disclosure to that recipient and paid MMS under integer-cent per-message and daily limits. Consent is revisioned with actor, recipient and receipt cutoff. Existing historical messages are not automatically backfilled.

Changing the recipient or authorization fences old jobs. Disabling/replacing authorization cancels preparation and unsubmitted MMS, releasing their wallet holds. Accepted/submitted work cannot be recalled automatically. Temporary links already issued keep their own expiry unless revoked in the upload library. UTC daily cost caps conservatively count queued/canceled forwarded MMS, so canceling does not reset a daily allowance.

## Durable execution

A separate worker stage claims at most three messages/pass with five-minute leases and bounded retry backoff. One to three received attachments are required; missing/unsupported URLs or an oversized set stop the entire message. Downloads use the existing HTTPS host allowlist, public IPv4 pinning, byte limits and private media store. Copies must fit the 3 MB upload limit. Signature-checked bytes are not transcoded or malware scanned.

Authorization is rechecked after every asynchronous download before later sharing, then again with recipient, opt-out, quarantine, price and daily-budget checks before queueing. An ordinary MMS uses the stable original `forward:<message-id>` reference and existing wallet reservation, native identity verification, delivery status and uncertain-send handling. Database stages and queue creation commit atomically. A crash/retry cannot create a second charge or a second MMS for that received message. Terminal failure leaves an explicit current-authorization retry; old revisions cannot reactivate silently.

## Deferred configuration

Requires enabled native Telnyx inbound/outbound messaging and automatic forwarding, explicit MMS rate/media-host list, `RINGONYX_DELIVERY_ENABLED=true`, the existing `RINGONYX_MEDIA_DOWNLOAD_ENABLED=true` and `RINGONYX_MEDIA_HOSTS`, plus `RINGONYX_MMS_PUBLIC_ORIGIN`. The latter hostname must also appear in native `mmsHosts`. No values or owner authorizations were configured in this build. Start the existing delivery/full worker only when configuration and later live verification are ready.

GET `/api/messaging/attachment-forwarding` returns owned recipient/policy/history/stage metadata without file bytes or bearer URLs. POST `attachment-forward-policy` under the same API prefix is actual-owner-only. POST `attachment-forward-retry` requires messaging permission and an eligible current failed unqueued job.

75 automated tests pass with mocked downloads/carrier writes and local browser checks. No real provider send or attachment disclosure occurred.
