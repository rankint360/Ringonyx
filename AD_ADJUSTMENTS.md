# Google Ads adjustment workflow

Owners can retract or restate a confirmed Google conversion from `/settings/ad-conversions`. `POST /api/ad-conversions/adjust` accepts original delivery-job ID, mode RETRACTION/RESTATEMENT, integer cents for restatement, a reason, explicit consent and a replay reference. It queues an advertising-reporting operation only. It never refunds customer payments or changes charges/invoices/wallets.

Only original Google acknowledgements retaining exact endpoint, conversion action and submitted order ID can be adjusted. Older receipts lack this proof and require separate provider review. Restatement values are USD cents from zero through the original uploaded value. No conversion is fabricated from simulation or imported history. Each original permits one unresolved adjustment. An acknowledged retraction closes future adjustments for that original in this workflow. Later acknowledged restatements can be followed by another explicit review at a later second.

Jobs use the existing Google native connection, delivery switch, credentials and host allowlist; no configuration was changed. Gateway transport is rejected. Dispatch requires the same original customer/version/action destination and retained row authorization. The adapter posts one conversionAdjustments element to uploadConversionAdjustments with the stable order ID, explicit adjustment time/type, partialFailure=true and optional restatementValue. Credentials are never placed in public state or payloads. There are no automatic refund-to-ad-reporting hooks.

Google must acknowledge exactly one matching conversionAction/orderId/adjustmentType/adjustmentDateTime with no partial failure. HTTP success alone is insufficient. Retries retain the same body identity. Unknown/lost responses and provider duplicate errors remain pending/failed for explicit review; they are not declared successful. No canonical provider adjustment-read API is assumed. Ordinary delivery retries apply.

`POST /api/ad-conversions/cancel` can cancel only a queued job with zero attempts. Sending, acknowledged and possibly submitted jobs cannot be undone locally. Cancellation revokes native authorization. Exact replay references deduplicate requests; changed replay content conflicts. Workspace owner checks are enforced at the HTTP boundary independently of projected admin roles.

Two mocked native-delivery tests cover tenant/owner/consent/value checks, exact replay, pending/final guards, cancellation, partial failure, mismatched receipts, changed destinations and stable retries. Real Google Ads eligibility, API access/version, attribution, processing windows and live outcomes remain deferred verification. Meta adjustments, enhanced conversion data and OAuth remain open.

Provider contracts: https://developers.google.com/google-ads/api/docs/conversions/upload-adjustments and https://developers.google.com/google-ads/api/reference/rpc/v26/ConversionAdjustmentResult .
