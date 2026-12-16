# Stored flow split results

Call flows now link to /flows?view=experiments. GET /api/flow-experiments and /api/flow-experiments.csv provide 100-row result/evidence pages and complete streamed CSV exports, filtered by workspace-local call dates, owned flow and owned immutable revision.

Counts come only from retained flow evidence matched to the split step and configured path in that original revision. Repeated visits to the same path within a call are deduplicated. Duplicate configured destinations combine their weights. Versions/steps remain separate; paths with no selections in a recorded revision show zero. Malformed trace JSON and non-object trace entries are excluded. Workspace-owned flow and call identities are both checked.

Results show configured weight share, distinct calls on each path, answered/billable calls and recorded call revenue. Revenue includes local call charges and matching local-to-network call revenue, excluding booking charges and invoiced rent. These are current recorded amounts, not a financial settlement snapshot. A call visiting multiple paths/steps contributes to multiple groups; do not sum those rows as unique calls or additive revenue.

Stable caller/seed allocation can correlate repeated calls. These descriptive results do not establish statistical significance or causal improvements, select an automatic winner, modify weights, charge customers or execute a provider. The complete graph is still not executed by current live carrier adapters. No caller answers/transcripts are exposed in this view.

A 1,105-call fixture verifies deduplication, original revision weights, complete pagination/export, local midnight boundaries, cross-workspace exclusion, malformed traces and recorded network revenue. Authenticated HTTP/CSV/static-module checks pass. Carrier execution, configuration, live verification and source visual parity remain separate work.
