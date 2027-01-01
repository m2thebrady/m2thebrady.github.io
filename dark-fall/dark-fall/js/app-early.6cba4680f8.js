// APP02 (Claude): two jobs that must start before the heavy scripts.
//  1. a record of what goes wrong while the game loads (script errors, files that fail, the 3D graphics being lost),
//     shown on the loading screen by web-shell.js if the game is still loading after a minute, so a stuck start
//     can be reported in words;
//  2. the switch to a new version that finished downloading last time happens HERE, at the very start, with one
//     reload before anything big is loaded. (It used to happen after the whole page had loaded; on a phone that
//     reload came on top of a full page.)
(function () {
  'use strict';
  try { performance.setResourceTimingBufferSize(6000); } catch (e) {}      // IN109: which files this start has loaded (they can be kept without asking the net again)
  const log = window.DF_LOADLOG = { t0: Date.now(), errors: [], lost: 0, early: 'none' };
  const add = text => { if (log.errors.length < 20) log.errors.push(Math.round((Date.now() - log.t0) / 1000) + 's ' + String(text).slice(0, 160)); };
  window.addEventListener('error', e => {
    const t = e.target;
    if (t && t !== window && (t.src || t.href)) add('file did not load: ' + String(t.src || t.href).split('/').slice(-2).join('/'));
    else add(e.message || 'error');
  }, true);
  window.addEventListener('unhandledrejection', e => add('promise: ' + ((e.reason && e.reason.message) || e.reason)));
  window.addEventListener('webglcontextlost', () => { log.lost++; add('3D graphics lost'); }, true);

  const off = /(?:^|[?&#])sw=0(?:&|$)/.test(location.search + '&' + location.hash.replace(/^#/, '&'));
  if (off || !('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return;
  navigator.serviceWorker.getRegistration().then(reg => {
    if (!reg || reg.scope !== new URL('./', location.href).href) return;
    // IN70. The old version's helper only steps aside when it has nothing to do, and a page that loads gives it work all the time. So the switch came
    // much later (a reload in the middle of the game) or this start was still the old version. Now the page stops loading and starts again at once.
    // That second page may still be the old one, handed out while the helpers changed: then once more, and it is the new version.
    // The note in sessionStorage: a time (a switch is being tried) or 'done'. No note possible: as before, but never a reload during the game
    const KEY = 'df-switch70'; let note = null;
    try { note = sessionStorage.getItem(KEY) || ''; sessionStorage.setItem(KEY, note); } catch (e) { note = null; }
    const put = v => { try { sessionStorage.setItem(KEY, v); } catch (e) { /* no storage */ } }, trying = !!note && Date.now() - note < 60000;
    let once = false, held = false;
    const again = () => { if (!once) { once = true; location.reload(); } };
    if (!reg.waiting) { if (trying) { log.early = 'switched'; put('done'); again(); } return; }
    log.early = 'switching'; put(String(Date.now()));
    navigator.serviceWorker.addEventListener('controllerchange', () => { put('done'); const l = document.getElementById('loading'); if (held || l && !/hide|failed/.test(l.className)) again(); });
    reg.waiting.postMessage({ type: 'df-activate', early: true });
    if (note !== null && !trying) {
      held = true; window.stop();
      const t = document.getElementById('loadtext'); if (t) t.textContent = 'Switching to the new version';
      setTimeout(again, 7000);      // RS109: 2.5 s before; started again too early, the old page came once more
    }
  }).catch(e => add('service worker: ' + (e && e.message)));
})();

// Dark Fall — app helper that runs FIRST (M024d, M024e). Folder build only; in a normal browser it does nothing unless the
// address carries "dfcanvas=soft".
// dfcanvas=soft: every 2D canvas is created with willReadFrequently, so the browser paints it in main memory instead
// of on the graphics chip. The game builds hundreds of painted textures with 2D canvases and reads them back
// (getImageData) at load; inside an Android app that graphics work runs in the app's own process, and the M024 app
// crashed there (CRASH_NATIVE) while loading. The Android app sets this switch when Mark chooses "software canvas".
(function () {
  'use strict';
  if (!/(?:^|[#?&])dfcanvas=soft(?:&|$)/i.test(location.search + '&' + location.hash)) return;
  const proto = HTMLCanvasElement.prototype, original = proto.getContext;
  proto.getContext = function (type, options) {
    if (type === '2d') options = Object.assign({}, options || {}, { willReadFrequently: true });
    return original.call(this, type, options);
  };
  window.DF_SOFT_CANVAS = true;
})();

// dfgl=0 (M024e, a TEST mode of the app): no WebGL at all, so the game falls back to its canvas renderer and the
// graphics chip draws nothing 3D. Slow; only to find out whether the app's crash is in the 3D graphics path.
(function () {
  'use strict';
  if (!/(?:^|[#?&])dfgl=0(?:&|$)/i.test(location.search + '&' + location.hash)) return;
  const proto = HTMLCanvasElement.prototype, original = proto.getContext;
  proto.getContext = function (type, options) {
    if (/^(webgl2?|experimental-webgl)$/i.test(String(type))) return null;
    return original.call(this, type, options);
  };
  window.DF_NO_WEBGL = true;
})();

// M024g: chunked buffer uploads. On Mark's Pixel 10 Pro (PowerVR GPU, Android 17, WebView 158) the app crashed in
// the WebView's in-process GPU thread (Chrome_InProcGpuThread) inside the driver's vkCmdPipelineBarrier: "stack
// pointer is not in a rw map; likely due to stack overflow". Both renderers upload the whole world in ONE bufferData
// call at the end of the load (painted renderer 69 MB, M015 renderer 139 MB); Chrome, whose GPU work runs in its own
// GPU process, copes. Here a large bufferData(target, data, usage) becomes bufferData(target, size, usage) followed
// by bufferSubData in 4 MB pieces: the same bytes end up in the same buffer, nothing else changes.
// On inside the Android app (Capacitor puts window.androidBridge there before any page script); in a browser only
// with "dfchunk=1" in the address. "dfchunk=0" turns it off (to compare).
(function () {
  'use strict';
  const address = location.search + '&' + location.hash;
  const forced = /(?:^|[#?&])dfchunk=([01])(?:&|$)/i.exec(address);
  const on = forced ? forced[1] === '1' : !!window.androidBridge;
  if (!on) return;
  const CHUNK = 4 * 1024 * 1024;
  window.DF_CHUNKED_UPLOADS = { chunk: CHUNK, calls: 0, largest: 0 };
  for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    if (!C) continue;
    const P = C.prototype, bufferData = P.bufferData, bufferSubData = P.bufferSubData;
    P.bufferData = function (target, data, usage) {
      if (arguments.length !== 3 || !data || typeof data !== 'object' || !(data.byteLength > CHUNK)) {
        return bufferData.apply(this, arguments);
      }
      const bytes = ArrayBuffer.isView(data) ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength)
        : data instanceof ArrayBuffer ? new Uint8Array(data) : null;
      if (!bytes) return bufferData.apply(this, arguments);
      bufferData.call(this, target, bytes.byteLength, usage);
      for (let at = 0; at < bytes.byteLength; at += CHUNK) {
        bufferSubData.call(this, target, at, bytes.subarray(at, Math.min(at + CHUNK, bytes.byteLength)));
      }
      const s = window.DF_CHUNKED_UPLOADS; s.calls++; s.largest = Math.max(s.largest, bytes.byteLength);
    };
  }
})();
