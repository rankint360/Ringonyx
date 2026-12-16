# Existing-account Stripe authorization

The customer-payments page offers an existing Standard-account authorization flow in addition to creating a new merchant. It is restricted to the actual workspace owner. Nothing was enabled or registered in production.

Deferred configuration: existing Connect settings plus `RINGONYX_STRIPE_CONNECT_CLIENT_ID` and the exact Stripe-registered callback `<RINGONYX_APP_ORIGIN>/api/merchant-payments/oauth-callback`. The origin must be bare HTTPS. Current Stripe availability/eligibility and configured test/live client ID need later verification. New accounts continue to use the existing hosted onboarding path.

POST `/api/merchant-payments/oauth-start` requires explicit authority consent. It creates owner/account-bound ten-minute random state, stores only its SHA-256 hash, snapshots configuration and returns the fixed Stripe authorize URL with read_write scope. There is no caller-supplied redirect. Existing merchant creation/bindings cannot be replaced; revoked OAuth bindings can authorize the same account again.

GET callback requires the same signed-in owner and workspace and a valid unused state. Duplicate query parameters are rejected. Denial closes pending state. Token exchange is claimed before POST, once only. Lost responses become uncertain and require a new authorization; codes are never retried automatically. Granted Stripe account ID, exact scope, bearer token type and mode are checked. Access tokens, refresh tokens and codes are not stored. Platform-key GET retrieves the canonical account, requires the exact Standard US/Canada identity, and can be retried after a read interruption without exchanging the code again.

Atomic binding prevents cross-workspace reuse and silent replacement. Existing account metadata is not rewritten. Subsequent account reads and signed updates validate the retained OAuth identity/country/type. Signed deauthorization blocks further submissions, while late account-updated events cannot re-enable a disconnected binding. Owner-initiated canonical reconciliation or fresh OAuth must restore it. Historical payment/refund receipts still reconcile through the existing signed accounting paths.

Callbacks use no-store/no-referrer response policy and redirect away from successful/denied code URLs. Attempt history exposes bounded state/time/account summaries, not state hashes or provider tokens. Expiration runs through normal maintenance. No tokens or new credentials were configured during development.

Three mocked tests cover owner/account/actor state boundaries, expiry/supersession/configuration changes, denial, wrong mode/scope, uncertain exchanges, account-read retry, code/token non-storage, account reuse, canonical refresh and revoked-account reconnect. Live configuration/verification, Stripe eligibility and chargeback handling remain deferred or open as indicated in CALLVANE_PARITY.md.

Provider reference: https://docs.stripe.com/connect/oauth-reference and https://docs.stripe.com/connect/oauth-standard-accounts .
