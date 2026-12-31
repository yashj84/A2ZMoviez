# Mobile v1.4.2 — Catalog Diagnostics Update
For a blank catalog or missing posters, open Diagnostics **after reproducing the issue**, run the connection check and copy the report to the developer. The report is session-local; no network transmission or persistent logs of private data. The checks record received/selected/mounted/layout counts and the reduced Android/Chrome WebView version. Native HEAD probes use only fixed TMDB hosts with normal TLS validation; an HTTP status (including 401/404/405) proves the host answered the probe, not that the authenticated catalog API or WebView works.

| Code | Meaning |
| --- | --- |
| CAT-OFFLINE | WebView reports offline |
| CAT-NETWORK | Fetch failed without an HTTP response; network, DNS, TLS, CORS or filtering are possible |
| CAT-TIMEOUT | 15-second catalog deadline expired |
| CAT-HTTP-xxx | Actual HTTP status (e.g. 401, 403, 429, 503) |
| CAT-JSON | Response is not valid JSON |
| CAT-BODY | Failed to read the response body |
| CAT-SCHEMA | Catalog data structure is not as expected |
| CAT-API | API explicitly reported failure |
| CAT-UNKNOWN | Other catalog error |
| IMG-001 | Poster failed twice; title remains selectable |
| RENDER-001 | React render failure |
| RENDER-002 | Expected card count or nonzero layout size differs |
| STORAGE-001 / STORAGE-002 | Favorites storage read/write failed |

Native reachability reports DNS, TLS, TIMEOUT, CONNECT, IO or HTTP-status, without credentials or response bodies. A native success with a WebView fetch failure narrows the investigation but does not establish a specific root cause.

Package ID unchanged, versionCode 11, same signing certificate as v1.4.1. Existing v1.4.1 installations can update without uninstalling; v1.4.0 still needs a one-time reinstall. No TV app changes. Tests exercise error classification, timeout, malformed data, privacy, retry/cache behavior and the existing provider and update policies. Physical Samsung device verification remains necessary.
