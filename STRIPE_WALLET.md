# Platform wallet payments

Application code only; configuration and live verification are deferred.

Workspace owners create wallet deposit requests and open `/payments` to start a hosted checkout. The server determines the USD amount. Only a matching signed paid checkout event credits funds; the browser return URL never credits the wallet. Platform administrators can request refunds. Wallet adjustments follow signed cumulative refund events, including refunds received before checkout completion. Refunds may make a spent wallet negative. Unknown or mismatched payment identities require reconciliation.

Deferred platform environment: `RINGONYX_STRIPE_ENABLED=true`, `RINGONYX_STRIPE_SECRET_KEY`, `RINGONYX_STRIPE_WEBHOOK_SECRET`, `RINGONYX_STRIPE_LIVE=true` only for intentional live mode, and bare HTTPS `RINGONYX_APP_ORIGIN` (default https://app.ringonyx.com). Credentials belong to the platform merchant, never a customer-controlled connection. Webhook path: `/webhooks/stripe`. No credentials were configured during development.

Checkout requests use stable idempotency keys. Ambiguous attempts older than 23 hours require manual reconciliation. Unmatched early refund evidence expires after 30 days; longer delays require manual investigation. Pending refund retries retain their original identity. No saved cards, off-session charging, subscriptions, Connect accounts, buyer invoice collection, publisher payouts, chargeback processing or automatic dispute handling are implemented by this module.

API requests pin Stripe version `2026-11-18.endive`. Source references: https://docs.stripe.com/api/checkout/sessions/create and https://docs.stripe.com/events/manage-webhook-endpoints . Tests mock all outbound requests; real merchant/payment behavior remains unverified.

Recurring platform plan subscriptions are now implemented separately in STRIPE_SUBSCRIPTIONS.md. Wallet deposits and plan payments remain independent ledgers; plan payments do not fund wallets.
