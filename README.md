# m2thebrady.github.io

The built game **Dark Fall** (folder build), published here so the Android app can open it in Chrome
(Trusted Web Activity). Do not edit by hand: the game's files are written by `tools/html_to_site.py` in the private
repository `dark-fall-3d`, from the single-file build (`Dark-Fall-INxx.html`).

- `/dark-fall/` - what the app opens: a small page (kept on the phone by its own `sw.js`) that leads to the game
- `/dark-fall/dark-fall/` - the game (works offline after the first visit: service worker `sw.js`)
- `/.well-known/assetlinks.json` - lets the app `com.darkfall.game` hide Chrome's address bar
