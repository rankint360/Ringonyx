# Signed carrier timing evidence

Supported Twilio sequential routes now attach a per-attempt Number status callback for initiated, ringing, answered and completed events. It uses the existing configured voice origin/signature/account validation; no production setting was changed. Legacy basic routes and Telnyx progress collection are not added by this release.

The callback `/webhooks/twilio/voice/leg-status/<attempt-token>` requires the known parent, exact destination, unique child, call-progress-events source, bounded sequence number and UTC RFC 2822 event timestamp. Sequence receipts are immutable and arrival order is independent of event order. Timestamps are bounded to the session and current clock. Observed child identity fences later target acceptance and final Dial completion as well as other attempts.

Progress alone never finalizes a call or qualifies billing. Destination answered is a pickup signal which can include a whisper; accepted bridging still needs authoritative DialBridged plus any press-one acceptance. Reported dial duration is labeled separately from measured ringing and is not claimed to be conversation-only duration.

GET `/api/voice/twilio-timings?call=<id>` returns workspace-owned timing summaries without callback nonces. Dial insights request `GET /api/diagnostics?carrier=true` for latest 5,000 supported native attempts. Original call dates use the workspace time zone for UI filtering. Simulated candidates remain separate from actual carrier attempts. Missing events stay unknown; inconsistent time order is flagged, and its intervals do not enter averages. CSV uses the union of simulated/native columns.

86 tests pass after this continuation, using signed local callbacks and no real calls. Configuration/live carrier verification remain deferred.

Contract: [Twilio Number progress callbacks](https://www.twilio.com/docs/voice/twiml/number).
