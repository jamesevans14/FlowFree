# Cycle — Personal menstrual tracker

A small, installable Progressive Web App (PWA). It stores period dates in the browser's local storage and does not send them to a server.

## Features
- Add, edit and delete period start/end dates.
- Calendar view with recorded periods, estimated fertile window and estimated ovulation.
- Cycle length estimated from recorded period start dates (average of valid gaps, 15–60 days); defaults to 28 days until there are at least two dates.
- Period duration estimated from entered end dates; defaults to 5 days.
- JSON export/import backup.
- Offline caching after first successful load.

## Run locally
For a quick desktop preview, use a local web server in this folder, e.g. `python -m http.server 8000`, then visit `http://localhost:8000`. Service workers generally require HTTPS or localhost.

## Put it on an iPhone without a Mac
A PWA must be hosted on an HTTPS website to be installed reliably. One straightforward route:
1. Create a free GitHub account if you don't already have one.
2. Create a new public repository, e.g. `cycle-tracker`.
3. Upload the contents of this folder to the repository's root (not the containing folder).
4. In the repository, open **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish. Open the published HTTPS address in Safari on your iPhone.
7. Tap **Share → Add to Home Screen**. Enable **Open as Web App** if shown, then tap Add.

The public GitHub Pages site contains only the app code. Your cycle dates are stored locally in Safari on your iPhone and are not uploaded to GitHub. Avoid entering dates on a shared device. Export a backup periodically; clearing Safari website data can erase locally stored records.

## Important estimate limitations
Ovulation and fertile-window dates are calendar-based estimates, not confirmed ovulation. They can be inaccurate, particularly with irregular cycles or changing cycle lengths. Do not use this app to avoid pregnancy or as a substitute for contraception or medical advice.


## Updating an existing GitHub Pages install
Upload the updated project files, replacing the existing files in the repository. The service-worker cache has been bumped so the updated version should replace the old cached app after it has been opened online. If the iPhone still shows the previous version, close the installed app fully, open the GitHub Pages URL in Safari while online, refresh, then reopen the home-screen app.
