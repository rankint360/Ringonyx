# Signed carrier timing evidence

Supported Twilio sequential routes now attach a per-attempt Number status callback for initiated, ringing, answered and completed events. It uses the existing configured voice origin/signature/account validation; no production setting was changed. Basic Twilio collection is now available under the disabled-by-default RINGONYX_TWILIO_BASIC_PROGRESS_ENABLED switch, as described below. Telnyx destination progress is documented separately in TELNYX_TIMINGS.md.

The callback `/webhooks/twilio/voice/leg-status/<attempt-token>` requires the known parent, exact destination, unique child, call-progress-events source, bounded sequence number and UTC RFC 2822 event timestamp. Sequence receipts are immutable and arrival order is independent of event order. Timestamps are bounded to the session and current clock. Observed child identity fences later target acceptance and final Dial completion as well as other attempts.

Progress alone never finalizes a call or qualifies billing. Destination answered is a pickup signal which can include a whisper; accepted bridging still needs authoritative DialBridged plus any press-one acceptance. Reported dial duration is labeled separately from measured ringing and is not claimed to be conversation-only duration.

GET `/api/voice/twilio-timings?call=<id>` returns workspace-owned timing summaries without callback nonces. Dial insights request `GET /api/diagnostics?carrier=true` for latest 5,000 supported native attempts. Original call dates use the workspace time zone for UI filtering. Simulated candidates remain separate from actual carrier attempts. Missing events stay unknown; inconsistent time order is flagged, and its intervals do not enter averages. CSV uses the union of simulated/native columns.

124 tests pass at the latest checkpoint, using signed local callbacks and no real calls. Configuration/live carrier verification remain deferred.

Contract: [Twilio Number progress callbacks](https://www.twilio.com/docs/voice/twiml/number).

## Basic single-destination routes

With RINGONYX_TWILIO_BASIC_PROGRESS_ENABLED=true, only new basic dial plans add the separate `/webhooks/twilio/voice/basic-leg-status/<token>` callback. This switch is documented for later configuration; it has not been enabled in production. Existing plans and their callbacks survive later disabling of the switch. These receipts share voice signature/account/URL checks and bind the original parent, destination and one unique child. Child identities cannot be reused between basic and sequential attempts. Six-hour event windows, bounded sequences, exact receipt replay and chronological interval checks match the advanced timing boundary.

The collector snapshots a dial plan before an optional anti-robocall challenge. A plan with no progress remains unconfirmed; it may never dial. The timing API adds `kind: basic` and `call_outcome`, while omitting control tokens and child identities. Its `bridgedAccepted` stays false: basic progress proves neither accepted bridging nor billing. The existing legacy completion callback still controls basic settlement independently. No new charge behavior or bridge proof is inferred. Ring/setup intervals require their corresponding timestamps; contradictory order excludes intervals. Reads and progress receipts never settle calls.

Dial insights cap the combined basic/sequential population at the latest 5,000 plans, then apply date filters. They are not full-history aggregates. The UI labels these as dial plans and distinguishes pickup, accepted bridge evidence and unknown timing. New signed HTTP tests prove progress alone leaves the call pending and uncharged; later authoritative completion charges once under the existing billing rules.
