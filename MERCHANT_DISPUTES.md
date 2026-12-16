# Merchant chargebacks and text evidence

Connected-account charge.dispute.created/updated/closed/funds_withdrawn/funds_reinstated notices pass through the existing signed Stripe webhook and known merchant/test-live binding. Notices are retained separately and cannot overwrite canonical dispute state. Non-USD disputes are outside Ringonyx USD invoice checkout support and are ignored at notice intake.

Owner-only canonical reconciliation reads the exact dispute and charge using the connected account header, verifies identity/mode/currency/amount/payment intent, and links a matching Ringonyx checkout. Unlinked merchant payments cannot submit evidence. Current provider status, deadline, submission count and evidence are visible on customer payments. A dispute is not treated as a refund or an automatic reason to collect the invoice again; no wallet, invoice or call-charge entry changes.

Evidence preparation creates an immutable local review. Supported text fields: product_description, service_date, uncategorized_text, access_activity_log, cancellation_policy_disclosure, cancellation_rebuttal, duplicate_charge_explanation, refund_policy_disclosure, refund_refusal_explanation. Each is at most 20,000 characters; combined input at most 50,000. No file IDs or arbitrary evidence fields are accepted. The owner explicitly chooses staging (submit=false) or bank submission (submit=true), confirms authority and acknowledges applicable submission fees. The reviewed operation needs a second explicit confirmation before dispatch.

Dispatch re-reads canonical state and requires its retained snapshot to match the review, a live response deadline, eligible status and linked checkout. Specialized enhanced-evidence programs must be reviewed in Stripe and cannot be submitted by this adapter. A SQLite claim permits one POST only. Stable provider idempotency and Ringonyx request metadata identify it. Exact returned evidence and metadata must match; bank submissions additionally require an increased submission count.

A lost/invalid POST response becomes uncertain and blocks another dispatch. Explicit canonical reconciliation can confirm matching metadata/evidence/submission counts without repeating POST. If no matching proof is available, the operation remains unresolved for provider review. Only a local review that has not been claimed can be canceled. Existing provider evidence is displayed and included in the owner's review because Stripe submits the complete provider evidence packet.

APIs under `/api/merchant-payments/`: dispute-reconcile, dispute-prepare, dispute-dispatch, dispute-reconcile-request and dispute-cancel. All require the actual workspace owner at the HTTP boundary. Configuration uses existing deferred Connect settings. No provider calls or fees were incurred in development; tests mock all requests and verify signed webhook callback routing separately.

File evidence, specialized card-network evidence, bank-loss invoice decisions, acceptance/closing tools and platform-wallet/subscription chargebacks remain open. Provider reference: https://docs.stripe.com/api/disputes/object and https://docs.stripe.com/api/disputes/update .

## Private file-evidence continuation

PDF/JPEG/PNG evidence files up to 3 MB can now be prepared from the private upload library, explicitly uploaded to Stripe, and verified by canonical metadata plus a private downloaded-byte hash. Nine file fields can reference owned verified receipts. Revoked/expired receipts cannot be dispatched. See MERCHANT_EVIDENCE_FILES.md; earlier file-evidence limitations above are superseded by this continuation. Specialized evidence programs remain open.

## Loss-acceptance continuation

Owner-only dispute-close-prepare/dispute-close-dispatch/dispute-close-reconcile/dispute-close-cancel operations now support canonically linked needs_response disputes. Both preparation and dispatch require the exact ACCEPT LOSS acknowledgement, authority and a retained source snapshot. Closing and pending evidence operations mutually exclude one another. One POST is claimed; uncertain outcomes are recovered only by canonical reads and are never automatically reposted. Confirmed lost status does not establish who caused the outcome. Invoice/payment accounting is unchanged. Earlier acceptance/closing limitations are superseded for this supported state only. Provider contract: https://docs.stripe.com/api/disputes/close .
