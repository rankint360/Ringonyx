# Full-period conversation insights

`/insights` reads `/api/ai-insights?from=YYYY-MM-DD&through=YYYY-MM-DD&page=0`. Dates use the saved workspace time zone and original call date. The report selects the latest completed valid analysis per owned call by completion time, creation time and insertion order. Failed requests and transcription jobs do not replace completed evidence. Invalid JSON is excluded rather than breaking reports.

Intent averages count one analysis per call. Places use explicitly recorded text arrays and deduplicate a place within a call. No geolocation or caller address is inferred. Booking rates use EXISTS over owned verified booking charges for every selected call, independently of analysis availability; duplicate booking rows do not inflate booked-call counts. Original renter assignment and stored destination snapshots identify groups; missing data is Unassigned.

Conversation evidence pages contain 100 rows. Intent/place/renter/target previews show up to 250 groups, disclose totals and indicate truncation. `/api/ai-insights.csv` streams every matching row/group using the existing backpressure/disconnect-safe CSV writer. Export kind is one of intents, places, renter, target or evidence. User-supplied SQL fields are never interpolated. Existing processing-history screens keep their recent bounded list.

The UI escapes all text, rejects stale asynchronous renders and exposes full CSV links for each report. No analysis request is queued by viewing/exporting. A 1,205-call SQLite test checks complete traversal and exports, deduplication, malformed data, tenant isolation, time-zone date boundaries, verified-booking separation and filter validation. Production-scale load and browser layout verification remain deferred; no real provider calls were made.

Date filters support real Gregorian dates from 1900 through 9998. Local-day boundaries are resolved once to UTC, including daylight-saving transitions, and applied to the indexed original-call timestamp. The test fixture includes the production primary-key structure. Signed-in HTTP checks verify the report and CSV endpoints.
