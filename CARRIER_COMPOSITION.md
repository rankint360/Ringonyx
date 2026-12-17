# Telnyx buyer, group and routing-only flow composition

RINGONYX_TELNYX_COMPOSITION_ENABLED defaults off. It is independent of the sequential fallback and simultaneous execution switches. Existing in-flight snapshots remain authoritative after a switch is disabled. These instructions document future configuration; no production setting was changed.

## Contracts

A buyer-composed call can route only to that buyer's explicitly saved primary destination or backup. It retains the original buyer reservation, minimum/repeat terms and budget/cap accounting. There is no transfer of financial responsibility between buyers and no simultaneous reservation of unrelated buyers. Paused or no-longer-pending buyer reservations prevent later dispatch. Terms edits do not reprice the retained reservation. Original renter billing assignments and qualification snapshots similarly survive a different selected group target.

## Groups

Supported root and homogeneous nested groups flatten into an immutable bounded sequential (11 destinations) or simultaneous (10 destinations) plan. Group membership/settings/hierarchy fingerprints and site bindings are retained. Current target and group eligibility is rechecked before dispatch. Reservations cover all pending selected target/group ancestors. Own-call reservations are excluded from their eligibility check, while other calls' reservations remain counted. The winning ordinary target/group evidence remains for later accounting and reporting.

Mixed sequential/ring-all nesting needs a batch executor and is rejected rather than flattened incorrectly. Rules also retain their revision fences where a supported routing-only decision is used; complete rule fallback/media composition is not claimed.

## Flow subset

Branch/list evaluation, deterministic split and target/group selection can feed a carrier plan. The actual source/caller context is used, and the original flow revision and decision evidence are retained. No live speech/menu answers, media playback, external webhook/profile work or voicemail is inferred from simulator traces. Encountering those nodes leaves the live call unrouted. This is composition of the supported selected path, not a full live graph interpreter or automatic re-entry into otherwise edges after a failed carrier attempt.

Current flow binding/revision, rule state/revision and group structure changes fence queued dispatch. These checks do not rewrite an in-flight call's original price or route snapshot. Call details summarize the mode, number of planned destinations and original contract, and owned reads expose the retained binding/revision references.

## Local coverage

Signed local HTTP fixtures cover native simultaneous request construction, winner/loser races, scoped cleanup after settlement, immutable identities, buyer backup settlement, flow-to-group dispatch, ancestor capacity, changed flow/group fences, unsupported external-step rejection, expiry and contradictory bridge proof. No CallVane records, source settings, production credentials or real carrier endpoints were changed or used.

## Interactive/mixed/cross-buyer continuation

Twilio interactive/media flow execution and barrier-based mixed group batches now have application code, while Telnyx sequential routes support explicitly reviewed pre-bridge cross-buyer reassignment. Earlier exclusions are superseded only for those subsets. See INTERACTIVE_FLOWS.md and CROSS_BUYER_ROUTING.md. Telnyx graph/batch execution, external-action nodes and simultaneous cross-buyer financial assignment remain open.
