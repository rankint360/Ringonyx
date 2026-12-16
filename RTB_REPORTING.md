# Full-period bidding evidence

The Live bidding page now uses GET /api/rtb-report and /api/rtb-report.csv. Existing /api/rtb-metrics remains for compatibility. Reading the new report never expires/settles auctions, queues jobs or places calls.

Filters use UTC calendar dates, matching existing publisher daily counters. Summary totals cover every matching auction/target. Auctions, buyer aggregates and individual bid evidence are separately paginated in 100-row pages with complete streamed CSV exports. Selecting an auction scopes individual bids; foreign workspace auction IDs fail. Publisher ping/post counters are omitted when an individual auction is selected because those counters cannot be attributed to that auction.

Response categories distinguish on-time, late, pending, delivery error and no response. Zero-cent responses count as responses, not missing bids. Queued/sending jobs past their auction deadline are not labeled pending. Awards use stored network winners; reports do not predict a winner or mutate accounting. No raw provider errors, credentials or source payloads are exposed by this report.

The page guards stale request responses and exports the applied filters. Pagination traverses existing persisted data; this is not an immutable snapshot during concurrent auction updates. Live call bridging, provider configuration and live acceptance remain deferred/open.

Two tests cover 1,205 auctions beyond prior windows, complete traversal/export, isolation, exact date validation, open-auction nonmutation, response categories, award evidence and authenticated HTTP/CSV endpoints. All 107 automated tests pass with local fixtures only. No external request or spending occurred.
