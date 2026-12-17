# Multi-target fallback and simultaneous routing

## Telnyx sequential fallback

RINGONYX_TELNYX_FALLBACK_ENABLED defaults off. New supported renter-assigned basic calls snapshot up to eleven distinct US/Canada destinations from the existing route order, retaining the original renter contract and saved per-target timeout. Buyer calls and attached flows/groups/rules/menus do not gain this capability. Ring-all policies are not silently treated as sequential.

Each attempted destination gets a distinct callback-state nonce, stable command ID and durable delivery reference. The native dispatch guard binds control, destination, timeout and original source number to the active attempt. Current target eligibility, workspace pause, quarantine, caller blocking and screening are rechecked before dispatch. Unsupported press-one/original-caller-ID preferences exclude a destination. Busy, no-answer, timeout, rejected and unallocated-number child endings may advance. An answered leg or an ambiguous cause ends the chain conservatively. No advance is inferred from a delivery timeout or uncertain HTTP response.

Signed intake still verifies carrier account/connection/session/key. Related events require the exact attempt state, destination, submitted command and unique child. Old failed-attempt bridge evidence rejects. Duplicate event receipts cannot enqueue duplicate fallbacks. Parent bridge notices alone do not qualify these calls. A known terminal leg can supply reordered bridge proof within its original settlement grace only if no later attempt exists and the event precedes the recorded ending. Failed-leg bridges remain rejected. Only an accepted child bridge supplies the start; signed parent/accepted-child ending supplies the end. Existing settlement grace and original renter qualification apply once. Exhaustion queues hang-up and waits for signed completion. Six-hour abandoned cleanup marks a pending application call missed with zero duration, requests hang-up and releases reservations; it never synthesizes billable duration.

Settings show up to 500 fallback attempt rows; call details fetch owned call-specific evidence. They are bounded operational evidence, not a full-history timing report. Basic single-leg timing projections remain separate.

## Twilio simultaneous routing

RINGONYX_TWILIO_SIMULTANEOUS_ENABLED defaults off. Supported renter numbers with a ring-all site policy render one Dial with up to ten Number elements. The minimum selected member timeout is shared by that Dial; individual concurrent timeouts are not claimed. The receiving number remains caller ID. Buyer routing, recording-enabled sites and attached menus/groups/rules/flows are excluded from this executor; destination press-one and original-caller-ID targets are not selected.

All registered selected targets reserve capacity atomically in the inbound transaction. Their reservations participate in existing concurrency/period caps. Each Number has a signed target-screening callback. Screening validates parent/destination/unique child, rejects a stopped or completed session, and rechecks eligibility while excluding only this call's own reservations. Carrier selection determines the winner; screening by itself does not create a charge.

Final signed completion requires parent identity, a valid duration, explicit bridge proof and the selected child from an allowed screening response. It retains an immutable fingerprint and exact replay response. Loser reservations release; the winner's ordinary target evidence is retained for qualification/reporting. Legacy completion is rejected for these sessions. Parent-ending notices allow a two-minute final-evidence grace; missing final evidence or six-hour abandonment closes as missed without inventing talk duration.

Call detail shows the ring-group timeout and destination screening state. The scoped evidence API returns up to 500 rows without child IDs or callback nonces. Existing sequential/basic executors keep their paths when these switches are off.

## Local validation and boundaries

Signed local HTTP tests exercise fallback advance/replay, submitted-command checks, wrong nonce/stale bridges, exhaustion, original-contract settlement, simultaneous TwiML, own-capacity exclusion, child conflicts, legacy bypass rejection and exactly-once charges. Configuration and live carrier verification stay deferred. Full advanced routing parity is not claimed.

Contracts: https://developers.telnyx.com/api-reference/call-commands/transfer-call and https://www.twilio.com/docs/voice/twiml/dial .

## Later Telnyx parallel/composition continuation

Telnyx simultaneous linked Dial execution and supported buyer/group/routing-only flow composition now have application code. The earlier exclusions above describe the original checkpoint and are superseded only for the supported subsets in TELNYX_PARALLEL.md and CARRIER_COMPOSITION.md. Full interactive/media flows, mixed nested batches and cross-buyer financial reassignment remain open.

## Interactive/mixed/cross-buyer continuation

Twilio interactive/media flow execution and barrier-based mixed group batches now have application code, while Telnyx sequential routes support explicitly reviewed pre-bridge cross-buyer reassignment. Earlier exclusions are superseded only for those subsets. See INTERACTIVE_FLOWS.md and CROSS_BUYER_ROUTING.md. Telnyx graph/batch execution, external-action nodes and simultaneous cross-buyer financial assignment remain open.
