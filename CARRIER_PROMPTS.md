# Scoped carrier keypad-menu audio

The audio-library page now attaches an active owned MP3/WAV prompt to an existing keypad menu. Selection is stored separately from legacy menu rows and included in routing revisions; clearing uses text, and restoring a revision rechecks audio ownership/availability. Existing menu APIs and old revisions remain compatible.

Supported Twilio sequential menus use Play inside Gather when RINGONYX_TWILIO_PROMPTS_ENABLED=true, alongside the existing sequential/menu configuration. None of these settings were enabled. Missing, archived, unsupported or disabled prompts fall back to the retained text. This adds simple keypad-menu playback, not the full graph/media executor.

Each menu prompt creates a high-entropy bearer URL valid for ten minutes and at most twenty active links per call. The media registry stores a token hash and content hash; the private carrier TwiML replay response necessarily retains its Play URL. Links intentionally allow a carrier holding the URL to retrieve audio without a browser session. They are not permanent public library URLs. GET/HEAD require the exact configured voice origin host, the same account/site/session, an active pending menu, unchanged content and an unarchived supported file. Ending the parent/menu or disabling prompt execution prevents further reads. No-store/nosniff headers apply; previous carrier downloads cannot be recalled. Active menus can legitimately reuse a URL while it remains valid. Expired link metadata is cleaned by maintenance; source files are retained.

The lightweight MP3/WAV signature and 10 MB checks do not prove successful codec decoding. Actual decoding, audio quality, carrier fetch behavior and public-origin reachability remain live verification work. No provider request, media transfer, call or configuration change occurred.

Two new unit tests cover source/workspace/session/origin/expiry/content/archive boundaries, link limits, selection revisions and archive-aware restore. Signed callback HTTP coverage verifies Play output, carrier-host GET/HEAD, wrong-host rejection, archive denial, text fallback and unchanged final billing. All 120 automated tests pass after this and the call-log continuation.

Provider contracts: [Twilio Play](https://www.twilio.com/docs/voice/twiml/play) and [Twilio Gather](https://www.twilio.com/docs/voice/twiml/gather).
