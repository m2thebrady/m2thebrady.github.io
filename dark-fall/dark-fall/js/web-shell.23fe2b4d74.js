// Dark Fall — web helper (M024h, step 5.4a-2). Part of the FOLDER build only (python3 build.py --target app);
// the single HTML never contains it. Runs after the game script. Touches nothing in gameplay, combat, navigation,
// HUD layout, saves or art.
//
// In Chrome (the hosted game at m2thebrady.github.io/dark-fall/ and the Android app, which is Chrome itself as a
// Trusted Web Activity) it adds what an app needs:
//   1. offline and fast: registers the service worker (sw.js), which keeps the whole game in the phone's storage
//      after the first visit. A new version is fetched in the background and used from the next start (APP02: the
//      switch itself is in app-early.js, before anything big loads; a page that has already loaded never reloads).
//   2. the screen stays awake while the game is open and visible (Screen Wake Lock API).
//   3. Android's Back opens the game Menu instead of closing the app; with a panel open, Back closes the panel; with
//      the Menu open, Back closes the Menu (the same rules as the M024 app's app-shell.js). Phones only (Android).
//   4. the M020 "Full screen" button is hidden when the game already fills the screen (inside the app, or when
//      started as an installed full-screen web app).
// Inside the old Capacitor test app (android-webview/) this file does nothing: app-shell.js does those jobs natively.
(function () {
  'use strict';
  const cap = window.Capacitor;
  if (cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) return;
  const status = {};
  const WEB = window.DF_WEB = { status, version: null };

  // ------------------------------------------------------------------ where are we
  // The Android app opens .../dark-fall/?app=twa (android/app/build.gradle), and Chrome gives a Trusted Web Activity the
  // referrer android-app://<package>/; either one marks the app (first load only, so it is kept for reloads).
  let inApp = /(?:^|[?&])app=twa(?:&|$)/.test(location.search.replace(/^\?/, '')) ||
              /^android-app:\/\/com\.darkfall\.game(\/|$)/.test(document.referrer || '');
  try { if (inApp) sessionStorage.setItem('df-in-app', '1'); else inApp = sessionStorage.getItem('df-in-app') === '1'; } catch (e) {}
  const fullMode = window.matchMedia ? matchMedia('(display-mode: fullscreen)') : null;
  const android = /Android/i.test(navigator.userAgent || '');
  status.inApp = inApp; status.android = android;

  // ------------------------------------------------------------------ 4. Full screen button (M020)
  const fullBtn = document.getElementById('fullscreen');
  function fullButton() {
    if (!fullBtn) return;
    const already = inApp || !!(fullMode && fullMode.matches);
    fullBtn.style.display = already ? 'none' : '';           // M020's own .hide (no Fullscreen API) stays as it is
    status.fullButtonHidden = already || fullBtn.classList.contains('hide');
  }
  fullButton();
  if (fullMode && fullMode.addEventListener) fullMode.addEventListener('change', fullButton);

  // ------------------------------------------------------------------ 2. keep the screen awake
  let lock = null, asking = false;
  async function stayAwake() {
    if (lock || asking || !('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
    asking = true;
    try {
      lock = await navigator.wakeLock.request('screen');
      status.wakeLock = 'on';
      lock.addEventListener('release', () => { lock = null; status.wakeLock = 'released'; });
    } catch (e) { status.wakeLock = 'refused: ' + (e && e.message); }
    asking = false;
  }
  if ('wakeLock' in navigator) {
    stayAwake();
    // Android drops the lock whenever the page is hidden; take it again when the game comes back
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') stayAwake(); });
    // a browser that wants a tap first gets it on the first tap
    window.addEventListener('pointerdown', stayAwake, { capture: true, passive: true });
  } else status.wakeLock = 'not available';

  // ------------------------------------------------------------------ 3. Back opens the Menu
  function back() {
    try {
      if (typeof modalOpen !== 'undefined' && modalOpen && typeof closeModal === 'function') { closeModal(); return 'panel closed'; }
      if (typeof HUD_UI !== 'undefined' && HUD_UI.menu && typeof setMenu === 'function') { setMenu(false); return 'menu closed'; }
      if (typeof loading !== 'undefined' && loading) return 'loading';     // still on the loading screen: stay
      const btn = document.getElementById('menuToggle');
      if (btn) btn.click(); else if (typeof setMenu === 'function') setMenu(true);
      return 'menu opened';
    } catch (e) { console.warn('Back button:', e && e.message); return 'error'; }
  }
  WEB.back = back;
  if (android) {
    if (typeof window.CloseWatcher === 'function') {
      // Chrome 120+: Back goes to the newest CloseWatcher before it may leave the page
      status.back = 'CloseWatcher';
      let watcher = null;
      const arm = () => {
        if (watcher) return;
        try {
          watcher = new CloseWatcher();
          watcher.onclose = () => { watcher = null; status.lastBack = back(); arm(); };
        } catch (e) { watcher = null; status.back = 'CloseWatcher failed: ' + (e && e.message); }
      };
      arm();
      // Chrome allows a page one CloseWatcher without a tap; every tap makes sure one is waiting
      window.addEventListener('pointerdown', arm, { capture: true, passive: true });
    } else {
      // older Chrome: a history entry that Back steps off (popstate) and that is put back each time
      status.back = 'history';
      let armed = false;
      const arm = () => { if (armed) return; try { history.pushState({ darkFall: 'back-guard' }, ''); armed = true; } catch (e) {} };
      window.addEventListener('popstate', () => { armed = false; status.lastBack = back(); arm(); });
      window.addEventListener('pointerdown', arm, { capture: true, passive: true });
    }
  } else status.back = 'browser default (not a phone)';

  // ------------------------------------------------------------------ 1. offline: the service worker
  const secure = location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const off = /(?:^|[?&#])sw=0(?:&|$)/.test(location.search + '&' + location.hash.replace(/^#/, '&'));
  if ('serviceWorker' in navigator && secure && !off) {
    const stillLoading = () => typeof loading !== 'undefined' && loading;
    const takeNew = reg => { if (reg.waiting) status.update = 'ready (used at the next start)'; };
    navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.type === 'df-version') WEB.version = e.data.version; });
    const whenLoaded = () => new Promise(done => { const wait = () => stillLoading() ? setTimeout(wait, 1000) : done(); wait(); });
    const setup = reg => {
      status.sw = 'registered';
      takeNew(reg);                                     // a new version downloaded last time is waiting: use it now
      reg.addEventListener('updatefound', () => {
        const next = reg.installing; status.update = 'downloading';
        if (next) next.addEventListener('statechange', () => {
          if (next.state === 'installed') { status.update = navigator.serviceWorker.controller ? 'ready (used at the next start)' : 'cached'; takeNew(reg); }
          if (next.state === 'redundant') { status.update = 'failed (will retry)'; if ((status.retries = (status.retries || 0) + 1) <= 12) setTimeout(() => reg.update().catch(() => {}), 20000); }
        });
      });
      if (navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage({ type: 'df-version?' });
      // this version has loaded: the worker may now delete the caches of older versions
      whenLoaded().then(() => { const c = navigator.serviceWorker.controller; if (c && WEB.version) c.postMessage({ type: 'df-loaded', version: WEB.version }); });
      // look for a new version: soon after every start, then once an hour while the game stays open (Chrome also
      // looks by itself, at the latest once a day)
      const check = () => reg.update().catch(() => {});
      navigator.serviceWorker.ready.then(() => setTimeout(check, 10000));
      setInterval(check, 3600 * 1000);
    };
    // Already installed: use the registration as it is (registering again can wait behind Chrome's own update
    // check). First visit: register once the game has loaded, so the first download does not slow the first load
    // (the files are in the browser's HTTP cache by then, so the worker mostly just revalidates them).
    navigator.serviceWorker.getRegistration().then(r => r && r.scope === new URL('./', location.href).href ? r : whenLoaded().then(() => navigator.serviceWorker.register('sw.js'))).then(setup)
      .catch(e => { status.sw = 'not registered: ' + (e && e.message); });
  } else status.sw = off ? 'off (sw=0)' : 'not available here';

  // ------------------------------------------------------------------ 5. (APP02) why is it still loading?
  // After a minute on the loading screen, a small line under the version says which loading step the game is on and
  // the first things that went wrong (from app-early.js), so a stuck start can be reported in words.
  const why = () => {
    if (typeof loading === 'undefined' || !loading) return;
    const L = window.DF_LOADLOG || { errors: [] }, box = document.getElementById('loading');
    if (!box || box.classList.contains('failed')) return;
    let el = document.getElementById('df-why');
    if (!el) {
      el = document.createElement('small'); el.id = 'df-why';
      el.style.cssText = 'display:block;margin-top:.6em;font:12px/1.35 system-ui,sans-serif;color:#d8c9a8;opacity:.85;max-width:92vw;white-space:normal;letter-spacing:0';
      (document.getElementById('loadVersion') || document.getElementById('loadtext')).insertAdjacentElement('afterend', el);
    }
    const N = typeof DF_NEXT !== 'undefined' ? DF_NEXT : window.DF_NEXT;
    const stages = (N && N.boot96 && N.boot96.stages) || [];
    const step = stages.length ? stages[stages.length - 1].phase : 'scripts';
    const bar = document.getElementById('loadbar');
    el.textContent = 'Still loading · ' + Math.round((Date.now() - (L.t0 || Date.now())) / 1000) + ' s · last step: ' + step +
      (bar && bar.style.width ? ' · bar ' + parseInt(bar.style.width) + '%' : '') +
      ' · problems: ' + L.errors.length + (L.lost ? ' · 3D lost ' + L.lost : '') +
      ' · update: ' + (status.update || status.sw || '-') + (L.early !== 'none' ? ' (' + L.early + ')' : '') +
      (L.errors.length ? ' · first: ' + L.errors.slice(0, 3).join(' | ') : '');
  };
  WEB.why = why;
  setTimeout(function tick() { why(); if (typeof loading === 'undefined' || loading) setTimeout(tick, 5000); }, 60000);
})();
