# Native Salesforce lead upserts

The native Salesforce Lead adapter supports workspace-owned form captures/deliveries and admitted first-time answered carrier callers. Configuration, OAuth acquisition/refresh and live verification remain deferred. No source contact or credentials were uploaded during development.

## Deferred connection fields

Use an enabled native `salesforce` delivery connection. Its endpoint must equal `https://<instance>/services/data/<apiVersion>/sobjects/Lead`. Encrypted credentials require:

- `service:salesforce-leads`
- `instanceOrigin`: bare HTTPS Salesforce instance origin, with no trailing slash/path/port
- `apiVersion`: explicitly supported modern version 46 or newer (mocked fixture: `v66.0`)
- `externalIdField`: a configured custom Lead field API name ending in `__c`
- `externalIdUnique:true`: explicit assertion that the Salesforce field has both External ID and Unique attributes
- `shareContactData:true`: explicit permission to send these workspace contact fields
- `accessToken`: current access token
- `defaultCompany`: the operator's explicit required Company mapping
- `defaultLastName`: the operator's explicit placeholder label for phone callers without a name
- Optional `leadSource`: a valid configured Salesforce picklist value
- Optional `includeMessage:true` to include form message text; default is off

Global delivery and the exact instance hostname must independently be allowed. No new field or permission is enabled automatically. Existing old native credentials without these fields fail closed. Salesforce schema/custom fields, access-token refresh and organizational mappings require later configuration.

## Identity and data boundaries

Form payloads are re-read from the workspace's stored lead, rather than trusting manually queued contact fields. Delivery events must have a real local delivery record. A stable per-lead external identity is shared by capture/delivery retries. Names are sent as the supplied name in LastName (bounded to the field length), not parsed into an invented surname. Company and unknown-caller name labels must be supplied by configuration.

Native call jobs require an answered, positive-duration signed Twilio/Telnyx record. The first admitted answered caller is reserved under a workspace-scoped phone digest in the same local transaction as event queueing. Repeat/anonymous/simulated calls do not create more first-caller jobs. Its external identity includes that workspace digest, not a raw phone number. Dispatch rechecks the admitted carrier call and owned contact data. Admissions are retained so a failed original job can be retried explicitly rather than generating a second caller record.

Only Phone, Email, LastName, Company, optional LeadSource and the bounded source description are mapped. Call descriptions contain call ID, reported duration and source; recordings/transcripts/profiles are not sent. Form messages require the separate includeMessage setting. Cross-channel contact merging, two-way sync, tasks/opportunities, richer field mappings and HubSpot call engagements remain separate work.

## Provider confirmation and retries

The adapter PATCHes the configured unique external-ID resource. A lost response retries the same key, allowing the provider to update the existing record rather than create another. Modern responses must contain a valid 15/18-character record ID, success:true, created boolean and an empty errors array. HTTP success without this body does not produce a receipt. Legacy pre-v46 empty-response behavior is not supported.

The receipt ledger verifies original workspace/job/event/source/key identity and stores each job acknowledgement once. The `/settings/crm-delivery` page shows saved connection state, the latest 100 acknowledgements and latest 100 jobs/errors without raw contact data or tokens. A retry that updates a previously created record correctly appears as updated/already existed; Ringonyx does not fabricate the lost original creation response.

Primary contract: https://developer.salesforce.com/docs/platform/api-rest/guide/dome-upsert.html and https://developer.salesforce.com/docs/platform/api-rest/guide/resources-sobject-upsert-patch.html . Provider requests in automated tests are mocked; signed carrier fixtures are sent only to local test servers. No actual CRM write, production configuration, live verification or CallVane spending occurred.
