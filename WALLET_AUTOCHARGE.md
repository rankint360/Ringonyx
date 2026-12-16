# Saved-card wallet recharge

Application code is built. Configuration and live verification are deferred.

## Deferred configuration

RINGONYX_STRIPE_AUTOCHARGE_ENABLED=true independently enables saved-card setup and automatic charging. It uses the existing platform RINGONYX_STRIPE_SECRET_KEY, RINGONYX_STRIPE_WEBHOOK_SECRET, RINGONYX_APP_ORIGIN and RINGONYX_STRIPE_LIVE mode. Platform wallet Checkout/refund operations still use RINGONYX_STRIPE_ENABLED. No environment, provider key or live webhook was changed in this build.

The existing `/webhooks/stripe` now also accepts matched platform PaymentIntent status events for automatic deposits. Connected merchant events use the separate Connect endpoint and signing secret. Do not mix those secrets.

## Workflow and limits

An owner opts into hosted card saving, completes Stripe Checkout in setup mode and explicitly verifies the returned setup. Customer, session, SetupIntent and card-method identities and mode must match retained workspace metadata. The stored card is disabled for automatic charging until the owner separately accepts an amount, threshold, UTC daily cap and cooldown. Consent history preserves the actor, amounts and time. Default is off. Minimum recharge is 50 cents, maximum recharge/daily cap is 1,000,000 cents and cooldown is 60–10,080 minutes.

Maintenance or either running worker scans consenting low-balance workspaces. Pending manual wallet deposits are excluded. At most five eligible native charge attempts are submitted in one pass. Attempted amounts, including failed/uncertain submissions, count toward the UTC daily cap. There is no automatic backfill or aggressive retry. Each payment snapshots its authorization/customer/method/amount/mode before the API request. Unknown results and authentication/decline responses pause future charging. Owner recovery uses a known PaymentIntent ID and exact account-scoped GET evidence. Hosted card setup/customer creation retries stop after 23 hours unless a known provider identity is reconciled.

Verified successful PaymentIntent evidence credits the same existing wallet settlement ledger once. Signed refunds, including refunds received before success, use the existing wallet refund reconciliation. A signed late success still credits an in-flight payment after recharge has been paused. Webhook ordering cannot regress success to processing. Manual wallet Checkout cannot take over the same automatic deposit request.

Disabling prevents new submissions; it cannot recall a payment already sent. Forgetting a card removes Ringonyx's local charging reference and consent but does not detach it from the dedicated Stripe customer. Raw card data and client secrets are never returned or stored. An authentication-required payment does not expose a client secret or automatically attempt 3DS; reconcile it or use a separate owner-initiated wallet deposit. Automatic provider-card detachment and an embedded authentication recovery flow remain open.

## References

- https://docs.stripe.com/payments/save-and-reuse?platform=web&ui=stripe-hosted
- https://docs.stripe.com/api/payment_intents/create
