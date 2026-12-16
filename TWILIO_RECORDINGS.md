# Consented native Twilio recordings

Application code is implemented for the deferred sequential renter route, not complex graphs, buyer routing, Telnyx or voicemail. No production setting was enabled.

## Flow

The existing per-number recording setting supplies a disclosure. With both `RINGONYX_TWILIO_SEQUENTIAL_ENABLED=true` and `RINGONYX_TWILIO_RECORDING_ENABLED=true`, callers choose one to consent or two/timeout to continue unrecorded. Each recorded destination receives a disclosure and must accept by pressing one before the bridge. Declined destinations can fall back. The recording attributes use dual-channel recording and signed per-attempt callbacks. Ordinary unrecorded routing remains available when consent is declined. This application consent mechanism is not a determination of jurisdiction-specific recording requirements.

Metadata arrives at `/webhooks/twilio/voice/recording/<attempt-token>`. The existing exact-origin Twilio signature/account checks apply before intake. Completed metadata requires the known parent, consented attempt, canonical recording URL, two channels and valid duration. Metadata alone does not permit playback: accepted, bridged final completion is required.

## Deferred configuration

Provider credentials and voice callback origin use the existing Twilio settings. Private imports additionally require `RINGONYX_DELIVERY_ENABLED=true` and `RINGONYX_RECORDING_HOSTS` including `api.twilio.com` and any explicitly approved provider CDN hostname. These values were not changed. Exact hosts, DNS public-address checks and pinned connections apply on every redirect. Provider credentials never reach CDN origins. Maximum download is 10 MB; private retained audio is capped at 100 MB/workspace and 500 MB total.

`GET /api/voice/twilio-recordings?call=<id>` returns owned metadata without provider URLs or credentials. `POST /api/voice/twilio-recording-fetch` accepts `{id: RecordingSid}` and requires call-operation permission. Retrieval is explicit, bounded to two concurrent downloads, and caches one private recording. Existing authenticated range playback and renter authorization apply. Retention uses the original call date and saved workspace policy, defaults to 180 days and preserves deletion tombstones.

## Local validation

69 automated tests pass. Provider HTTP is mocked; signed local callback fixtures test routing/consent/intake/finalization. No external call or recording download was performed.

Contracts: [Dial recording](https://www.twilio.com/docs/voice/twiml/dial), [Number whisper](https://www.twilio.com/docs/voice/twiml/number), [Recording resource](https://www.twilio.com/docs/voice/api/recording).
