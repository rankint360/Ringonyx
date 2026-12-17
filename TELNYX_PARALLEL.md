# Telnyx simultaneous routing

The RINGONYX_TELNYX_SIMULTANEOUS_ENABLED switch defaults off and affects new plans. No switch or carrier connection was enabled during development. Basic renter ring-all policies support up to ten distinct US/Canada phone destinations. Supported composed plans use the additional composition switch described in CARRIER_COMPOSITION.md.

Each destination has a separate durable native Dial job, stable command ID and callback-state nonce. Requests use the configured connection, the receiving number as caller ID, the original parent link, bridge_on_answer and prevent_double_bridge. There is no original-caller-ID diversion or automatic media/recording. Target schedules, caps, blocking/screening, quarantine and pause are rechecked at dispatch. Registered selected targets and group ancestors reserve capacity; their own reservations are excluded only during their eligibility check. Each leg retains its own bounded timeout.

Only a signed matching child bridge from a submitted job selects a winner. Parent bridge notifications alone are insufficient. Destination pickup alone is not a charge. Child identities cannot cross parallel/fallback/basic sessions. Loser jobs not yet sent are canceled. Known losers receive separately authorized hang-up jobs; late child initiation is cleaned up even after parent settlement. Cleanup jobs can control only their retained child identities. Parent termination prevents later winners and new dispatch.

If two distinct children supply bridge proofs, evidence is retained with a bridge-conflict flag and the parent/legs are stopped. An unresolved call with conflicting proof does not automatically qualify. A conflict discovered after settlement remains visible for review and does not silently reverse an invoice or wallet. Provider responses and webhook order are not used to invent missing talk time.

Signed winner/parent ending and the existing settlement grace drive exactly-once qualification. Unbridged ready/dialing plans expire after five minutes with zero application duration and queued cleanup. Abandoned bridged sessions use a six-hour boundary. Missing cleanup receipts remain operationally visible; no provider outcome is inferred. Different destinations retain ordinary target accounting evidence after the winner ends.

Settings and call details show bounded scoped leg evidence, winner/conflict status and composition summaries without callback nonces or control IDs. The /api/voice/telnyx-parallel endpoint accepts an owned call filter. Configuration, provider activation, visual acceptance and live tests remain deferred.

Contracts: https://developers.telnyx.com/api-reference/call-commands/dial and https://developers.telnyx.com/api-reference/call-commands/bridge-calls .
