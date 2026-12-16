# Native HubSpot call logging

Implemented application code, disabled without configuration. It handles terminal signed Twilio/Telnyx calls with a known caller; it does not place calls, upload recordings or claim two-way synchronization.

## Durable stages

1. Contact batch upsert by a configured unique custom property. The ID is a workspace caller digest, so repeated calls reuse that Ringonyx contact. This does not automatically merge pre-existing CRM contacts by phone/email.
2. Call batch upsert by a distinct configured unique custom property and stable workspace/call ID. Properties come from retained local carrier evidence: original call date, source, phones, outcome and duration converted to milliseconds.
3. Associate the confirmed call/contact using the documented call-to-contact association (194). A successful PUT advances only to verification.
4. Read the call with contact associations. Completion requires its exact call ID and intended contact ID. Failed or uncertain stages remain visible and retryable with their original identities.

Each stage has a separate delivery job and stored receipt. The shared worker's lease and encrypted credential controls apply. Provider batches must return COMPLETE, one non-archived record and the expected unique-property value. Partial/pending/error responses do not advance. Association writes may return an empty successful body; the subsequent GET supplies relationship proof.

## Deferred configuration

Native `hubspot` endpoint: `https://api.hubapi.com/crm/v3/objects/contacts/batch/upsert`.

Encrypted credential JSON requires `service: hubspot-call-log`, `accessToken`, numeric-string `portalId`, `shareContactData: true`, `uniquePropertiesConfirmed: true`, `contactIdProperty` and `callIdProperty`. Custom properties must already be configured as unique on their respective HubSpot objects. Application code does not silently alter the CRM schema. Delivery enablement and exact host allowlisting for `api.hubapi.com` remain necessary. No values were configured during this build.

Portal, mappings and token are fingerprinted after the first confirmed stage; a changed configuration blocks later stages until the original mapping is restored. Operator status appears under `/settings/crm-delivery`. Only the latest 100 workflows/jobs are shown. No raw caller/email/message data, tokens or recording URLs appear in this status view.

Existing form email upserts remain separate. OAuth acquisition/refresh, native object discovery, cross-channel identity resolution and two-way updates are still application gaps.

## Validation

70 tests pass. Mocked HTTP and signed local carrier fixtures cover replay, uncertain writes, relationship verification and isolation. No actual HubSpot write was performed.

Contracts: [Calls](https://developers.hubspot.com/docs/api-reference/legacy/crm/activities/calls/guide), [Batch upsert](https://developers.hubspot.com/docs/api-reference/legacy/crm/objects/objects/batch/upsert-objects).
