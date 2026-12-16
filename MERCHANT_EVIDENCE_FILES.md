# Private merchant evidence files

Customer payments supports private PDF/JPEG/PNG evidence files up to 3 MB from `/messages/uploads`. Files are signature/type checked by the existing private upload library. A preparation records source ID, SHA-256, byte size/type, unique generated filename, merchant/test-live identity, actor, explicit transfer/retention consent and replay reference. No upload occurs during preparation.

An explicit confirmation claims one multipart POST to `https://files.stripe.com/v1/files` with purpose=dispute_evidence and the connected-account header. No file_link_data or public links are created. Configuration preflight occurs before claiming; source bytes are rechecked. An attempted POST is never automatically or manually repeated through the same intent. Lost outcomes require canonical recovery with the known Stripe file ID.

Verification uses `GET https://api.stripe.com/v1/files/{id}` followed by private content retrieval at the exact constructed files.stripe.com contents endpoint. Redirects are refused, each request has a deadline, downloaded bytes are bounded to 3 MB, and the SHA-256 must match the retained original. Exact purpose/filename/size/type/URL/expiry and merchant identity are checked. The configured platform key is never forwarded to an arbitrary provider-returned host.

Verified unexpired receipts can be selected for cancellation_policy, customer_communication, customer_signature, duplicate_charge_documentation, receipt, refund_policy, service_documentation, shipping_documentation and uncategorized_file. Local receipt IDs are resolved to provider IDs only for the owned merchant. The dispute review remains immutable and its file authorizations are checked again after canonical dispute refresh and before dispatch.

Local revocation prevents new attachment use and an in-flight verification from reauthorizing a receipt. It does not delete the already uploaded Stripe copy or reverse an existing provider staging/bank submission. Deleting/expiring the original private-library object likewise does not delete the consented Stripe copy. Provider expiry is retained and enforced independently. No remote-delete contract is invented.

Owner-only operations under `/api/merchant-payments/`: evidence-file-prepare, evidence-file-upload, evidence-file-reconcile and evidence-file-revoke. All use existing deferred Connect settings. The UI supports private file selection, explicit upload confirmation, known-ID recovery, expiry status, revocation and evidence field mapping. Existing source files and provider copies remain private; no MMS share is needed.

Mocked tests cover owner/tenant/merchant scope, consent, disabled preflight, source identity, exact content verification, lost upload responses, no repeat POST, provider expiry, deletion, in-flight revocation and attachment dispatch guards. Native multipart/account headers/canonical reads/private downloads are also mocked. No real file transfer, fees, bank submission, configuration or live verification occurred.

Provider references: https://docs.stripe.com/api/files/create and https://docs.stripe.com/api/files/retrieve .
