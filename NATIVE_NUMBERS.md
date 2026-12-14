# Native Telnyx number operations

Application code and mocked tests only. Configuration and live verification are deferred.

Owners queue a quoted purchase/release in Number management and explicitly submit it at `/numbers/native`. The encrypted native carrier connection must have service `telnyx`, API key and `numberOperations:true`. Global `RINGONYX_DELIVERY_ENABLED=true` and `api.telnyx.com` in `RINGONYX_DELIVERY_HOSTS` independently gate requests. Optional connectionId/messagingProfileId are included in purchase orders. No configuration was changed during development.

Submission records intent before the external request. An uncertain POST/DELETE is never automatically resubmitted. Purchase reconciliation reads the provider order and requires matching ID, customer reference, phone and successful regulatory requirements. Owners must supply the order ID after a response is lost. A changed API key blocks reconciliation pending platform review. Generic retry/cancel cannot reset native attempts.

Purchases use a recent five-minute inventory quote and reserve activation plus first month. Successful acquisition captures that reservation and registers the number quarantined. Native purchase proof authorizes later release; legacy or imported numbers cannot be released through this adapter. Release refuses active local calls, identifies the exact provider number, quarantines routing and stops recorded fees only after confirmed deletion/absence. Carrier prices/fees and operational behavior still require live verification; no provider-side price ceiling is claimed.

Future native purchases enroll at the quoted monthly retail amount. Monthly UTC day anchors survive short months. Full-worker/maintenance runs debit available wallet balance once per due cycle; delivery-only workers do not run financial renewals. Insufficient funds preserve the unpaid due date and quarantine calls; carriers may keep billing the platform until number release. Funding does not automatically re-enable routing. Confirmed release ends renewal. At most 12 overdue cycles per number per pass are processed. No legacy numbers are enrolled automatically.

Porting cases at `/numbers/port` are local preparation/evidence records with private supporting documents. They do not submit an LOA, prove authorization, check portability or transfer a number. Native port eligibility/submission/status integration remains open. Files have signature/size checks but are not malware scanned or transcoded; downloads remain owner authenticated.

Provider references:
- https://developers.telnyx.com/api-reference/phone-number-orders/create-a-number-order
- https://developers.telnyx.com/docs/numbers/phone-numbers/number-orders
- https://developers.telnyx.com/api-reference/phone-number-configurations/delete-a-phone-number
