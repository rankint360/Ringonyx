# Private message uploads

`/messages/uploads` implements direct uploads for existing native outbound MMS. It does not send a message, change provider settings or enable public access on upload.

Files are private for seven days. Supported signature types are PNG, JPEG, GIF, WebP, MP3, WAV, MP4 and PDF. Limits: 3 MB/file, 100 MB/workspace, 500 MB total, 100 new uploads/workspace/hour. Signature checks do not scan, decode or transcode files. Carrier/recipient limits remain independent and may be smaller. HTML/SVG and unsupported binaries are rejected.

Explicit per-file sharing consent issues an unguessable bearer link valid for 72 hours. Anyone holding the link can retrieve its bytes until revocation/expiry/deletion. Ordinary library APIs expose neither links nor tokens. A currently valid link with more than 24 hours remaining can be reused; new sharing needs at least 72 hours of file retention. Explicitly re-uploading an older file creates a fresh copy rather than restarting the original retention silently.

## Deferred configuration

`RINGONYX_MMS_PUBLIC_ORIGIN` must be a bare public HTTPS origin served by this application (normally the customer app hostname). No value was configured. Native Telnyx outbound MMS credentials must independently enable MMS, set the retail quote rate and allow this origin in `mmsHosts`. Existing delivery and carrier controls still apply. Origin changes fence old shares rather than silently moving them to a new host.

Copy a prepared URL into the existing outbox media URL field. Quotes and pre-dispatch checks revalidate owned library URLs; revocation or deletion blocks a later dispatch. This does not recall a request already submitted or bytes already retrieved by a carrier. A blocked queued message can be canceled in the outbox to release its wallet hold. Generic approved third-party URLs retain their existing behavior.

## Routes

- GET `/api/messaging/uploads`: owned metadata/configuration state, latest 100.
- POST `/api/messaging/upload`: `{name,base64}`, private bytes, call-operation permission.
- GET `/api/messaging/upload-file?id=<id>`: authenticated owned download data.
- POST `/api/messaging/upload-share`: `{id,consent:true}`.
- POST `/api/messaging/upload-revoke` or `/api/messaging/upload-delete`: `{id}`.
- GET/HEAD `/message-attachments/<256-bit-token>.<extension>`: temporary bearer access, no-store, attachment, sandbox/nosniff.

Expiry is enforced on each access and by maintenance; retained tombstones keep old links invalid. Transcoding and automatic forwarding of inbound attachments are separate application gaps. 73 automated tests pass, using local fixtures and mocked provider requests; no real MMS was sent.
