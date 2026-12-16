# Connected customer payments

Application code is built; configuration and live verification are deferred.

## Deferred environment

- RINGONYX_STRIPE_CONNECT_ENABLED=true: independently opts into merchant account/onboarding/checkout/refund API operations.
- RINGONYX_STRIPE_SECRET_KEY: platform Connect key, retained in environment only.
- RINGONYX_STRIPE_CONNECT_WEBHOOK_SECRET: separate connected-account webhook signing secret.
- RINGONYX_APP_ORIGIN: trusted bare HTTPS customer-app origin.
- RINGONYX_STRIPE_LIVE=true only when a live deployment is deliberately configured; default test mode.

Use the separate raw-body `/webhooks/stripe-connect` endpoint for connected-account events. The existing `/webhooks/stripe` handles platform wallet/subscription events with its own secret. Do not reuse a different endpoint's signing secret.

## Application workflow

An owner creates a US/Canada Standard merchant account, follows a validated connect.stripe.com onboarding link and refreshes capabilities. Ringonyx sends no bank details or legal acceptance automatically. The implementation uses the still-supported `type=standard` creation parameter, deprecated by Stripe in favor of controller parameters; the API version is pinned to 2026-11-18.endive. Existing Stripe accounts require a future OAuth workflow, not entering an arbitrary account ID. Known-ID recovery only accepts an account with the retained Ringonyx workspace/creation metadata and matching country/type.

For unpaid buyer/renter invoices the owner creates a USD card Checkout link scoped directly to that merchant. No application fee is added. Known-session recovery verifies metadata, exact balance quote, currency/mode and merchant identities. Signed or canonical GET paid completion applies a single invoice payment. Browser redirects do not prove payment. Overpayments after concurrent manual payments/voiding require refund review and are not credited twice. Buyer/renter portals expose only their matching active owner-issued links for the exact outstanding invoice balance; paid/changed balances hide them. Owners can also distribute links manually. No emails are sent by this feature.

Refund requests retain unique references and provider IDs. Signed cumulative charge receipts or known-refund plus charge reconciliation append net invoice reversals. A request response alone does not reverse invoice entries. Original positive payments are preserved. Reservations prevent overlapping refund requests. Early signed refunds are retained up to 30 days by maintenance. Uncertain requests retain stable keys and are not blindly recreated after 23 hours.

## Limits

No customer-created payment sessions, existing-account OAuth, chargeback/dispute settlement, automatic tax, alternative currencies/methods, application fees, automatic publisher transfers or wallet auto-recharge is implemented here. Stripe Standard-account payouts are controlled in Stripe, not scheduled by Ringonyx. No production keys/settings or live provider verification were performed during development.

## Primary references

- https://docs.stripe.com/api/accounts/create
- https://docs.stripe.com/api/account_links/create
- https://docs.stripe.com/connect/direct-charges.md?platform=web&ui=stripe-hosted
