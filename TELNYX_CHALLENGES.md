# Telnyx caller challenge implementation

Basic inbound Telnyx routes can now require press-one confirmation when the workspace call-spike threshold is reached. The shared threshold counts prior Twilio and Telnyx calls for the receiving number. Complex graphs/groups/menus/fallback execution remain outside this adapter.

Required runtime configuration, deliberately deferred: `RINGONYX_TELNYX_CHALLENGE_ENABLED=true` plus a supported explicit `gatherVoice` in the encrypted native Telnyx carrier credentials. Neither was enabled in production. Without both, a required challenge blocks the call and releases the buyer reservation. The challenge uses provider speech and may incur carrier costs when enabled later.

The durable sequence is answer, gather_using_speak, then transfer only after signed `call.gather.ended` with status `valid` and digit `1`. The gather command uses one digit, one try, an eight-second input timeout and the fixed prompt “Please press one to connect your call.” A private nonce and original call identity travel through base64 client_state. Individual DTMF events do not grant permission. An incoming response must match the original connection/session and parent and have a corresponding submitted durable gather job. Signed webhook authenticity uses the existing Ed25519 verifier. Identical decisions replay safely; changed decisions are rejected.

Challenges expire after 90 seconds. Reconciliation and dispatch checks close expired challenges, block billing and queue hangup. Provider commands keep their existing 60-second expiry and stable command IDs. Explicit hangup cancels queued answer, transfer and gather jobs. Transfer dispatch rechecks current screening, platform pause, quarantine, hours and target eligibility; losing eligibility queues hangup. Only final bridged talk-time evidence settles an answered charge; prompts/answer/gather never count as talk time.

The telephony page lists scoped challenge state and call links. Private nonce and speech credentials are omitted. All provider requests in tests are constructed locally; no Telnyx call or spending occurred. Signed HTTP fixtures cover unavailable support, premature responses, identity mismatch, rejection before approval, duplicate/conflicting decisions, failed input, expiry and unchanged charges. Codec/media and actual Telnyx timing/callback behavior still require later live verification.

Provider contracts consulted: https://developers.telnyx.com/api-reference/call-commands/gather-using-speak and https://developers.telnyx.com/api-reference/callbacks/call-gather-ended .
