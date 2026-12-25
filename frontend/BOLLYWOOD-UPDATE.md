# Mobile v1.4.1
Adds Bollywood as a dedicated catalog with Movies and Shows, using TMDB Hindi original-language and Indian origin Discover filters. Weekly trending uses TMDB's trending endpoint and validates Indian origin using detail metadata where necessary; genre/year filters apply within the trending results. Other categories support sorting. The existing five-minute catalog cache and lazy-loading cards are reused. Bollywood returns to its filter URL when leaving the movie player.

Package ID remains com.a2zmovies.app; version code 10. Existing player, favorite/history storage, provider restrictions and stable-release checker are kept. The workflow requires the original signing credentials and verifies certificate SHA-256 against the known v1.4.0 fingerprint before publishing. It uploads two identical APKs, because the installed v1.4.0 checker accepts the no-v filename only.

Local tests: node --test tests/*.test.js. CI also tests Java policies, builds and checks APK identity. A physical-device test remains necessary.
