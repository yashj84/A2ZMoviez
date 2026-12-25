# A2ZMoviez UI refresh

The previous protected-player update has been reverted: MovieDetails.jsx, TVDetails.jsx,
providers.js, package.json, and package-lock.json are restored to their original
versions. The original iframe behavior (including provider ads/popups) is unchanged.

## Redesigned interface
- Responsive dark layout: lavender accents, real catalog artwork, featured title carousel.
- Discover, Movies, TV Shows, My List, genre selection and random-movie navigation.
- Consistent poster tiles, accessible favorite controls, search suggestions and search pagination.
- Improved watch history, loading and empty states, TV/movie player layout, and random discovery page.
- Existing local storage keys and routes are retained. No new playback services are added.

## Run
From frontend: `npm ci` then `npm run dev`. For production: `npm run build`.
For Android: build the website then run `npx cap sync android` and `npx cap open android`.
Android Studio needs a local SDK configured on your machine.

This archive is clean source: dependencies, generated Android builds, old dist folders,
git metadata and machine-specific settings have been excluded.
