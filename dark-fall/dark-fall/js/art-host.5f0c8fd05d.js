// AH01 (Claude, 25 December 2026): the pictures, sounds and models live on another host (Cloudflare Pages).
// The game's code still asks for "assets/bank/...". Once the service worker runs, it answers those requests itself
// (from the phone's storage, or from the art host), and this file does nothing. Only on a first visit, or with ?sw=0,
// there is no worker yet: then this file sends the same requests to the art host. Must run before every other script.
(function () {
  'use strict';
  const C = window.DF_ART_HOST = {"host": "https://dark-fall-art.pages.dev/", "other": {"assets/bank/20ec169e50f203cffa25.bin": ""}};
  // IN107. The app opens the outer address (/dark-fall/), and that page has a small worker of its own. Its reach covers the game's folder too: as long as the game's own worker is not there (a first
  // visit in the app, or the phone cleared the files), the outer one counts as "controller", but it knows nothing of the art. This file then did nothing, every picture was asked for at the wrong
  // address first, and the finished world could not be read at all: the phone built it itself, ten minutes, at every start (1 January 2027). So: only the game's own worker counts.
  const helper = navigator.serviceWorker && navigator.serviceWorker.controller;
  if (helper && String(helper.scriptURL).split('?')[0] === new URL('sw.js', location.href).href.split('?')[0]) { C.mode = 'worker'; return; }
  C.outer = !!helper;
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
