# Migration mapping history and nested groups

The migration page uses `GET /api/migration/objects` for complete mapping traversal. Optional exact `namespace`, `kind`, `limit` (1–250, default 100) and opaque `cursor` select a page. Cursors bind account/filter identity and the first page row-ID ceiling. New imports do not enter an ongoing traversal; restart to see them. The legacy `/api/migration` summary still returns recent bounded lists.

`GET /api/migration/objects.csv` exports all matching mappings at a captured ceiling, fetching batches of 250 and respecting stream backpressure/disconnect. Both endpoints require the actual workspace owner. CSV includes namespace, kind, source_id, local_id and created only. No tokens, raw source objects or fingerprints are exported.

Offline JSON exports now accept `groups` rows with id, name, members (source target-ID array), children (source group-ID array), strategy and weights (source-ID-to-integer object). Arrays and weights can also be JSON strings from mapped source fields. Up to 100 combined members/children and weights 1–100 apply. References must exist in the same preview or matching earlier namespace import. Source target/group IDs used within one group must be distinct. New hierarchy cycles and more than eight levels fail preview; final existing hierarchy constraints recheck atomically at commit. Group creation is two-pass, so parent-before-child export order is supported.

Imports do not attach groups to numbers; imported targets remain paused. Strategies and weights are retained for explicit later review. Existing source fingerprints reject changed imports; unchanged earlier groups are reused without rewriting local edits. No arbitrary provider schema is guessed, source token persisted, external request issued or carrier feature enabled.

Signed-in HTTP coverage traverses 1,005 mappings, verifies captured snapshots, filters, malformed/foreign cursors and complete CSV output, and checks nested group import/replay/cycles/missing references/changed-source conflicts. Remote Ringba pagination/export jobs and flow graph import remain open.

## Explicit flow definitions

Offline exports also accept `flows` rows with id, name and definition. Definition is an object or JSON string using the existing Ringonyx graph schema. Preview runs the shared structural validator with source target/group references; commit resolves them to local owned IDs and creates a versioned flow. Imported flows remain unattached. Source audio, credential and value-list references are rejected and must be configured locally. Webhook/profile nodes retain unexecuted simulation semantics; import never dispatches them. Arbitrary vendor graph schemas are not automatically inferred.

Tests cover menu/group/target reference remapping, replay and unsafe source-audio/unknown-edge rejection. Live graph speech/media/external actions, source pagination/export jobs and automatic vendor-schema interpretation remain open.
