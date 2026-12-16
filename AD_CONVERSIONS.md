# Native qualified-call ad conversion uploads

Google Ads offline click conversions and Meta Conversions API application adapters are implemented. Provider configuration, actual data submission and live verification are deferred. This release changes no credentials or connection state.

## Eligible events

Only an answered, positive-revenue `call.completed` event backed by a signed Twilio/Telnyx call record is automatically queued to a native ad connection. Simulator calls, zero-revenue calls and form events are excluded. Google also requires a captured gclid/wbraid/gbraid in the retained call attribution. Gateway connections retain their existing event behavior.

Before dispatch, the adapter reads the call in the job's workspace, verifies its carrier marker, actual outcome and original ledger revenue, and requires the stable `call-completed:<call-id>` event identity. Google click IDs must match stored attribution. This prevents manually queued fabricated call values or simulator events from being submitted through the native adapter. Completion time is snapshotted in the queued payload and reused on retries. Conversion amounts represent recorded call revenue in USD, not cash collected or publisher profit.

## Deferred Google Ads configuration

Use native provider `google-ads`, an exact endpoint of `https://googleads.googleapis.com/<apiVersion>/customers/<customerId>:uploadClickConversions`, and encrypted credentials containing:

- `service`: `google-ads-offline`
- `apiVersion`: a supported explicitly selected API version (the mocked contract fixture uses `v26`)
- `customerId`: ten digits without separators
- `conversionActionId`: the configured offline conversion action ID
- `accessToken` and `developerToken`; optional ten-digit `loginCustomerId`
- `adUserDataConsent:true`: an explicit configuration assertion that the uploaded advertising data has the required permission
- Optional `adPersonalization:true`; omitted/false sends DENIED for personalization

No defaults enable consent. The uploader sends one click conversion with UTC offset, USD value, stable order ID, captured click ID and explicit consent. It verifies the matching action/time/click in the response. HTTP 200 with a nonzero partialFailureError, empty result or mismatched identity is not success. OAuth acquisition/automatic refresh, account/action discovery, enhanced user-identifier uploads, adjustments/retractions and downstream attribution diagnostics remain outside this adapter.

## Deferred Meta configuration

Use native provider `meta`, exact endpoint `https://graph.facebook.com/<apiVersion>/<pixelId>/events`, and encrypted credentials `service:meta-conversions`, explicit `apiVersion`, numeric `pixelId`, `accessToken`, and `adUserDataConsent:true`. The mocked fixture uses `v25.0`; no automatic API-version upgrades occur.

The adapter sends one Lead event with phone_call action source, original completion timestamp, stable event ID and USD revenue. It uses the signed-carrier caller number from the workspace database and hashes normalized digits with SHA-256 before transmission. Raw caller number, IP, user agent, recording, transcript and profile data are not sent. Access tokens are sent in the request body, not the URL or queued event. Missing caller identity or events older than seven days are rejected. A response must acknowledge one received event; an HTTP success with an error or zero events is not acknowledged.

## Delivery and receipts

Global delivery must be enabled and the exact provider hostname must be in the server allowlist. Each native service marker, consent setting and required credential must also be present. Existing configurations without these explicit fields cannot silently activate native uploads on deployment. Durable job IDs and stable provider order/event IDs are reused for retries. Credentials remain in the existing encrypted vault and are never returned by conversion reads.

`/settings/ad-conversions` shows connection state, the latest 100 provider acknowledgements and latest 100 jobs/errors. Accepted responses produce workspace-scoped once-only receipts after identity validation. Receipt means API acknowledgement, not matched attribution or bidding success. A lost response or provider duplicate-order rejection may require external review; Ringonyx does not fabricate an acknowledgement. Refund, dispute and later qualification changes do not automatically retract past ad conversions in this release.

Primary contracts: https://developers.google.com/google-ads/api/docs/conversions/upload-offline and https://developers.facebook.com/documentation/ads-commerce/conversions-api/using-the-api . All calls in development tests are mocked or locally signed fixtures. No ad account access, external upload, configuration change or CallVane spending occurred.
