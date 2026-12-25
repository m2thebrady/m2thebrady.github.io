// AH01 (Claude, 25 December 2026): the pictures, sounds and models live on another host (Cloudflare Pages).
// The game's code still asks for "assets/bank/...". Once the service worker runs, it answers those requests itself
// (from the phone's storage, or from the art host), and this file does nothing. Only on a first visit, or with ?sw=0,
// there is no worker yet: then this file sends the same requests to the art host. Must run before every other script.
(function () {
  'use strict';
  const C = window.DF_ART_HOST = {"host": "https://dark-fall-art.pages.dev/", "other": {"assets/bank/20ec169e50f203cffa25.bin": ""}};
  if (navigator.serviceWorker && navigator.serviceWorker.controller) { C.mode = 'worker'; return; }
  C.mode = 'direct';
  const here = new URL('./', location.href).href, FOLDER = 'assets/bank/';
  const away = u => {
    if (typeof u !== 'string' || u.startsWith('data:') || u.startsWith('blob:')) return null;
    let p = u.startsWith(FOLDER) ? u : u.startsWith(here + FOLDER) ? u.slice(here.length) : null;
    return p === null ? null : p in C.other ? (C.other[p] ? C.other[p] + p : null) : C.host + p;
  };
  C.away = away;
  const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  Object.defineProperty(HTMLImageElement.prototype, 'src', { configurable: true, enumerable: src.enumerable,
    get() { return src.get.call(this); },
    set(v) {
      const a = away(typeof v === 'string' ? v : String(v));
      if (a) { if (this.crossOrigin === null) this.crossOrigin = 'anonymous'; src.set.call(this, a); } else src.set.call(this, v);
    } });
  const get = window.fetch;
  window.fetch = function (r, o) {
    const a = away(typeof r === 'string' ? r : r instanceof URL ? r.href : r && r.url);
    return a ? get.call(this, a, Object.assign({}, o, { credentials: 'omit' })) : get.apply(this, arguments);
  };
  // pictures written straight into HTML do not pass through .src: give those a second try at the art host
  window.addEventListener('error', e => {
    const t = e.target;
    if (t instanceof HTMLImageElement && !t.dfAway && away(t.src)) { t.dfAway = true; e.stopImmediatePropagation(); t.src = t.src; }
  }, true);
})();
