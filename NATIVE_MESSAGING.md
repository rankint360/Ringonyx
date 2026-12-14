# Native Telnyx messaging

Application code and mocked checks only. Configuration and live verification remain deferred.

The encrypted enabled native carrier connection additionally needs `outboundMessaging:true`, API key, base64 Ed25519 `publicKey`, `messagingProfileId` and a positive integer `smsRateCents` (retail cents per segment, maximum 10000). No retail rate is invented by default. `automaticForwarding:true` is a separate opt-in, alongside the saved per-number destination. Global delivery enablement and exact `api.telnyx.com` allowlisting remain required for actual dispatch. No configuration was changed during this build.

`/messages/outbox` quotes registered US/Canada text sends, requires consent confirmation and reserves the server-calculated price. GSM-7 basic/extension and UTF-16 code units determine segments. Native sends force the quoted encoding, a single recipient, source number and profile, with a per-message correlation tag. Number quarantine, opt-outs, changed credentials/profile, forwarded destination changes, pauses, accepted messages and expiration fence dispatch. Maximum text length is 1600 UTF-16 code units and the account limit is 100 newly queued messages per minute.

Telnyx send requests reuse the durable job UUID as Idempotency-Key. The application stops sending after 23 hours from creation. Definitively rejected messages release funds; ambiguous submitted messages retain their hold for provider reconciliation. A known provider message ID can be retrieved, but its number/profile/text/tag identity must match. Matching acceptance captures the quoted retail charge once; failed delivery does not automatically refund it. Segment/identity mismatches require investigation rather than extra automatic billing. Existing signed receipt verification survives a paused connection. Delivery timestamps currently describe local receipt, not carrier latency.

Signed inbound STOP/STOPALL/UNSUBSCRIBE/CANCEL/END/QUIT suppress future texts from that source number, including canceling unsubmitted queued sends. START/UNSTOP clears that local suppression. Carrier-side opt-outs/registration requirements are independent. A caller cannot clear suppression through the simulator. Already submitted texts cannot be recalled. This feature is not a legal-compliance determination.

Native incoming text forwarding uses saved destinations, quoted wallet funds and an immutable inbound reference. It excludes Ringonyx destinations and replies from the forwarding recipient. Destination/flag changes fence queued forward dispatch; operators can cancel unsubmitted messages. Only text is forwarded; MMS attachment content is not forwarded. Failures are retained for operator retry.

Private inbound MMS files are registered only from signed native receipts. On-demand retrieval requires `RINGONYX_MEDIA_DOWNLOAD_ENABLED=true` and comma-separated exact lower-case hosts in `RINGONYX_MEDIA_HOSTS`. No host is allowed by default. Source URLs remain private and are erased after caching or retention expiry. Public IPv4 resolution is pinned to a fresh HTTPS connection; literal IPs, private/reserved ranges, redirects and unsupported file signatures are rejected. IPv6-only media hosts and authenticated media URLs requiring extra headers are not supported. Downloads time out after 20 seconds, allow two transfers per process, cap each message at 5 MB and each workspace at 100 MB. File signature checks do not provide antivirus scanning. Files download without inline rendering.

Attachment retention defaults to 180 days with settings-capability options 0/30/90/180/365/730. Maintenance erases bytes and source URLs, preserving an expiry tombstone. Message text has a separate lifecycle. The UI currently lists the latest 500 outbound records/attachments. Outbound MMS, rich inline attachment preview, scheduled campaigns and bulk marketing sends are not implemented by this release.

Provider references:
- https://developers.telnyx.com/api-reference/messages/send-a-message
- https://developers.telnyx.com/docs/messaging/messages/receiving-webhooks
