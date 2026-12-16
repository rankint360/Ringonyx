# Buyer bid response contracts

Application implementation only. No buyer endpoint, login, delivery switch or host allowlist was configured or activated.

The owner-only buyer connection editor now selects request format (JSON or URL-encoded form), response format (JSON or restricted XML), field path and bid unit separately. Saved legacy connections migrate to JSON/integer cents. Native credential-based buyer definitions accept the same optional responseFormat and bidUnit keys; old definitions keep their defaults. Existing saved-login host controls and buyer pause override remain authoritative.

JSON response paths traverse own nested object fields only, up to 16 components / 300 characters. Arrays, prototype-sensitive keys and missing paths fail. Integer-cent JSON fields require actual safe integers. USD fields require decimal strings, e.g. "12.50", with at most two fractional digits; they convert exactly to cents without floating-point rounding. Zero is a no-bid. Values over 1,000,000 cents fail.

Restricted XML supports UTF-8 XML 1.0, one root, plain nested elements and an exact root-inclusive path such as response.bid. Named predefined entities and valid numeric character references are decoded locally. DTDs, arbitrary entities, attributes, namespaces, comments, CDATA and processing instructions are rejected. Mixed/nested content at the selected leaf, duplicate matching values, malformed documents, more than 16 levels / 1,000 elements and responses over 250 KB fail. This is deliberately not a general XML/XPath parser or automatic vendor-schema translator.

Dispatch keeps HTTPS/redirect/allowlist rules, saved-login authorization, durable delivery leases and existing auction deadlines. Parsing produces only the existing scoped auction/buyer/cents result; it does not place a call, reserve new money, modify invoices or bypass winner eligibility. Malformed responses cannot create bids. Existing auction result application controls late responses and replay.

105 automated tests pass, including three new parser/configuration/mocked-dispatch tests. No external request or live verification was performed. Arbitrary vendor schemas, live publisher bridging and other CALLVANE_PARITY.md gaps remain open.
