# Signed Telnyx destination progress

Basic transferred destination legs can now retain signed call.initiated, call.answered, call.bridged and call.hangup evidence through the existing voice webhook. The collector is invoked only inside verified intake and its transaction. Original connection/session/client-state checks remain authoritative. The destination must exactly match the saved route, with one unique destination control identity per basic call. Reuse/conflicts and timestamps outside the original call window fail. Normalized receipt timestamps are retained separately from arrival order; existing event fingerprints reject changed replay.

Call detail and dial insights expose scoped timing summaries without carrier control tokens, source state or private keys. Initiation-to-pickup is explicitly not measured ringing. Missing timestamps stay unknown; contradictory order is flagged and excluded from intervals. Parent bridge observation is separate from destination pickup. No new settlement/billing action is introduced. The existing signed bridge/hangup path remains authoritative and exactly-once billing is regression-tested.

GET /api/voice/telnyx-timings?call=<id> requires an owned call. Carrier diagnostics includes telnyxAttempts alongside Twilio evidence; CSV labels sources separately. The view remains limited to the latest 5,000 destination legs. It does not reconstruct old progress, add fallback/group execution, or expose monitoring audio. Legacy basic Twilio progress remains separate open work.

The unit test checks missing/reordered/conflicting evidence, control reuse, workspace isolation and unchanged settlement. Signed HTTP coverage also checks exact destination/control matching, paused-configuration completion, no charge from pickup, and exactly-once final settlement. Configuration and live carrier verification remain deferred; no Telnyx request or call was made.

Contract sources: [Telnyx transfer-call webhooks](https://developers.telnyx.com/api-reference/call-commands/transfer-call) and [official Telnyx webhook models](https://github.com/team-telnyx/telnyx-node/blob/master/src/resources/webhooks.ts).
