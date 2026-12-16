# Routing history and explicit rule auctions

Routing rules retain immutable revisions. The rule editor lists 50 revisions per page, opens a revision for inspection and restores it into a new revision only when the current revision still matches. Restore preserves the rule's active, paused or archived state and revalidates referenced targets and configuration. Existing clients may save without an expected revision; the editor and restore workflow use conflict checks.

Bidding controls are disabled by default. Enabled rules store a floor in integer USD cents (0–1,000,000) and a timeout (200–10,000 milliseconds). An owner or operator explicitly confirms a standalone auction from a bound number, publisher offer and two-letter buyer coverage region. This is not an automatic inbound routing or carrier bridge switch.

The effective floor is the greater of the saved floor and publisher payout. Only buyers mapped by destination to currently eligible rule member targets are requested; fallback targets are excluded. The request snapshots the rule revision, target/buyer eligibility and reasons. A reference replays the original request; a conflicting site, rule, offer, region, revision or caller rejects it. An optional US/Canada caller affects local eligibility but is never included in bidder requests or report evidence. Its private pending context is deleted when award processing completes.

Timely positive accepted bids undergo final checks against the original rule binding and revision, number quarantine and original target eligibility. Existing award processing then rechecks buyer pause, region, budgets and caps and reserves the winner. Initial evidence and final rule checks appear in the selected RTB auction report. A successful auction does not itself create a tracking call, recording, charge, payout or live bridge. Existing network completion remains the separate settlement path.

API routes:

- `GET /api/routing-rules/versions?id=<rule>&page=1`
- `GET /api/routing-rules/version?id=<rule>&revision=<revision>`
- `POST /api/routing-rules/restore` with `id`, `revision`, `expectedRevision`
- `GET /api/rule-auctions/options` returns owned publisher IDs, names and payout amounts only.
- `POST /api/routing-rules/auction` requires explicit confirmation and request terms.
- `GET /api/rule-auctions/evidence?auction=<id>` returns owned evidence; ordinary auctions return null.

Validation: all 122 local tests pass. Local signed fixtures cover candidate scoping, callbacks, final eligibility changes and accounting boundaries. Provider credentials, live execution, production configuration and visual acceptance remain deferred.
