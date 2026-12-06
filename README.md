# m2thebrady.github.io

The built game **Dark Fall** (folder build), published here so the Android app can open it in Chrome
(Trusted Web Activity). Do not edit by hand: every file is written by `tools/site.py` in the private
repository `dark-fall-3d`, from `python3 build.py --target app`.

- `/dark-fall/` — the game (works offline after the first visit: service worker `sw.js`)
- `/.well-known/assetlinks.json` — lets the app `com.darkfall.game` hide Chrome's address bar
