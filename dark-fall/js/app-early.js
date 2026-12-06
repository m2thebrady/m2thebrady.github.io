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
