# A2ZMoviez for Android 1.4.0

Package com.a2zmovies.app, version code 9, minimum Android 7 (API 24), target 36.

## Provider changes

Movies and TV now offer Cinezo, Cinesrc, FlaxMovies and VidZee. The app
ignores discontinued provider preferences. It keeps valid choices from
history and uses Cinezo by default. Watch history stays intact. If a player
does not resume automatically, use the saved timestamp to seek manually.
Playback and progress reporting depend on the provider.

## Playback

In Android, movie cards, search suggestions, Watch now, My List, recommendations,
history and the random movie page all open the landscape player. Use the top bar
to switch provider, save a movie or go back. The overlay hides after five seconds of inactivity or when you tap the up arrow.
The down arrow and a brief gesture hint fade after another 2.5 seconds.
Double-tap the video to reveal the bar. The top-right button remains a fallback.
The native activity observes touch events without intercepting playback.
Some providers may also seek or pause on a double-tap. The provider menu stays open until dismissed. The last selection is stored per movie. The Back
button restores portrait. Playback, autoplay and progress events depend on the
provider. TV shows keep the season and episode picker. The Downloads tab,
media downloader and offline library have been removed. No existing video files
are deleted by the upgrade.

## Security and update changes

This build removes the internal APK download, installation permission, and update
file provider. The app checks the 30 most recent releases for a newer stable release of yashj84/A2ZMoviez at
startup and when the app returns to the foreground after six hours. Updates in
the navigation bar checks manually. The checker validates release metadata and
offers to open a fixed GitHub release page when you choose View release. It no
longer downloads, inspects or installs the APK. A release digest in metadata is
not a safety verdict.

The Android player adds a sandbox and a frame origin policy. The native
navigation client restricts the top-level page to the app origin and permits
HTTPS frame navigations to listed provider hosts. Popup windows, embedded
downloads, file pickers and external-intent navigation from the player are
blocked. WebView Safe Browsing is enabled on API 26+. Content displayed by
a provider inside its own page can still include ads or misleading controls.
Some providers may refuse playback in a sandbox or require other hosts.
No provider has been certified safe. Do not disable Play Protect.

## Browsing performance

The navigation background starts at the top edge. Only the contents of the
bar receive top inset padding. Search, details and listings reuse matching
requests and up to 48 entries of in-memory metadata for five minutes.
A failed request is removed immediately. Video responses are not cached.
Playback time events write progress at most once every 1.5 seconds, while
pause, seek and completion events are saved immediately.

## Stable updates and signing

Install A2ZMoviez-1.4.0.apk manually over v1.3.3 Preview, v1.3.4 Preview or
v1.3.2-Test. These use the same signing certificate. Older v1.3.1 uses a
different certificate and cannot update in place. The artifact name intentionally
omits the v prefix to keep the legacy installer from selecting this file.
From v1.4.0, Updates looks for non-draft, non-prerelease tags like v1.4.1
and matching A2ZMoviez-1.4.1.apk assets. Increment the Android version code
and version name before shipping the next release.

Verify the signing certificate SHA-256 before publishing.
`aa8ed5fe417b12ed2300b05afd064c5b288860617c3d5d99110826bb875e93d5`
The certificate retains the earlier test build name for update continuity.
Keep an encrypted backup of the signing key outside source control.
No private signing material is included. Keep Play Protect enabled and stop
if warned. A previous build triggered a warning. This build has not been
tested on a physical Android device.

## Local build

Use JDK 21, Node.js 22+, Android SDK platform 36, and Build Tools 35 and 36.
Run these commands inside frontend on Windows. Set ANDROID_HOME and JAVA_HOME first.

```powershell
npm ci
node --test tests/*.test.js
npm run build
npx cap sync android
cd android
.\\gradlew.bat :app:assembleRelease
```

Sign app/build/outputs/apk/release/app-release-unsigned.apk with apksigner
and verify with apksigner verify --verbose --print-certs before distributing.

## Optional GitHub Actions

Place the .github and frontend folders at the root of your own repository.
The workflow included here is a template for future stable releases. It is separate
from the one-time upload of the signed APK. Configure the repository secrets
A2Z_RELEASE_KEYSTORE_BASE64, A2Z_RELEASE_STORE_PASSWORD, A2Z_RELEASE_KEY_ALIAS
and A2Z_RELEASE_KEY_PASSWORD with the matching private signing key. Keep keys
and passwords outside the repository. Review the workflow and source before
enabling it. Run the workflow manually from main to publish a stable release.
It checks the release certificate fingerprint and refuses other keys.
