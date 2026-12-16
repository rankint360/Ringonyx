# Private message transcoding

Explicit conversion creates a separate private upload; it never shares or sends a message. Upload library controls explain quality loss and require consent. Audio/video additionally require trimming consent.

| Profile | Output |
| --- | --- |
| image | First frame as JPEG, up to 960/640/320 pixels with bounded quality retries; animation/transparency removed |
| audio | Mono 64 kbit/s MP3, first 30 seconds |
| video | Small H.264/AAC MP4, first 15 seconds, up to 320x240 at 12 fps |

Accepted output is at most 300,000 bytes with the expected signature/MIME. Carrier/recipient compatibility is not guaranteed by this application check. Originals stay unchanged. Derived copies retain their own normal private-upload retention; they are not historical call recordings.

## Deferred runtime configuration

No codec is installed here. `RINGONYX_TRANSCODING_ENABLED=true` and `RINGONYX_FFMPEG_PATH` must explicitly identify an absolute regular `ffmpeg`/`ffmpeg.exe` executable with MJPEG, libmp3lame, libx264 and AAC support. Keep the runtime patched and apply hosting memory/CPU limits. The 64 MB per-allocation setting is not a total process memory cap. Installation, decoding verification and carrier compatibility testing are deferred; no flags were enabled in this build.

The application passes fixed arguments without a shell and a minimal environment without application credentials. Only local file input protocols are permitted, and MOV external tracks/absolute references are disabled. Metadata/chapters/subtitles/data are dropped. One shared SQLite lease, ten new attempts/hour/workspace, one codec thread/filter thread, 20 seconds/pass and output caps bound execution. Images have at most three passes. Private temp paths are resolved and verified inside the generated temp root before recursive cleanup.

Source ownership/expiry is rechecked after conversion. A deleted source cannot produce a retained copy. Failed jobs preserve the original and expose a fixed error without codec stderr. Cached completed copies can be reused; deleted/expired copies require a new explicit conversion and are not revived.

GET `/api/messaging/transcoding` returns configuration state, profiles and latest 100 owned attempts. POST `/api/messaging/transcode` accepts `{id,profile,consent:true,allowTrim:true}` and requires messaging permission. `allowTrim` is mandatory for audio/video. No user-supplied executable, filter, file path or codec argument is accepted.

85 automated tests pass with mocked codec output and real temporary-file cleanup. No actual codec was run and no attachment was shared or sent.

Contracts: [FFmpeg command options](https://ffmpeg.org/ffmpeg.html), [formats](https://ffmpeg.org/ffmpeg-formats.html), [filters](https://ffmpeg.org/ffmpeg-filters.html), [protocol restrictions](https://ffmpeg.org/ffmpeg-protocols.html).
