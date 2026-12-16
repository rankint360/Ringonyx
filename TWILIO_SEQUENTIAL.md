# Signed Twilio sequential routing

Application code is implemented behind the deferred `RINGONYX_TWILIO_SEQUENTIAL_ENABLED=true` flag. Existing Twilio account/token/HTTPS-origin settings and explicit voice-number binding are still required. No flags, credentials or production bindings were changed in this build.

## Supported scope

The executor handles renter-assigned numbers with legacy site fallback routes, reusable phone-target preferences and ordinary routing policies. Priority/round-robin/weighted first choice, after-hours/coverage fallback, current target eligibility, timeouts and caller-versus-tracking caller ID are supported. It snapshots up to 11 distinct destinations at arrival; later renter/route edits do not change that call's plan or original billing assignment. Reusable target eligibility is rechecked at each attempt. The current target reserves shared capacity while pending and releases that reservation when fallback advances. Pending target reservations are excluded from their own acceptance recheck.

Graphs, menus, reusable routing-rule/group attachments and ring-all policy are not executed by this adapter; under the flag they fail closed. Buyer calls remain on the existing basic executor because switching buyers requires fresh financial reservations. SIP, browser media, recordings, voicemail and the equivalent advanced Telnyx executor remain separate work.

## Carrier flow

Each attempt stores a random callback token, position, destination, timeout, caller ID, selected child identity, delivery status, reported duration, bridge proof and immutable response receipt. TwiML uses answerOnBridge and a one-hour dial limit. Busy/no-answer/failed and declined/not-bridged outcomes advance to the next eligible snapshot destination. Caller cancellation ends the chain. No remaining destination finalizes one missed call with zero qualified revenue.

Completion uses `/webhooks/twilio/voice/attempt/<token>`, exact Twilio form-signature verification, the configured account, the original parent CallSid, a unique child DialCallSid and coherent status/duration. Completed results require explicit DialBridged true/false evidence; only true plus any required acceptance can qualify. The legacy completion endpoint cannot bypass the attempt ledger. Duplicate exact receipts replay their result; changed receipts and reused child identities are rejected. Only the final accepted/bridged reported dial duration is passed to existing renter qualification, preserving original contract terms and exactly-once charges. It is provider-reported dial duration; production timing/whisper accounting remains subject to deferred live verification.

## Target press-one acceptance

Targets with pressOne enabled use signed `/screen/<token>` and `/accept/<token>` URLs on the called leg. ParentCallSid, child CallSid and destination must match. A separate prompt precedes digit submission. One accepts and an empty/wrong digit hangs up that child. Replay cannot turn a declined prompt into acceptance. Paused/quarantined/blocked sites, changed target eligibility or missing required screening evidence are rechecked before acceptance. Callback-only target ringing or voicemail is not billed as accepted: final bridge evidence is independently required. This target-side control is separate from the existing inbound caller spike challenge.

Call details show per-attempt destination, timeout, caller ID, status, acceptance and reported duration through a workspace-scoped read API. Failed attempts do not generate separate renter charges.

## References and development checks

Primary contracts: https://www.twilio.com/docs/voice/twiml/dial , https://www.twilio.com/docs/voice/twiml/number , https://www.twilio.com/docs/voice/twiml/gather . Code is original and no provider SDK was installed. Tests use locally signed fixtures only; no real call, carrier command, configuration change or CallVane spending occurred.
