# Telnyx target execution terms

This is the first increment in the advanced telephony workstream, not completion of that workstream.

The new `RINGONYX_TELNYX_TARGET_TERMS_ENABLED` runtime switch defaults off. With it enabled, new basic native calls snapshot the workspace-owned target matching the selected destination before any transfer is queued. No existing call is retroactively enrolled. Existing snapshots remain enforced after disabling the switch.

Terms retain target ID, destination, timeout, caller-ID preference, destination press-one requirement, support decision/reasons and creation time. Target edits do not rewrite these terms. Supported transfers use the immutable timeout (5-120 seconds). Legacy commands without a timeout retain 30 seconds. The native request constructor validates the value before producing a provider request. There is no new caller-ID forwarding behavior: tracking/campaign identity remains the receiving number. Original-caller identity and destination press-one currently require unsupported executor capabilities and therefore prevent transfer. Unsupported bridge events cannot qualify billing. Existing live eligibility, quarantine and pause checks remain separate.

The telephony settings page shows the latest 100 owned snapshots and their support reasons. Snapshot reads never activate a carrier connection or place calls. Multi-target fallback requires a separate dial/bridge state machine; a transfer timeout must not be assumed to leave the parent available. Simultaneous dialing, advanced groups/menus/graphs, SIP/WebRTC destinations, recordings and caller-ID diversion remain pending.

Local unit tests cover opt-in behavior, tenant isolation, immutable timeout, conflicting destinations, unsupported acceptance/identity and native request bounds/defaults. Signed HTTP tests cover command wiring, snapshot visibility and unsupported bridge rejection while preserving exactly-once billing. Configuration and live tests remain deferred.

Contract reference: https://developers.telnyx.com/api/call-control/transfer-call
