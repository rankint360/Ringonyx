# Recurring platform plan subscriptions

Application code and mocked verification only; configuration and live verification are deferred.

Owner page: `/settings/subscription`. Plans use existing catalog amounts and monthly USD card subscriptions. Checkout creation uses a server-owned subscription payment request, fixed quantity and a stable idempotency key. Exact initial price/mode/metadata must match. Other workspaces, parallel unresolved checkouts and active recurring subscriptions cannot be substituted. A known interrupted session can be recovered by GET lookup after entering its session ID; that lookup never grants paid access.

Deferred environment: `RINGONYX_STRIPE_SUBSCRIPTIONS_ENABLED=true`, platform `RINGONYX_STRIPE_SECRET_KEY`, `RINGONYX_STRIPE_WEBHOOK_SECRET`, `RINGONYX_STRIPE_LIVE` and bare HTTPS `RINGONYX_APP_ORIGIN`. The wallet enable flag does not automatically enable subscriptions. The existing `/webhooks/stripe` endpoint routes signed events to independent wallet and plan handlers. No credentials or flags were configured during development.

Checkout completion establishes the exact subscription/customer binding. Only matching signed `invoice.paid` evidence grants the paid monthly period, at the original checkout price. The module expects one complete invoice line and a 27–32-day monthly period, without tax, discounts, proration or extra line items. Unsupported amounts/shapes are retained for review. Unmatched early invoice evidence expires after 30 days; longer webhook outages require manual investigation. Ambiguous Checkout attempts older than 23 hours require session recovery/platform review before retry.

Canceling calls Stripe with `cancel_at_period_end=true`. Paid access remains until its recorded period ends. Failed renewal does not extend access. Native subscriptions suppress local duplicate renewal payment requests and prohibit local-only cancellation. A new subscription is allowed only after the old provider subscription ends and its paid period finishes. Previous bindings are archived, so late old cancellation events cannot cancel a replacement. Wallet funding is unaffected.

Remaining billing work: add-ons, mid-cycle plan changes/proration, discount/tax workflows, subscription refunds/chargebacks, saved-card wallet auto-recharge, connected merchant invoice collection and publisher transfers. Operator review is required for unsupported provider changes, extra initial payments or long-delayed events. Real Stripe account/webhook version behavior remains unverified.

API version: `2026-11-18.endive`. Provider references:
- https://docs.stripe.com/api/checkout/sessions/create
- https://docs.stripe.com/api/invoices/object
- https://docs.stripe.com/api/subscriptions/object
