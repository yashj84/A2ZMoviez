# Continue Watching + Personalized Recommendations
Android 1.4.0 retains the sandbox and restricts the player to four configured origins.

- Movie playback history stores provider, exact seconds, duration, percentage, and last update.
- TV history keeps progress separately for each season/episode. Legacy percentage-only history is retained.
- Continue Watching separates completed titles (95% or ended event) and offers the next known released episode after the previous one finishes. TV pages have a Next episode button and cancellable 5-second auto-next countdown. Auto-next requires a reliable end event or end-of-duration status and loaded episode metadata.
- The player accepts progress events from the current iframe and its configured origin. Use the saved timestamp to seek manually if the provider does not restore the position. Track from current position allows new playback to replace saved progress. Providers without playback events cannot be tracked automatically.
- Discover shows Recommended for you using TMDB movie/TV recommendation metadata from up to five recently watched titles (at least 5% progress), weighted by recency, result ranking and matching genres. Duplicate and previously watched titles are filtered. Results are cached for 30 minutes in the active session. No accounts or external analytics.
- History remains in localStorage on the same browser/origin and is capped at 100 titles. A removed history title is no longer used as a recommendation seed.

## Checks

Run `node --test tests/*.test.js` in the frontend folder to check history, recommendations and provider fallback. The Android build workflow also tests the native navigation and release rules. Live provider playback depends on each service.
