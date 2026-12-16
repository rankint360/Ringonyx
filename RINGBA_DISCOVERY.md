# Read-only Ringba migration discovery

Application code only; source credentials, configuration and live verification remain deferred. No source token was entered or provider request made in this build.

## Collections

All requests use `GET https://api.ringba.com/v2/` plus one fixed path:

| Collection | Path |
| --- | --- |
| accounts | ringbaaccounts |
| campaigns | accountId/campaigns |
| numbers | accountId/numbers |
| targets | accountId/targets |
| buyers | accountId/Buyers |
| publishers | accountId/Publishers |
| campaign-detail | accountId/campaigns/campaignId |

Identifiers are validated and encoded. Campaign details require the capital CA prefix. Authentication uses a request-only Token header. Redirects, arbitrary hosts/paths and source mutations are unsupported. Calls have a 15-second timeout, 2 MB / 5,000-object bound, two-request in-process concurrency and 20 requests/minute/owner per process. Existing server enablement and exact api.ringba.com allowlisting remain required; none was enabled.

## Review before import

A response is not assumed to contain every source page. The UI labels it as one bounded response, allows raw JSON download, and can explicitly replace a supported collection in the editable object export. No import occurs until separate mapping, normalized preview and commit. Existing paused/quarantined resource creation, source ID replay/conflict checks and no-billing behavior apply.

Nested own scalar fields are supported to five path components, for example instructions.number. Prototype/inherited traversal and unsafe object keys are excluded. Array relationships, source graph/group semantics, pricing conversions and missing buyer phone mappings are not inferred. Review integer-cent prices and supported destinations before committing. Campaign-detail discovery exposes raw routes/settings for review; it does not claim automatic translation of every source configuration.

Actual workspace-owner authorization is enforced server-side. Tokens are not saved in the vault, database, audit payload or result. Other returned source data stays in the response/editor until the user explicitly stages supported normalized fields. The token field clears on submit.

77 tests pass, including mocked source HTTP and local UI checks. Pagination/export jobs, graph/group migration and remote recording import remain open.

Contract source: [Ringba public API documentation](https://developers.ringba.com/).
