# Private historical recording imports

Call detail pages for CSV-imported historical calls now offer a separate explicit authorization to download a retained recording URL. Importing call metadata alone never starts a download. These operations create no charges, invoices, conversions or call-completion events.

## Deferred configuration

Requires `RINGONYX_RECORDING_IMPORT_ENABLED=true`, `RINGONYX_DELIVERY_ENABLED=true` and an exact comma-separated `RINGONYX_RECORDING_IMPORT_HOSTS` list. Public or signed HTTPS MP3/WAV URLs are supported; no provider credentials or authorization headers are added. Every redirect destination needs its own allowed hostname. URL credentials, fragments and nonstandard ports are rejected. Configuration and live verification were not performed.

Downloads pin public IPv4 answers, validate TLS, reject a DNS set containing any nonpublic address, cap redirects at two and files at 10 MB, and require matching MP3/WAV MIME/signature evidence. Tokens in signed source URLs stay in existing import metadata and never appear in status APIs. Worker errors use a fixed message that cannot echo the private URL.

## Authorization and lifecycle

Call-operation permission and explicit consent are required to queue. Actor/decision history is retained. The worker claims at most two recordings/pass with five-minute leases and five bounded attempts. Only GET downloads repeat after uncertainty. A completed private upload and its job receipt commit atomically.

Canceling invalidates the lease; a later in-flight response cannot store audio. A canceled job needs fresh consent to reauthorize. Failed current unimported jobs can retry under existing authorization. Original call dates govern retention rather than download dates. The workspace recording policy defaults to 180 days; no-expiry policy remains an explicit owner choice. Expired/deleted tombstones cannot revive when retention changes later. Audio storage is bounded at 100 MB/workspace and 500 MB globally across existing recordings.

Stored audio uses the existing authenticated recording endpoint and range handling. Imported calls have no inferred renter assignment, so importing a file does not grant a renter access.

## API

- GET `/api/recording-imports?call=<id>`: owned host/source/status/authorization metadata, no URL token.
- POST `/api/recording-imports/queue`: `{call,consent:true}`; explicit reauthorization also uses this route.
- POST `/api/recording-imports/cancel`: `{call}`.
- POST `/api/recording-imports/retry`: `{call}` for a failed current unimported job.

81 automated tests pass, including mocked media downloads and local HTTP controls with configuration disabled. No real recording was fetched. Provider-specific authenticated protocols, graph/media execution and other application gaps remain in CALLVANE_PARITY.md.


## Owner-authorized saved logins — 2026-12-16

Historical imports now optionally use an owned encrypted basic, bearer or custom-header login. Only the owner can select/authorize a login. The call page lists only supported logins for the exact source host. Query-string credentials are not supported by this new path; existing source URL parameters stay private under existing behavior. Credentials are resolved only for dispatch and their encrypted vault version is fingerprinted at authorization. Changing the login, its host scope or secret requires canceling and explicitly reauthorizing. Existing unauthenticated jobs retain their behavior.

Each authenticated redirect stays on the original HTTPS origin; credentials are never forwarded to a CDN/other origin even when separately allowlisted. Every hop still uses public-IPv4 DNS checks, pinned TLS requests, global switches, allowed hosts, byte/type bounds and current authorization/lease checks. Vault identity is rechecked after download before storage. Cancellation or rotation during download prevents storage but cannot recall a request already sent. Source credentials, headers and fingerprints are omitted from status responses. Local storage remains private and retains the original call date. No call charge, invoice, conversion or carrier operation is created.

Three new tests cover real encrypted-vault grants, owner/workspace/host restrictions, secret rotation, same-origin redirects, cross-origin non-forwarding and in-flight storage fencing. Configuration and live downloads remain deferred. Vendor-specific source token acquisition/refresh or proprietary recording protocols remain open; this implements standard HTTPS saved-login authorization only.
