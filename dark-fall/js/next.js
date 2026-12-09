// Dark Fall 3D — next renderer layer, N110 (M018, Fable input 3: the asset pipeline and foliage;
// N100 = M017, Fable input 2: the rendering core).
//
// What this is
//   The painted renderer. It embeds three.js r170 (vendor/three) in the same offline HTML file
//   and, from M017 on, draws the whole 3D picture: the existing M015 world, re-lit; the sun
//   shadow map; contact shade; and the sprites on their own unlit material.
//
// When it runs
//   By default, whenever the browser has WebGL 2.
//   ...html?renderer=legacy  (or #renderer=legacy) keeps the M015 renderer, exactly as in M015/M016.
//   If WebGL 2 is missing, or anything in this layer fails to start or to compile on a device,
//   the M015 renderer takes over by itself and DF_NEXT.report().error says why.
//
// Files of the layer (one classic script, in this order — see src/next.parts.txt)
//   00-next-renderer.js   this file: switches, three.js loader, shared state
//   10-zone-look.js       ZONE_LOOK — the one table that sets light, fog and grade per zone
//   20-world-pack.js      the M015 triangles as three.js geometry; culling and cutaway ranges
//   30-world-material.js  DFWorldMaterial (toon bands, sun shadow, pools, fog, grade; land, rock)
//   40-sun-shadow.js      the sun shadow map
//   50-light-pools.js     lanterns, hearths and braziers as small warm lights
//   60-sprites-contact.js DFSpriteMaterial (heroes untouched, enemy rim light) and contact shade
//   70-atmosphere.js      lantern halos and ground mist inside the 3D picture, under the sprites
//   72-rain.js            M037: rain streaks and splashes in the 3D picture, and the wetness rain brings
//   74-sky.js             M038: the sky behind the world and the far haze, for the low (perspective) camera
//   80-assets.js          M018: placed assets (.glb) — collision, instanced copies, levels of detail,
//                         cut-away fade, per-copy variation, retiring old art     (global DF_ASSETS)
//   82-asset-scatter.js   M018: natural placement helpers (cluster, scatter)
//   84-terrain.js         M019: painted terrain — sections declared by zones (a.terrain), 64 m pages cut from
//                         groundY(x, z), coverage and feather, what old ground it replaces, the report
//   86-terrain-paint.js   M019: the painter — per page, from roads, ground classes, walls, trees, slope,
//                         shade and water: layer weights, tint, hollows (no art files: built at load)
//   88-terrain-decals.js  M019: painted patches on the ground (ruts, grass tongues, litter, moss, foam, wear)
//   90-renderer.js        start-up, the frame, fall-backs, DF_NEXT.report()
//
// This script loads BEFORE the game script. Classic scripts share their top-level names, so
// the functions here can use the game's own variables (gl, canvas, camera, geometry, ...) when
// they are called later. Every file is wrapped in a function so that the layer adds TWO global
// names only: DF_NEXT, and DF_ASSETS (= DF_NEXT.assets, the name zone code uses to place assets).
const DF_NEXT = (() => {
  'use strict';
  const address = (location.search + '&' + location.hash.replace(/^#/, '')).toLowerCase();
  const flag = name => (new RegExp('(?:^|[?&])' + name + '=([^&]*)').exec(address) || [])[1] ?? null;
  const onOff = (name, fallback) => { const v = flag(name); return v === null ? fallback : v !== '0' && v !== 'off'; };

  const N = {
    version: 'N120',
    // false only when the address says renderer=legacy. Read by src/game/98-next-renderer-hook.js.
    wanted: flag('renderer') !== 'legacy',
    active: false, error: null, frames: 0,
    THREE: null, addons: null, renderer: null, scene: null, casterScene: null, camera: null,
    // Switches for testing, all optional:  &shadows=0  &pools=0  &rim=0  &smooth=0  &multidraw=0  &msaa=0|1  &wind=0  &assets=0
    options: {
      shadows: onOff('shadows', true), pools: onOff('pools', true), rim: onOff('rim', true), wind: onOff('wind', true),
      smooth: onOff('smooth', true), multidraw: onOff('multidraw', true),
      msaa: flag('msaa') === null ? null : flag('msaa') === '1',
      quality: flag('quality'),                       // force 'high' | 'auto' | 'performance' for a test
    },
    // What the in-game "Graphics quality" setting means for this layer. Auto is the phone target.
    QUALITY: {
      high:        { shadowSize: 2048, pcf: 9, lamps: 8, aniso: 8, msaa: true },
      auto:        { shadowSize: 1024, pcf: 4, lamps: 6, aniso: 4, msaa: false },
      performance: { shadowSize: 1024, pcf: 1, lamps: 4, aniso: 2, msaa: false },
    },
    quality: null, qualityName: null,
    // Weather values the materials read every frame.
    //   wet       THE hook for step 2.0 (rain): 0 = dry, 1 = soaked. Set this one number from the weather
    //             code; the world material, every placed asset and (input 4) the terrain darken and take a
    //             sky sheen from it. Nothing sets it in M018, so the picture is dry.
    //   wind      for new foliage only: direction (x, z), strength = sway of a tree top in metres.
    weather: { wet: 0, darken: 0.22, sheen: 0.26, wind: { x: 0.86, z: 0.5, strength: 0.16 } },
    frameHooks: [],
    flag,
  };

  // Run the embedded three.js text once. It defines window.THREE and window.DF_THREE_ADDONS.
  N.loadThree = function () {
    if (!window.THREE) {
      const node = document.getElementById('df-vendor-three');
      if (!node) throw Error('three.js is not embedded in this build');
      (0, eval)(node.textContent);
    }
    N.THREE = window.THREE; N.addons = window.DF_THREE_ADDONS;
    return N.THREE;
  };

  // Code that wants to run once per frame, after the camera is set and before drawing.
  N.onFrame = fn => { N.frameHooks.push(fn); };
  return N;
})();
// Dark Fall 3D — next renderer, zone looks (N100, M017).
//
// ONE table decides how the environment is lit in each zone. It is authored for the default
// weather ("Highland light") and filled from Style Bible SB001: same family as the heroes,
// one step darker. The six weather presets do not have their own looks; they scale this
// table (see weather() below).
//
// Nothing in here reaches the sprites. Heroes are drawn at the colour of their own artwork.
//
// How a look is used by the world material (src/next/30-world-material.js), in display
// (gamma) colour space, exactly like the M015 shader did its maths:
//
//     albedo  = texture x vertex tint                       (the tint is hand-placed shade = AO)
//     light   = shade + (mid - shade) * wMid * direct + (key - mid) * wKey * direct
//                 wMid / wKey   two soft steps of N.L  -> three bands (shade / mid / key)
//                 direct        sun shadow x cloud shadow, so a cast shadow lands in the shade band
//     colour  = albedo * (light + warm pools from lanterns / hearths / braziers)
//     colour  = grade(colour)   exposure, contrast about a pivot, saturation, split tone, floor
//     colour  = mix(colour, fog colour, haze)
//
// M025 adds two fields (0 / 1 = no change, the value every zone but the Plains has):
//     bounce  [r, g, b]  warm light thrown back by sunlit ground onto faces turned AWAY from the sun
//                        (a gate front or a wall face in its own shade); full on upright faces, none
//                        on ground looking at the sky, and less inside a cast shadow's own floor
//     reach   fog distance scale: < 1 brings the haze nearer, so the far part of the picture softens
//
// To tune a zone: change numbers here, rebuild, and re-run tools/qa (style numbers per spot).
(() => {
  'use strict';
  const N = DF_NEXT;

  // Colours are multipliers on the painted texture; 1 = texture as painted.
  const ZONE_LOOK = {
    // Royal Haven — warm, lived-in, safe. Target L* 32-36, range >= 25, colour 10-14.
    haven: {
      key:   [1.20, 1.07, 0.85],          // surfaces facing the sun (warm)
      mid:   [0.82, 0.78, 0.72],          // glancing light
      shade: [0.385, 0.42, 0.52],         // away from the sun, and inside cast shadows (cool)
      ramp:  [0.02, 0.50, 0.060],         // N.L where mid starts, where key starts, softness of each step
      soft:  0.62,                        // share of the key band that faces without a facing get (leaf cards, blades)
      sunPull: 0, sun: [-0.62, 1.0, 0.48],
      shadow: 0.94,                       // 1 = cast shadows reach the full shade band
      cloud: [0.30, 0.012],               // strength and size (1/m) of drifting cloud shadow
      pools: 0.32,                        // lantern / hearth strength in daylight
      contact: 0.50,                      // blob contact shade (M015 = 1)
      contactSprite: 0.95,                // the blob under heroes and enemies (they cast no sun shadow)
      leafShadow: 0.55,                   // how much of the sun shadow leaf cards take (they shadow each other)
      poolSun: 0.75,                      // how much full sun hides a lantern pool
      fog:   { color: [0.30, 0.34, 0.36], amount: 0.20 },
      grade: { exposure: 0.80, contrast: 1.28, pivot: 0.30, saturation: 0.75,
               low: [0.94, 0.98, 1.06], high: [1.05, 1.00, 0.93], floor: [0.050, 0.052, 0.060] },
      clear: [0.090, 0.105, 0.110],
      rim:   [0.58, 0.72, 0.90],
    },
    // Royal Plains — open, light, wind-blown; high sun and cloud shadow. Target L* 32-36, colour 13-17.
    // M025 (the East Gate against Classic RP001): shade lifted and a little warmer, cast shadows less deep (the wall's
    // shadow was the darkest thing in the view), warm light thrown back from the sunlit meadow onto faces in shade
    // (the gate's field face looks east, away from the south-west sun), and haze that starts nearer and is
    // lighter, so the picture softens with distance as the Classic painting does.
    plains: {
      key:   [1.18, 1.08, 0.82],
      mid:   [0.80, 0.79, 0.70],
      shade: [0.47, 0.49, 0.53],          // M019: 0.40, 0.45, 0.52
      ramp:  [0.02, 0.50, 0.060],
      soft:  0.66,
      sunPull: 0, sun: [-0.62, 1.0, 0.48],
      shadow: 0.80,                       // M019: 0.94
      cloud: [0.70, 0.0085],
      pools: 0.30,
      contact: 0.50, contactSprite: 0.95,
      leafShadow: 0.55, poolSun: 0.75,
      fog:   { color: [0.44, 0.47, 0.43], amount: 0.42 },       // M019: 0.36, 0.40, 0.37 / 0.22
      bounce: [0.19, 0.14, 0.06], reach: 0.70,                  // M019: none / 1
      grade: { exposure: 0.835, contrast: 1.40, pivot: 0.30, saturation: 0.57,         // M019: exposure 0.87 (the haze lifts the far half)
               low: [0.95, 0.99, 1.04], high: [1.06, 1.00, 0.90], floor: [0.050, 0.055, 0.050] },
      clear: [0.095, 0.115, 0.095],
      rim:   [0.60, 0.74, 0.90],
    },
    // Wildwood entry — quiet, cool greens, first shade. Target L* 28-32, colour 10-14.
    wildEntry: {
      key:   [1.06, 1.06, 0.86],
      mid:   [0.78, 0.82, 0.74],
      shade: [0.47, 0.53, 0.58],
      ramp:  [0.04, 0.52, 0.065],
      soft:  0.90,
      sunPull: 0, sun: [-0.50, 1.0, 0.40],
      shadow: 0.95,
      cloud: [0.22, 0.012],
      pools: 0.50,
      contact: 0.55, contactSprite: 0.95,
      leafShadow: 0.35, poolSun: 0.75,
      fog:   { color: [0.28, 0.34, 0.32], amount: 0.50 },
      grade: { exposure: 0.92, contrast: 1.18, pivot: 0.27, saturation: 0.57,
               low: [0.92, 0.99, 1.05], high: [1.03, 1.02, 0.92], floor: [0.045, 0.052, 0.050] },
      clear: [0.070, 0.090, 0.080],
      rim:   [0.56, 0.74, 0.92],
    },
    // Deep Wildwood — oppressive; light only in pools and shafts. Target L* 22-26, colour 8-12.
    wildDeep: {
      key:   [1.02, 1.04, 0.82],
      mid:   [0.56, 0.61, 0.56],
      shade: [0.27, 0.33, 0.37],
      ramp:  [0.06, 0.54, 0.070],
      soft:  0.52,
      sunPull: 0, sun: [-0.42, 1.0, 0.34],
      shadow: 0.97,
      cloud: [0.10, 0.012],
      pools: 0.70,
      contact: 0.60, contactSprite: 0.95,
      leafShadow: 0.50, poolSun: 0.75,
      fog:   { color: [0.155, 0.205, 0.195], amount: 0.50 },
      grade: { exposure: 0.86, contrast: 1.20, pivot: 0.22, saturation: 0.70,
               low: [0.90, 0.99, 1.06], high: [1.04, 1.03, 0.90], floor: [0.040, 0.048, 0.048] },
      clear: [0.050, 0.068, 0.062],
      rim:   [0.54, 0.76, 0.96],
    },
    // Castle grounds — cold, heavy, hostile; cool overcast. Target L* 24-28, colour <= 9.
    castle: {
      key:   [0.90, 0.92, 0.94],
      mid:   [0.68, 0.71, 0.75],
      shade: [0.34, 0.375, 0.44],
      ramp:  [0.00, 0.50, 0.090],
      soft:  0.60,
      sunPull: 0, sun: [-0.40, 1.0, 0.55],
      shadow: 0.80,
      cloud: [0.26, 0.010],
      pools: 0.60,
      contact: 0.60, contactSprite: 0.95,
      leafShadow: 0.55, poolSun: 0.6,
      fog:   { color: [0.215, 0.235, 0.26], amount: 0.36 },
      grade: { exposure: 0.69, contrast: 1.20, pivot: 0.24, saturation: 0.62,
               low: [0.93, 0.98, 1.07], high: [1.00, 1.00, 0.98], floor: [0.045, 0.048, 0.056] },
      clear: [0.070, 0.078, 0.090],
      rim:   [0.62, 0.74, 0.92],
    },
    // Keep interior — no sun. Braziers, hearths and lamps are the key light. Target L* 16-20.
    keep: {
      key:   [0.40, 0.42, 0.50],          // with no sun the three bands collapse into this cool ambient
      mid:   [0.40, 0.42, 0.50],
      shade: [0.40, 0.42, 0.50],
      ramp:  [0.00, 0.50, 0.090],
      soft:  0.5,
      sunPull: 0, sun: [-0.62, 1.0, 0.48],
      shadow: 0,
      cloud: [0, 0.01],
      pools: 1.55,
      contact: 0.70, contactSprite: 0.95,
      leafShadow: 0.0, poolSun: 0.0,
      fog:   { color: [0.07, 0.075, 0.095], amount: 0.30 },
      grade: { exposure: 1.09, contrast: 1.22, pivot: 0.16, saturation: 0.62,
               low: [0.92, 0.96, 1.10], high: [1.06, 1.00, 0.90], floor: [0.036, 0.038, 0.048] },
      clear: [0.040, 0.043, 0.055],
      rim:   [0.60, 0.72, 0.95],
    },
  };

  // Plan view (the top-down map camera) is a diagram, not a mood: even light, no fog, no grade.
  const PLAN_LOOK = {
    key: [1.0, 1.0, 0.97], mid: [0.86, 0.86, 0.85], shade: [0.66, 0.68, 0.72], ramp: [0.0, 0.5, 0.09], soft: 0.6,
    sunPull: 0, sun: [-0.67, 1, 0.47], shadow: 0, cloud: [0, 0.01], pools: 0, contact: 0.8, contactSprite: 0.9, leafShadow: 0, poolSun: 0,
    fog: { color: [0.5, 0.55, 0.53], amount: 0 },
    grade: { exposure: 1, contrast: 1, pivot: 0.3, saturation: 1, low: [1, 1, 1], high: [1, 1, 1], floor: [0, 0, 0] },
    clear: [0.149, 0.192, 0.149], rim: [0.6, 0.72, 0.9],
  };

  const ORDER = ['haven', 'plains', 'wildEntry', 'wildDeep', 'castle'];
  const smooth = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

  // Zone weights along the world's west -> east axis, from the game's own layout numbers.
  // Returns five weights (haven, plains, wildEntry, wildDeep, castle) that add up to 1.
  function weightsAt(x) {
    const gate = EASTERN_LAYOUT.forestGate.x, moat = CASTLE_GROUNDS.moatWest, east = TOWN.maxX;
    const b0 = smooth(east - 16, east + 4, x);                 // Haven -> Plains just inside the East Gate
    const b1 = smooth(gate - 26, gate + 14, x);                // Plains -> Wildwood entry at the forest gate
    const deepFrom = gate + (moat - gate) * 0.16, deepTo = gate + (moat - gate) * 0.42;
    const b2 = smooth(deepFrom, deepTo, x);                    // entry -> deep wood, over about 270 m
    const b3 = smooth(moat - 46, moat + 8, x);                 // deep wood -> castle grounds at the moat
    return [1 - b0, b0 * (1 - b1), b1 * (1 - b2), b2 * (1 - b3), b3];
  }

  const mix3 = (out, a, k) => { out[0] += a[0] * k; out[1] += a[1] * k; out[2] += a[2] * k; };
  function blank() {
    return { key: [0, 0, 0], mid: [0, 0, 0], shade: [0, 0, 0], ramp: [0, 0, 0], soft: 0, sunPull: 0, sun: [0, 0, 0], shadow: 0,
      cloud: [0, 0], pools: 0, contact: 0, contactSprite: 0, leafShadow: 0, poolSun: 0, fog: { color: [0, 0, 0], amount: 0 },
      grade: { exposure: 0, contrast: 0, pivot: 0, saturation: 0, low: [0, 0, 0], high: [0, 0, 0], floor: [0, 0, 0] },
      clear: [0, 0, 0], rim: [0, 0, 0], bounce: [0, 0, 0], reach: 0 };
  }
  const NO_BOUNCE = [0, 0, 0];
  function accumulate(out, L, k) {
    if (k <= 0) return;
    mix3(out.key, L.key, k); mix3(out.mid, L.mid, k); mix3(out.shade, L.shade, k); mix3(out.ramp, L.ramp, k);
    out.soft += L.soft * k; out.sunPull += L.sunPull * k; mix3(out.sun, L.sun, k); out.shadow += L.shadow * k;
    out.cloud[0] += L.cloud[0] * k; out.cloud[1] += L.cloud[1] * k; out.pools += L.pools * k; out.contact += L.contact * k; out.contactSprite += L.contactSprite * k; out.leafShadow += L.leafShadow * k; out.poolSun += L.poolSun * k;
    mix3(out.fog.color, L.fog.color, k); out.fog.amount += L.fog.amount * k;
    const g = out.grade, G = L.grade;
    g.exposure += G.exposure * k; g.contrast += G.contrast * k; g.pivot += G.pivot * k; g.saturation += G.saturation * k;
    mix3(g.low, G.low, k); mix3(g.high, G.high, k); mix3(g.floor, G.floor, k);
    mix3(out.clear, L.clear, k); mix3(out.rim, L.rim, k);
    mix3(out.bounce, L.bounce || NO_BOUNCE, k); out.reach += (L.reach ?? 1) * k;          // M025 (absent = 0 / 1: no change)
  }

  // The weather presets scale the table. Everything is relative to "Highland light", the
  // preset the table was authored under, so highland returns the table unchanged.
  function weather(out, v, ctx) {
    const base = SKY_PRESETS.highland;
    const kd = Math.min(1.25, v.diffuse / base.diffuse);              // how much direct sun is left
    const ka = v.ambient / base.ambient;                              // how bright the sky fill is
    const tint = [v.tint[0] / base.tint[0], v.tint[1] / base.tint[1], v.tint[2] / base.tint[2]];
    const hazier = Math.min(0.6, Math.max(0, (v.amount - base.amount) / 0.4));   // mist and drizzle veil the scene
    const fz = (out.fog.color[0] + out.fog.color[1] + out.fog.color[2]) / 3, fv = (v.fog[0] + v.fog[1] + v.fog[2]) / 3;
    for (let i = 0; i < 3; i++) {
      const shade = out.shade[i] * (0.55 + 0.45 * ka);
      out.mid[i] = (shade + (out.mid[i] - out.shade[i]) * kd) * tint[i];
      out.key[i] = (shade + (out.key[i] - out.shade[i]) * kd) * tint[i];
      out.shade[i] = shade * (0.5 + 0.5 * tint[i]);
      const own = out.fog.color[i] * (0.5 + 0.5 * tint[i]);
      out.fog.color[i] = own * (1 - hazier) + v.fog[i] * (fz / fv) * 1.25 * hazier;
      out.clear[i] *= 0.5 + 0.5 * tint[i];
    }
    out.shadow *= Math.min(1, v.shadow);
    out.fog.amount = Math.min(0.78, out.fog.amount * (0.42 + 0.58 * v.amount / base.amount) * (1 + 0.55 * (ctx.north || 0)));
    out.pools *= 0.72 + 1.55 * v.glow;                                // lanterns matter more at dusk and in murk
    out.cloud[0] *= Math.min(1, kd);
    for (let i = 0; i < 3; i++) out.bounce[i] *= Math.min(1, kd);     // M025: no sun on the ground, no light thrown back from it
    // M037: Clear daylight is its own sky, not Highland light again — hardly a cloud shadow, crisper colour, less haze;
    // Veiled morning brings the haze in near, in every zone (M015 kept its fog for the northern highlands).
    const crisp = Math.min(1, Math.max(0, (0.20 - v.amount) / 0.155)), veil = Math.min(1, Math.max(0, (v.amount - 0.40) / 0.19));
    if (crisp > 0) { out.cloud[0] *= 1 - 0.75 * crisp; out.grade.saturation += 0.07 * crisp; out.grade.exposure *= 1 + 0.035 * crisp; out.fog.amount *= 1 - 0.45 * crisp; }
    if (veil > 0) { out.reach *= 1 - 0.45 * veil; out.fog.amount = Math.min(0.82, out.fog.amount * (1 + 0.25 * veil)); out.grade.saturation -= 0.06 * veil; }
    // M041 (step 2.0b): night. The preset's tint, ambient and diffuse already make the light dim, cool moonlight from
    // the moon's side; here what only night does: no cloud shadows or light thrown back from the ground, lanterns,
    // torches and hearths stronger, a gentler grade so the darks stay dark blue instead of crushing to black (the
    // Plains' contrast 1.4 turns anything under ~0.1 black), less colour, cool darks and warm lights (lamp pools stay
    // warm), and a dark blue haze. At 0 (every other sky) nothing here changes a number.
    const nt = Math.min(1, Math.max(0, v.night || 0));
    if (nt > 0) {
      const g = out.grade, lerp1 = (a, b) => a + (b - a) * nt;
      out.cloud[0] *= 1 - 0.85 * nt;
      for (let i = 0; i < 3; i++) out.bounce[i] *= 1 - nt;
      out.pools *= 1 + 1.1 * nt;
      out.poolSun = lerp1(out.poolSun, 0.35);
      g.exposure *= 1 + 0.38 * nt; g.contrast = lerp1(g.contrast, 1.24); g.pivot = lerp1(g.pivot, 0.20); g.saturation *= 1 - 0.30 * nt;
      for (let i = 0; i < 3; i++) {
        g.low[i] = lerp1(g.low[i], [0.86, 0.96, 1.20][i]); g.high[i] = lerp1(g.high[i], [1.10, 1.00, 0.84][i]);
        g.floor[i] = lerp1(g.floor[i], [0.020, 0.028, 0.050][i]);
        out.fog.color[i] = lerp1(out.fog.color[i], [0.10, 0.13, 0.19][i] * 0.75 + out.fog.color[i] * 0.25);
      }
    }
    if (ctx.indoor) { out.fog.amount *= 0.15; out.cloud[0] = 0; out.pools *= 1.35; }
    out.rain = v.rain; out.glow = v.glow; out.night = nt * (ctx.indoor ? 0.5 : 1);
  }

  // Look for this frame. scene 0 = outdoor world, 1 = keep interior. `below` = party is in the crypt.
  function resolve(scene, below, ctx) {
    if (camera.plan) { const p = blank(); accumulate(p, PLAN_LOOK, 1); p.name = 'plan'; p.weights = null; p.sunDir = norm(p.sun); p.rain = 0; p.glow = 0; return p; }
    const out = blank();
    let w = null;
    if (scene === 1 || below) accumulate(out, ZONE_LOOK.keep, 1);
    else { w = weightsAt(camera.x); for (let i = 0; i < ORDER.length; i++) accumulate(out, ZONE_LOOK[ORDER[i]], w[i]); }
    const v = SKY.visual;
    if (scene === 1 || below) { out.rain = 0; out.glow = 1; }
    else weather(out, v, ctx);
    // Sun direction: the weather preset's sun, pulled toward the zone's own sun by sunPull.
    const ws = norm(v.sun), zs = norm(out.sun), k = out.sunPull;
    out.sunDir = norm([ws[0] + (zs[0] - ws[0]) * k, ws[1] + (zs[1] - ws[1]) * k, ws[2] + (zs[2] - ws[2]) * k]);
    out.weights = w;
    out.name = scene === 1 ? 'keep' : below ? 'crypt' : ORDER[w.indexOf(Math.max(...w))];
    return out;
  }

  N.look = { ZONE_LOOK, PLAN_LOOK, ORDER, weightsAt, resolve };
})();
// Dark Fall 3D — next renderer, the existing world as three.js geometry (N100, M017).
//
// The M015 world is 1.5 million code-built triangles in the global `geometry` list, indexed
// into 16 m chunks (WORLD_SCENES[0] = outdoors, [1] = keep interior). M015 packed them into
// one vertex buffer per scene, in draw ranges grouped by material + cutaway group + chunk.
// This file makes the SAME ranges in the SAME order, so culling, cutaways and the draw /
// vertex counts in DarkFall3D047.performance.render stay what they were — but as a three.js
// BufferGeometry that the new world material and the sun shadow pass can draw.
//
// Vertex layout (24 bytes, M015 used 40):
//     position  3 x float32      uv  2 x float32          -> one interleaved float buffer
//     dfNormal  4 x int8 (normalised): face normal x,y,z ; w = vertex tint / 2,
//               negative when the triangle is "unlit" in M015 terms (leaf cards, signs, flames)
//
// Drawing: one three.js Mesh per material ("range mesh"). Each frame the visible ranges of
// that material are written into two Int32Arrays and three.js draws them with ONE
// multi-draw call (see rangeMesh()).
(() => {
  'use strict';
  const N = DF_NEXT;
  const ROCK = /^(passRock|passScree|ridgeRock|ridgeScree|ridgeMoss)$/;      // M015's three-way rock mapping
  const worlds = [null, null];
  let stamp = 0;

  // --- packing ---------------------------------------------------------------------------
  function pack(scene) {
    const t0 = performance.now();
    const groups = new Map();
    const touch = (mat, roofId, detail, cutawayFor) => {
      const key = mat + '|' + (roofId || '') + '|' + (detail ? 'd' : '') + '|' + (cutawayFor || '');
      let group = groups.get(key);
      if (!group) {
        group = { mat, roofId, groundDetail: detail, cutawayFor, land: mat === 'terrain', rock: ROCK.test(mat), chunks: new Map() };
        groups.set(key, group);
      }
      return group;
    };
    const entry = (chunk, mat, roofId, detail, cutawayFor) => {
      const group = touch(mat, roofId, detail, cutawayFor);
      let list = group.chunks.get(chunk);
      if (!list) { list = []; group.chunks.set(chunk, list); }
      return list;
    };
    let count = 0;
    // M018: old art that a new asset replaces (a zone-owned list, see 80-assets.js) is left out here.
    // This is the one place that decides which M015 triangles the painted renderer draws.
    const retired = N.assets && N.assets.enabled() ? N.assets.retired : null;
    // M019: old ground that the painted terrain covers completely (its own switch: the terrain decides,
    // from its sections, which M015 terrain triangles and flat ground art lie wholly under it).
    const covered = scene === 0 && N.terrain && N.terrain.active() ? N.terrain.covers : null;
    for (const chunk of WORLD_SCENES[scene]) {
      chunk.nextRanges = null;
      for (const t of chunk.tris) {
        if (t.gpuSkip) continue;
        if ((retired && retired(t)) || (covered && covered(t))) {
          // M019: a group still takes its place in the draw order where its FIRST triangle stands, retired or not.
          // (Groups of one material are drawn in the order they are first met. When the first triangle of a group
          // was retired at the East Gate, the group moved behind another of the same material and a few pixels of
          // overlapping grass changed 100 m away. Retiring art in one place must not change the picture elsewhere.)
          touch(t.mat, t.roofId, !!t.groundDetail, null); if (t.ridgeCutV) touch('passScree', null, false, t.roofId);
          continue;
        }
        entry(chunk, t.mat, t.roofId, !!t.groundDetail, null).push(t); count += 3;
        if (t.ridgeCutV) { entry(chunk, 'passScree', null, false, t.roofId).push(t); count += 3; }   // cut face shown while a ridge is cut away
      }
    }
    const f32 = new Float32Array(count * 5), i8 = new Int8Array(count * 4);
    let o = 0;                                                   // vertex index
    const put = (v, n, uv, tint, unlit) => {
      const a = o * 5, b = o * 4;
      f32[a] = v[0]; f32[a + 1] = v[1]; f32[a + 2] = v[2]; f32[a + 3] = uv[0]; f32[a + 4] = uv[1];
      const k = 127 / (Math.hypot(n[0], n[1], n[2]) || 1);
      i8[b] = Math.round(n[0] * k); i8[b + 1] = Math.round(n[1] * k); i8[b + 2] = Math.round(n[2] * k);
      const w = Math.round(Math.min(1, Math.max(0, tint * 0.5)) * 127);
      i8[b + 3] = unlit ? -Math.max(1, w) : w;
      o++;
    };
    const ordered = [...groups.values()].filter(g => g.chunks.size).sort((a, b) => a.mat.localeCompare(b.mat));      // (groups with nothing left to draw are dropped; the others keep their order)
    const mats = new Map();
    let rangeCount = 0;
    for (const [order, group] of ordered.entries()) {
      group.order = order; group.ranges = []; group.stamp = 0; group.n = 0;
      group.crypt = !!(group.roofId && group.roofId.startsWith('crypt-'));
      const start = o;
      for (const [chunk, list] of group.chunks) {
        const first = o;
        for (const t of list) for (let i = 0; i < 3; i++) {
          if (group.cutawayFor) put(t.ridgeCutV[i], t.ridgeCutN, t.ridgeCutUV[i], 0.87, false);
          else put(t.v[i], t.n, t.uv[i], t.tint, t.unlit);
        }
        const range = { chunk, first, count: o - first, group };
        group.ranges.push(range); (chunk.nextRanges ??= []).push(range);
      }
      delete group.chunks;
      group.list = new Array(group.ranges.length);
      rangeCount += group.ranges.length;
      let m = mats.get(group.mat);
      if (!m) { m = { name: group.mat, index: mats.size, first: start, count: 0, ranges: 0, groups: [], land: group.land, rock: group.rock, material: null, mesh: null, caster: null, info: null }; mats.set(group.mat, m); }
      m.count += o - start; m.ranges += group.ranges.length; m.groups.push(group); group.m = m;
    }
    let smoothed = 0;
    if (N.options.smooth) for (const m of mats.values()) {
      const deg = N.material.smoothAngle(m.name);
      if (deg > 0 && m.count >= 3) { smoothNormals(f32, i8, m.first, m.count, Math.cos(deg * Math.PI / 180)); smoothed += m.count; }
    }
    return { scene, groups: ordered, mats, count, rangeCount, f32, i8, smoothed, packMs: Math.round(performance.now() - t0) };
  }

  // Risk (1) of the plan: every normal in the M015 world is a face normal, so toon bands show
  // each facet of a round shape. For organic materials (bark, rock, terrain) the normals of
  // faces that meet at a point at less than the given angle are averaged (corner-angle weights).
  // Buildings are left faceted on purpose. Works inside one material's block of the buffer.
  function smoothNormals(f32, i8, first, count, cosLimit) {
    let size = 1; while (size < count * 2) size <<= 1;
    const head = new Int32Array(size).fill(-1), next = new Int32Array(count);
    const qx = new Int32Array(count), qy = new Int32Array(count), qz = new Int32Array(count);
    const weight = new Float32Array(count), out = new Float32Array(count * 3), slot = new Int32Array(count);
    const mask = size - 1;
    for (let i = 0; i < count; i++) {
      const a = (first + i) * 5;
      const x = qx[i] = Math.round(f32[a] * 256), y = qy[i] = Math.round(f32[a + 1] * 256), z = qz[i] = Math.round(f32[a + 2] * 256);
      const h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & mask;
      slot[i] = h; next[i] = head[h]; head[h] = i;
    }
    for (let t = 0; t < count; t += 3) for (let c = 0; c < 3; c++) {          // corner angles
      const i = t + c, j = t + (c + 1) % 3, k = t + (c + 2) % 3, a = (first + i) * 5, b = (first + j) * 5, d = (first + k) * 5;
      const ux = f32[b] - f32[a], uy = f32[b + 1] - f32[a + 1], uz = f32[b + 2] - f32[a + 2];
      const vx = f32[d] - f32[a], vy = f32[d + 1] - f32[a + 1], vz = f32[d + 2] - f32[a + 2];
      const len = Math.hypot(ux, uy, uz) * Math.hypot(vx, vy, vz);
      weight[i] = len > 1e-12 ? Math.acos(Math.min(1, Math.max(-1, (ux * vx + uy * vy + uz * vz) / len))) : 0;
    }
    for (let i = 0; i < count; i++) {
      const b = (first + i) * 4, nx = i8[b], ny = i8[b + 1], nz = i8[b + 2];
      let sx = 0, sy = 0, sz = 0;
      for (let j = head[slot[i]]; j >= 0; j = next[j]) {
        if (qx[j] !== qx[i] || qy[j] !== qy[i] || qz[j] !== qz[i]) continue;
        const c = (first + j) * 4, mx = i8[c], my = i8[c + 1], mz = i8[c + 2];
        if (nx * mx + ny * my + nz * mz < cosLimit * 16129) continue;         // 127 * 127
        const w = weight[j]; sx += mx * w; sy += my * w; sz += mz * w;
      }
      const len = Math.hypot(sx, sy, sz);
      if (len > 1e-6) { out[i * 3] = sx / len; out[i * 3 + 1] = sy / len; out[i * 3 + 2] = sz / len; }
      else { out[i * 3] = nx / 127; out[i * 3 + 1] = ny / 127; out[i * 3 + 2] = nz / 127; }
    }
    for (let i = 0; i < count; i++) {
      const b = (first + i) * 4;
      i8[b] = Math.round(out[i * 3] * 127); i8[b + 1] = Math.round(out[i * 3 + 1] * 127); i8[b + 2] = Math.round(out[i * 3 + 2] * 127);
    }
  }

  // --- three.js objects ------------------------------------------------------------------
  // A Mesh that draws a list of vertex ranges of a shared geometry with one multi-draw call.
  // three.js r170 has exactly this path for its BatchedMesh class: when `isBatchedMesh` is set
  // it draws `_multiDrawStarts / _multiDrawCounts / _multiDrawCount` (WEBGL_multi_draw, or a
  // plain loop when the extension is missing). We use that path without the BatchedMesh class.
  // The extra fields below are the ones r170 reads on a batched object; our shaders have none
  // of the batching uniforms, so three.js skips them. (vendor/three is pinned to r170.)
  function rangeMesh(geometry, material, capacity) {
    const T = N.THREE, m = new T.Mesh(geometry, material);
    m.frustumCulled = false; m.matrixAutoUpdate = false;
    m.isBatchedMesh = true;
    m._multiDrawStarts = new Int32Array(Math.max(1, capacity)); m._multiDrawCounts = new Int32Array(Math.max(1, capacity));
    m._multiDrawCount = 0; m._multiDrawInstances = null;
    m._colorsTexture = null; m.colorTexture = null; m._matricesTexture = null; m._indirectTexture = null;
    m.visible = false; m.dfStamp = 0;
    return m;
  }
  function pushRange(mesh, first, count) {
    const n = mesh._multiDrawCount, S = mesh._multiDrawStarts, C = mesh._multiDrawCounts;
    if (n && S[n - 1] + C[n - 1] === first) C[n - 1] += count;
    else { S[n] = first; C[n] = count; mesh._multiDrawCount = n + 1; }
  }

  function build(scene) {
    if (worlds[scene]) return worlds[scene];
    const T = N.THREE, data = pack(scene);
    const fb = new T.InterleavedBuffer(data.f32, 5), nb = new T.InterleavedBuffer(data.i8, 4);
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.InterleavedBufferAttribute(fb, 3, 0));
    geometry.setAttribute('uv', new T.InterleavedBufferAttribute(fb, 2, 3));
    geometry.setAttribute('dfNormal', new T.InterleavedBufferAttribute(nb, 4, 0, true));
    geometry.boundingSphere = new T.Sphere(new T.Vector3(), Infinity);
    // The CPU copies are only needed for the upload (87 MB outdoors); let them go afterwards.
    const drop = function () { this.array = null; };
    fb.onUpload(drop); nb.onUpload(drop);
    const view = new T.Group(), casters = new T.Group();
    view.matrixAutoUpdate = casters.matrixAutoUpdate = false; view.visible = casters.visible = false;
    N.scene.add(view); N.casterScene.add(casters);
    const w = { scene, geometry, view, casters, groups: data.groups, mats: data.mats, count: data.count, rangeCount: data.rangeCount,
      smoothed: data.smoothed, packMs: data.packMs, bytes: data.count * 24, live: [], liveCasters: [], active: [], casterOpaque: null };
    w.casterOpaque = rangeMesh(geometry, N.material.depth(), data.rangeCount);
    casters.add(w.casterOpaque); w.liveCasters.push(w.casterOpaque);
    worlds[scene] = w;
    return w;
  }

  // Gather the ranges of a set of chunks per group, in buffer order. Chunks must be sorted by .order.
  // M038: `far` (perspective camera only): a chunk farther from the eye than this leaves its fine ground detail out, as
  // M015 does for the whole view past zoom 24 (the zoom a thing that far away is seen at).
  function gather(w, chunks, far) {
    stamp++; const active = w.active; active.length = 0;
    for (const chunk of chunks) {
      const ranges = chunk.nextRanges; if (!ranges) continue;
      const fine = !far || !chunk.center || viewEyeDistance(chunk.center[0], chunk.center[1], chunk.center[2]) - Math.hypot(chunk.extent[0], chunk.extent[2]) * 0.5 < far;
      for (let i = 0; i < ranges.length; i++) {
        const r = ranges[i], g = r.group;
        if (!fine && g.groundDetail) continue;
        if (g.stamp !== stamp) { g.stamp = stamp; g.n = 0; active.push(g); }
        g.list[g.n++] = r;
      }
    }
    active.sort((a, b) => a.order - b.order);
    return active;
  }

  // The main view. Same rules as M015 drawPackedWorld(); fills PERF_STATS the same way.
  function selectView(w, chunks, hidden, below, skipDetail) {
    const active = gather(w, chunks, DF_VIEW.g > 0 ? 24 * DF_VIEW.dist / camera.zoom : 0);
    let draws = 0, vertices = 0;
    for (const mesh of w.live) mesh._multiDrawCount = 0;
    for (const g of active) {
      if (g.groundDetail && skipDetail || below && !g.crypt || g.roofId && hidden.has(g.roofId) || g.cutawayFor && !hidden.has(g.cutawayFor)) continue;
      const m = g.m;
      if (!m.mesh) {
        m.material = N.material.world(m);
        m.mesh = rangeMesh(w.geometry, m.material, m.ranges);
        m.mesh.renderOrder = m.material.transparent ? 100 + m.index : 0;        // blended materials after all opaque ones, in M015's name order
        w.view.add(m.mesh); w.live.push(m.mesh);
      }
      const mesh = m.mesh, list = g.list;
      let first = -1, count = 0;
      for (let i = 0; i < g.n; i++) {
        const r = list[i];
        if (count && first + count === r.first) count += r.count;
        else { if (count) { pushRange(mesh, first, count); draws++; vertices += count; } first = r.first; count = r.count; }
      }
      if (count) { pushRange(mesh, first, count); draws++; vertices += count; }
    }
    for (const mesh of w.live) mesh.visible = mesh._multiDrawCount > 0;
    PERF_STATS.gpuDraws = draws; PERF_STATS.gpuVertices = vertices;
  }

  // Sun shadow casters: opaque ranges go to one mesh (one draw call), cut-out materials keep a
  // mesh each because their depth shader needs the texture's alpha. Hidden roofs and canopies
  // do not cast; ground detail, terrain and light sources never cast.
  function selectCasters(w, chunks, hidden) {
    const active = gather(w, chunks);
    for (const mesh of w.liveCasters) mesh._multiDrawCount = 0;
    let vertices = 0;
    for (const g of active) {
      if (g.groundDetail || g.land || g.cutawayFor || g.roofId && hidden.has(g.roofId)) continue;
      const m = g.m, info = m.info || (m.info = N.material.classify(m.name));
      if (!info.casts) continue;
      let mesh = w.casterOpaque;
      if (info.cutout) {
        if (!m.caster) { m.caster = rangeMesh(w.geometry, N.material.depthCutout(m), m.ranges); w.casters.add(m.caster); w.liveCasters.push(m.caster); }
        mesh = m.caster;
      }
      for (let i = 0; i < g.n; i++) { const r = g.list[i]; pushRange(mesh, r.first, r.count); vertices += r.count; }
    }
    let calls = 0;
    for (const mesh of w.liveCasters) { mesh.visible = mesh._multiDrawCount > 0; if (mesh.visible) calls++; }
    return { vertices, calls };
  }

  N.world = { build, get: scene => worlds[scene], selectView, selectCasters, rangeMesh, pushRange, ROCK };
})();
// Dark Fall 3D — next renderer, the world material (N100, M017).
//
// DFWorldMaterial: ONE shader for everything that is environment.
//   - painted texture x vertex tint (the tint is the hand-placed shade of M015 = ambient occlusion)
//   - three soft toon bands from the sun (shade / mid / key, cool to warm)
//   - sun shadow map (a cast shadow drops the surface into the shade band, never to black)
//   - drifting cloud shadow, warm pools from lanterns / hearths / braziers
//   - environment-only grade and zone fog, done HERE so that sprites never receive them
// Variants (compile-time): DF_LAND (the M015 terrain branch, moved as it was), DF_ROCK (the
// M015 three-way rock mapping), DF_CUTOUT (texture has transparent texels).
// M018 adds the variants new art uses (src/next/80-assets.js), all off for the M015 world:
//   DF_ASSET     per-instance tint, wear (moss / dirt growing over the painted albedo) and fade
//   DF_COVER     crowns and roofs: an opening round each party member they would hide (dithered rim)
//   DF_WIND      sway and flutter in the vertex stage, a different phase for every instance
//   DF_SPRITE    leaf sprites: quads that turn toward the camera (and toward the sun in the shadow map)
//   DF_ALPHA_MIP keeps leaf coverage when the texture is minified (Auto has no anti-aliasing)
//   DF_A2C       alpha-to-coverage edges (High, when the context is anti-aliased)
//   DF_CROWN     M033, trees built by art/_lib/dfcrown.py: every copy is posed differently (wood and leaves together),
//                a wind-bent species leans downwind, a copy leaves a few outer bosses out, and a leaf card looks the
//                sun shadow up ONCE, at its centre (whole sprays lit or shaded: one mass shades the next)
// and ONE weather hook for step 2.0: the uniform dfWet (see `wet` below). At 0 it changes nothing.
// M019 adds the ground (src/next/84-terrain.js):
//   DF_TERRAIN   the painted terrain: eight hand-painted layers from one texture array, mixed by the
//                page's weight maps with height-based blending (crisp painted joins), a second look at
//                every layer (no visible tiling), the page's large-scale tint, and puddles that grow
//                from the painted hollows when dfWet rises
//   DF_DECAL     flat painted patches on the ground (ruts, litter, moss, grass tongues, foam)
// Both use exactly the lighting below, so ground and objects darken, shade and fog together.
//
// All maths is in display (gamma) colour space, as in M015; textures are uploaded untouched.
// The numbers that drive it come from src/next/10-zone-look.js, never from this file.
(() => {
  'use strict';
  const N = DF_NEXT;
  const MAX_LAMPS = 8;

  // --- which material is what -------------------------------------------------------------
  // Light sources and baked light overlays are shown as painted: no sun, no shadow, no grade.
  const EMISSIVE = /Flame|Ember|Glow|^light$|Stained|GlassSign$|KeepLighting|KeepR009Lighting/;
  const NO_CAST = /Water|Tarn|Mire(?!Bank)|Smoke|Mist|Dust|Web/;
  // M041 (step 2.0b): window glass of houses, shops, halls and temples — it glows warm at night (lamplight inside)
  const WINDOW = /^(smithGlass|royalGlass|hamletGlass|hamletAmberGlass|furnHomeLattice|furnHomeWarm|furnArcaneGlass|furnTruthGlass|furnSunGlass)\d*$/;
  // Organic shapes whose facets are smoothed at load (degrees between neighbouring faces).
  const ORGANIC = /Bark|Rock|Scree|ridgeMoss|Sandstone|Shale|Strata|Lith|Boulder|Root|Fracture|^terrain$/;
  const smoothAngle = name => ORGANIC.test(name) ? 62 : 0;

  let scratch = null;
  // Does the texture have transparent texels? (Read once per material, at reduced size.)
  function hasAlpha(src) {
    if (!src) return false;
    const w = src.naturalWidth || src.width, h = src.naturalHeight || src.height;
    if (!w || !h) return false;
    if (!scratch) { const c = document.createElement('canvas'); c.width = c.height = 256; scratch = c.getContext('2d', { willReadFrequently: true }); }
    const sw = Math.min(256, w), sh = Math.min(256, h);
    scratch.clearRect(0, 0, 256, 256); scratch.drawImage(src, 0, 0, sw, sh);
    const d = scratch.getImageData(0, 0, sw, sh).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] < 250) n++;
    return n > sw * sh * 0.0015;
  }
  const infoCache = new Map();
  function classify(name) {
    let info = infoCache.get(name);
    if (!info) {
      const emissive = EMISSIVE.test(name), land = name === 'terrain';
      info = { emissive, land, rock: N.world.ROCK.test(name), cutout: !land && hasAlpha(worldTexture[name]),
        cut: name.startsWith('gardenCanopy') ? 0.025 : 0.08,              // M015's two alpha thresholds
        casts: !emissive && !land && !NO_CAST.test(name), window: !emissive && WINDOW.test(name) };
      infoCache.set(name, info);
    }
    return info;
  }

  // --- textures ---------------------------------------------------------------------------
  const texCache = new Map();
  let white = null;
  function plain(src, repeat) {
    const T = N.THREE, t = new T.Texture(src);
    t.flipY = false; t.premultiplyAlpha = false; t.colorSpace = T.NoColorSpace;
    t.wrapS = t.wrapT = repeat ? T.RepeatWrapping : T.ClampToEdgeWrapping;
    t.magFilter = T.LinearFilter; t.minFilter = repeat ? T.LinearMipmapLinearFilter : T.LinearFilter; t.generateMipmaps = !!repeat;
    if (repeat) t.anisotropy = N.quality.aniso;
    t.needsUpdate = true; return t;
  }
  function worldTex(name) {
    let t = texCache.get(name);
    if (!t) {
      let src = worldTexture[name];
      if (!src) {
        console.warn('Next renderer: no texture for material ' + name);
        if (!white) { white = document.createElement('canvas'); white.width = white.height = 2; const g = white.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 2, 2); }
        src = white;
      }
      t = plain(src, true); texCache.set(name, t);
    }
    return t;
  }

  // Smooth tiling noise for cloud shadow: a sum of whole-number waves, so it repeats without a seam.
  function noiseTexture() {
    const T = N.THREE, size = 128, data = new Uint8Array(size * size * 4);
    let s = 9973; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
    const waves = [];
    for (let i = 0; i < 14; i++) { const f = 1 + Math.floor(rnd() * 5); const a = rnd() * 6.2832; waves.push([Math.round(Math.cos(a) * f), Math.round(Math.sin(a) * f), rnd() * 6.2832, 1 / (0.6 + f * 0.5)]); }
    const v = new Float32Array(size * size); let lo = 1e9, hi = -1e9;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let n = 0; for (const [fx, fy, ph, amp] of waves) n += amp * Math.cos(6.2832 * (fx * x + fy * y) / size + ph);
      v[y * size + x] = n; lo = Math.min(lo, n); hi = Math.max(hi, n);
    }
    for (let i = 0; i < size * size; i++) { const b = Math.round(255 * (v[i] - lo) / (hi - lo)); data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = b; data[i * 4 + 3] = 255; }
    const t = new T.DataTexture(data, size, size, T.RGBAFormat);
    t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
    return t;
  }

  // --- uniforms shared by every world material (set once per frame in 90-renderer.js) ------
  let U = null, landU = null;
  function uniforms() {
    if (U) return U;
    const T = N.THREE, v3 = () => ({ value: new T.Vector3() }), v4 = () => ({ value: new T.Vector4() });
    U = {
      dfSunDir: v3(), dfKey: v3(), dfMid: v3(), dfShade: v3(), dfRamp: v4(),
      dfShadowMatrix: { value: new T.Matrix4() }, dfShadowBias: v3(), dfShadowInfo: v4(), dfShadowMap: { value: null },
      dfCloud: v4(), dfNoise: { value: noiseTexture() }, dfLeaf: v4(),
      dfFogColor: v4(), dfFogRange: v4(), dfViewOrigin: v3(), dfViewBack: v3(),
      dfGradeA: v4(), dfGradeLow: v3(), dfGradeHigh: v3(), dfFloor: v3(),
      dfWet: v4(),                                  // x: wetness 0..1 (0 = dry), y: darkening when soaked, z: sky sheen on flat ground
      dfBounce: v3(),                               // M025: warm light thrown back from sunlit ground onto faces in shade (0 = none)
      dfWindA: v4(), dfMossDir: v3(),               // wind: direction x, z; strength (m); time (s). Moss side: up and away from the sun
      dfHero0: v4(), dfHero1: v4(), dfHero2: v4(),  // party members a crown or roof may not hide: chest position, w = 1 when it counts
      dfOpen: v4(),                                 // x = 1: every cover part is open (plan view)
      // M038 (the low camera, src/engine/03-camera-view.js): all zero at 44°, where the picture is M037's exactly
      dfEye: v4(),                                  // the eye (perspective camera), w = 1; w = 0: orthographic, the view direction is dfViewBack
      dfFar: { value: new T.Vector4(1, 2, 0, 0) }, dfFarColor: v3(),                // far haze into the sky: start, end (m from the eye), amount; its colour (the sky at the horizon)
      dfShadowFar: { value: new T.Vector4(0, 0, 1, 0) },                            // sun shadows fade out far away: centre x, z, start, end (m); end 0 = no fade
      dfNight: v4(),                                // M041: x = night 0..1 (0 by day: the picture is the day one exactly)
    };
    for (let i = 0; i < MAX_LAMPS; i++) { U['dfLampP' + i] = v4(); U['dfLampC' + i] = v3(); }
    return U;
  }
  function landUniforms() {
    if (landU) return landU;
    landU = {
      landMask: { value: plain(LAND.mask, false) },
      landGrass: { value: worldTex('grass') }, landEarth: { value: worldTex('earth') },
      landCobble: { value: worldTex('cobble') }, landPaver: { value: worldTex('paver') },
      northAtlas: { value: plain(NORTH_LIGHT.atlas, false) }, northLight: { value: plain(NORTH_LIGHT.map, false) },
    };
    return landU;
  }

  // --- GLSL -------------------------------------------------------------------------------
  // M033 — one tree, many shapes. Copies of a tree already differ in scale, turn, lean and tint; a stand of them still
  // showed the same crown several times. dfPose() changes the SHAPE of every copy from its own seed, in the tree's own
  // space, the same for wood and leaves (so they stay together) and for the shadow map: the crown is wider to one or
  // two sides and narrower between (two and three lobes round the trunk), a little taller or flatter, and its top is
  // carried off-centre. Nothing moves below about 0.8 m: trunk foot, roots and collision stay where they are.
  // dfCrownA: x how far a copy's shape differs (0 = every copy alike), y share of the outer bosses a copy leaves out,
  //           z lean downwind at the top of the tree (m; wind-bent species, see dfLean), w height of the tree (m).
  const POSE = `
uniform vec4 dfCrownA;
vec3 dfPose(vec3 p, float seed) {
  float k = smoothstep(0.8, 0.45 * dfCrownA.w, p.y) * dfCrownA.x, s1 = seed * 6.2832;
  vec2 u = p.xz / max(length(p.xz), 0.05);
  float c2 = u.x * u.x - u.y * u.y, s2 = 2.0 * u.x * u.y, c3 = u.x * (4.0 * u.x * u.x - 3.0), s3 = u.y * (3.0 - 4.0 * u.y * u.y);
  p.xz *= 1.0 + k * (0.9 * (s2 * cos(s1 * 3.0) + c2 * sin(s1 * 3.0)) + 0.6 * (s3 * cos(s1 * 7.0 + 1.3) + c3 * sin(s1 * 7.0 + 1.3)));
  p.y += k * (p.y - 0.8) * 0.55 * sin(s1 * 5.0 + 0.7);
  p.xz += k * (p.y / dfCrownA.w) * 2.4 * vec2(cos(s1 * 11.0), sin(s1 * 11.0));
  return p;
}
// A wind-bent species (hawthorn; dfCrownA.z > 0): the tree leans downwind, more the higher; its crown is cut short on
// the windward side, drawn out to leeward, and its top slopes up from the wind. In the world's own wind direction, so
// every copy is bent the same way, whichever way it is turned. (wp = world position, base = the copy's foot, sc = its
// scale sideways and up, dir = the wind.) With dfCrownA.z = 0 nothing moves.
vec3 dfLean(vec3 wp, vec3 base, vec2 sc, vec2 dir) {
  float hh = clamp((wp.y - base.y) / (dfCrownA.w * sc.y), 0.0, 1.3), kf = min(1.0, dfCrownA.z) * clamp(hh * 1.6, 0.0, 1.0);
  float al = dot(wp.xz - base.xz, dir);
  wp.xz += dir * (dfCrownA.z * sc.x * hh * hh + al * (al < 0.0 ? -0.55 : 0.50) * kf);   // M035: windward pulled in, leeward drawn out (M033 -0.34 / 0.24 read too slight)
  wp.y -= max(0.0, -al) * 0.26 * kf;
  return wp;
}`;
  const VERT = `
attribute vec4 dfNormal;
#ifdef DF_ASSET
attribute vec4 dfTint;                       // per instance: tint r, g, b; wear 0..1
attribute vec4 dfVary;                       // per instance: wind phase 0..1, wind strength, fade 0..1 (1 = solid), seed
varying vec4 vInst; varying vec2 vVary;
#endif
#if defined(DF_COVER) && defined(DF_SPRITE) && !defined(DF_A2C)
#define DF_SPRITE_OPEN 1
uniform vec4 dfHero0, dfHero1, dfHero2, dfOpen, dfCover;
uniform vec3 dfViewBack;
uniform vec4 dfEye;
varying vec2 vOpen;                          // M032: x = how far this leaf sprite's centre lies in the opening, y = its own threshold
#endif
#ifdef DF_WIND
attribute vec4 dfWind;                       // per vertex (COLOR_0): x occlusion, y sway weight, z flutter weight, w phase
uniform vec4 dfWindA;
uniform vec4 dfWindK;                        // M032, per material: x = how it moves (0 cloth / flame: as before M032, 1 tree, 2 grass and low plants)
float dfHash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float dfVNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(dfHash2(i), dfHash2(i + vec2(1.0, 0.0)), f.x), mix(dfHash2(i + vec2(0.0, 1.0)), dfHash2(i + vec2(1.0, 1.0)), f.x), f.y); }
#endif
#ifdef DF_SPRITE
attribute vec2 dfCorner;                     // this corner's offset from the sprite centre, metres
#endif
#ifdef DF_CROWN
${POSE}
uniform vec4 dfCrownB;                       // x: how far toward the sun a leaf card looks its shadow up (m), y: warm..cool range of the cards,
                                             // z: (M035) the stem shows up to this height (m, 0 = off), w: half-width of that window (m)
  #ifndef DF_WIND
uniform vec4 dfWindA;
  #endif
  #ifdef DF_SPRITE
    #ifndef DF_SPRITE_OPEN
uniform vec3 dfViewBack;
uniform vec4 dfEye;
    #endif
attribute vec4 dfCrown;                      // per card: x boss number, y 1 = an outer boss (a copy may leave it out), z warm..cool, w shadow look-up distance / 2 m
  #endif
#endif
#ifdef DF_DECAL
attribute vec4 dfDecal;                      // x: opacity, y: 1 = a hollow that holds water first when it rains, z: how much rain wets it away (foam); z < 0: appears with rain (M032)
varying vec4 vDecal;
#endif
uniform mat4 dfShadowMatrix;
uniform vec3 dfSunDir, dfShadowBias;
varying vec2 vUv; varying vec3 vPos, vNormal, vShadowPos; varying float vTint, vUnlit;
void main() {
  #ifdef USE_INSTANCING
  mat4 m = modelMatrix * instanceMatrix;
  #else
  mat4 m = modelMatrix;
  #endif
#ifdef DF_CROWN
  vec4 wp = m * vec4(dfPose(position, dfVary.w), 1.0);
  wp.xyz = dfLean(wp.xyz, m[3].xyz, vec2(length(m[0].xyz), length(m[1].xyz)), dfWindA.xy);
#else
  vec4 wp = m * vec4(position, 1.0);
#endif
  vec3 n = normalize(mat3(m) * dfNormal.xyz);
#ifdef DF_ASSET
  vInst = dfTint; vVary = dfVary.zw;
#endif
#ifdef DF_SPRITE
  vec2 corner = dfCorner * length(m[0].xyz);
#endif
#if defined(DF_CROWN) && defined(DF_SPRITE)
  vInst.rgb *= 1.0 + (dfCrown.z - 0.5) * dfCrownB.y * vec3(2.0, 0.3, -2.6);      // sprays differ a little, warm to cool
  if (dfCrown.y > 0.5 && fract(dfCrown.x * 61.7 + dfVary.w * 37.3) < dfCrownA.y) corner = vec2(0.0);   // this copy leaves this outer boss out
  if (dfCrownB.z > 0.0) {                    // M035: the stem shows. A leaf card between the camera and the lower stem shrinks away,
    if (dfEye.w > 0.5) {                     // M038: the perspective camera of the low tilt: the line of sight runs to the eye
      vec3 vb = normalize(dfEye.xyz - m[3].xyz); vec2 bh = vb.xz; float hb = length(bh);
      if (hb > 0.05) {
        bh /= hb; vec2 d = wp.xz - m[3].xz;
        float t = dot(d, bh), lat = abs(d.x * bh.y - d.y * bh.x), r = 0.6 * length(corner);
        float yp = wp.y - m[3].y - t * vb.y / hb;
        float k = smoothstep(-0.2, 0.6, t) * (1.0 - smoothstep(dfCrownB.w, dfCrownB.w + 1.2, lat - r))
                * (1.0 - smoothstep(dfCrownB.z * length(m[1].xyz), dfCrownB.z * length(m[1].xyz) + 1.4, yp - r));
        corner *= 1.0 - k;
      }
    } else {                                 // (M037's code, unchanged: the orthographic camera)
    vec2 bh = dfViewBack.xz; float hb = length(bh);                              // whichever way the camera is turned
    if (hb > 0.05) {
      bh /= hb; vec2 d = wp.xz - m[3].xz;
      float t = dot(d, bh), lat = abs(d.x * bh.y - d.y * bh.x), r = 0.6 * length(corner);
      float yp = wp.y - m[3].y - t * dfViewBack.y / hb;                          // where its line of sight crosses the stem
      float k = smoothstep(-0.2, 0.6, t) * (1.0 - smoothstep(dfCrownB.w, dfCrownB.w + 1.2, lat - r))
              * (1.0 - smoothstep(dfCrownB.z * length(m[1].xyz), dfCrownB.z * length(m[1].xyz) + 1.4, yp - r));
      corner *= 1.0 - k;
    }
    }
  }
#endif
#ifdef DF_WIND
  if (dfWindK.x > 0.5) { // M032: ONE wind over the land. Gusts are patches of moving air (~16 m) that drift downwind;
    // everything reads the gust where it stands, so neighbours move together and a gust is seen crossing the meadow
    // and passing through a tree. Between gusts it is nearly still (a slow swell sets how gusty a minute is).
    // Grass bends with the gust and springs back; trees sway slowly and little; leaves flutter only in a gust.
    // (Before M032 every copy had its own random phase and the wind never dropped: the whole picture shimmered.)
    vec3 base = m[3].xyz; vec2 dir = dfWindA.xy, side = vec2(-dir.y, dir.x);
    float tw = dfWindA.w, ph = dfVary.x * 6.2832, along = dot(base.xz, dir), across = dot(base.xz, side);
    float g = 0.6 * dfVNoise(vec2((along - tw * 3.2) / 16.0, across / 22.0)) + 0.4 * dfVNoise(vec2((along - tw * 4.1) / 7.0 + 17.3, across / 9.0 + 17.3));
    float swell = 0.5 + 0.5 * sin(tw * 0.23) * sin(tw * 0.087 + 1.3);
    float gust = smoothstep(0.55 - 0.12 * swell, 0.86, g) * (0.6 + 0.4 * swell);
    float breeze = 0.08 + 0.06 * swell, sw = breeze + (1.0 - breeze) * gust;
    float amp = dfWindA.z * dfVary.y;
    float grass = step(1.5, dfWindK.x);
    // sway: a lean downwind as strong as the gust here, a small spring that runs downwind with it (shared by
    // neighbours; each copy only a little off), a little sideways
    float spring = sin(tw * mix(0.8, 1.9, grass) - along * mix(0.20, 0.45, grass) + ph * 0.35);
    vec2 lean = dir * sw * (mix(0.62, 0.92, grass) + mix(0.10, 0.16, grass) * spring) + side * (0.08 * sw * sin(tw * 0.7 - along * 0.3 + ph * 0.5));
    wp.xz += lean * (dfWind.y * amp);
    float fl = dfWind.z * amp * (0.12 + 0.88 * gust) * mix(0.55, 0.60, grass);
    float f1 = sin(tw * mix(3.6, 3.1, grass) + dfWind.w * 6.2832 + ph * 0.6 + wp.x * 0.7), f2 = sin(tw * mix(5.2, 4.4, grass) + dfWind.w * 17.0 + ph * 0.3 + wp.z * 1.1);
    wp.xyz += vec3(f1 * 0.30, f2 * 0.18, f1 * f2 * 0.30) * fl;
  #ifdef DF_SPRITE
    float rock = fl * f2 * 0.30; corner = mat2(cos(rock), sin(rock), -sin(rock), cos(rock)) * corner;
  #endif
  } else { // Cloth and flames (and everything before M032): a slow gust front crosses the land; every instance has
    // its own phase. Sway bends the whole plant by height, flutter moves leaves.
    vec3 base = m[3].xyz; float ph = dfVary.x * 6.2832, tw = dfWindA.w;
    float gust = 0.58 + 0.42 * sin(dot(base.xz, dfWindA.xy) * 0.13 - tw * 0.80 + ph * 0.30);
    float amp = dfWindA.z * dfVary.y * gust;
    vec2 lean = dfWindA.xy * (0.62 + 0.38 * sin(tw * 1.15 + ph)) + vec2(-dfWindA.y, dfWindA.x) * (0.34 * sin(tw * 0.73 + ph * 1.7));
    wp.xz += lean * (dfWind.y * amp);
    float fl = dfWind.z * amp;
    float f1 = sin(tw * 4.3 + dfWind.w * 6.2832 + ph * 2.3 + wp.x * 0.9), f2 = sin(tw * 6.1 + dfWind.w * 17.0 + ph + wp.z * 1.3);
    wp.xyz += vec3(f1 * 0.30, f2 * 0.18, f1 * f2 * 0.30) * fl;
  #ifdef DF_SPRITE
    float rock = fl * f2 * 0.55; corner = mat2(cos(rock), sin(rock), -sin(rock), cos(rock)) * corner;
  #endif
  }
#endif
#ifdef DF_SPRITE_OPEN
  { // M032: the opening round a hidden hero is decided per leaf sprite, at its centre, against a threshold of its own:
    // on Auto (no anti-aliasing) whole leaf sprays drop out at the opening's rim — a ragged, leafy edge — instead of
    // a per-pixel dither, which read as a dotted halo round the party.
    float open = dfOpen.x;
    float reach = 0.45 * length(corner);       // M033: a large card reaches further than its centre says (fill cards are up to 2.6 m)
    #define DF_OPENING_V(H) if (H.w > 0.5) { vec3 d = wp.xyz - H.xyz; float al = dot(d, dfViewBack); if (al > -0.35) open = max(open, 1.0 - smoothstep(dfCover.x - dfCover.y, dfCover.x, length(d - dfViewBack * al) - reach)); }
    #define DF_OPENING_P(H) if (H.w > 0.5) { vec3 vb = normalize(dfEye.xyz - H.xyz), d = wp.xyz - H.xyz; float al = dot(d, vb); if (al > -0.35) open = max(open, 1.0 - smoothstep(dfCover.x - dfCover.y, dfCover.x, length(d - vb * al) - reach)); }
    if (dfEye.w > 0.5) { DF_OPENING_P(dfHero0) DF_OPENING_P(dfHero1) DF_OPENING_P(dfHero2) }     // M038: toward the eye of the perspective camera
    else { DF_OPENING_V(dfHero0) DF_OPENING_V(dfHero1) DF_OPENING_V(dfHero2) }
    vOpen = vec2(open, fract(sin(dot(position.xyz, vec3(12.9898, 78.233, 37.719))) * 43758.5453) * 0.96 + 0.02);
  }
#endif
#if defined(DF_CROWN) && defined(DF_SPRITE)
  vec3 wc = wp.xyz;                          // the card's centre
#endif
#ifdef DF_SPRITE
  // Leaf sprites face whoever is looking: the game camera in the view, the sun in the shadow map.
  wp.xyz += vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]) * corner.x + vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]) * corner.y;
#endif
  vUv = uv; vPos = wp.xyz; vNormal = n;
#ifdef DF_DECAL
  vDecal = dfDecal;
#endif
  vTint = abs(dfNormal.w) * 2.0;
  vUnlit = step(dfNormal.w, -0.004);
  // Normal-offset bias: look the shadow up a little off the surface, more at glancing angles.
  float facing = clamp(dot(n, dfSunDir), 0.0, 1.0);
  vec3 sp = wp.xyz + n * (dfShadowBias.x * (1.0 - 0.75 * facing)) + dfSunDir * dfShadowBias.y;
#ifdef DF_SPRITE
  #ifdef DF_CROWN
  // M033: ONE look-up per card, at its centre, out along its normal by the card's own distance (a cap card from just
  // outside its boss, a fill card from its cap, a belly from where it hangs). Every pixel of the card gets the same
  // answer, so whole sprays are lit or shaded — one mass shades the next — instead of leaf-sized shadow noise on every card.
  sp = wc + n * (dfShadowBias.x + dfCrown.w * 2.0 * length(m[0].xyz)) + dfSunDir * (dfShadowBias.y + dfCrownB.x);
  #else
  sp += n * 0.32 + dfSunDir * 0.10;          // a crown is lit from outside in: look the shadow up beyond its own leaves
  #endif
#endif
  vShadowPos = (dfShadowMatrix * vec4(sp, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

  // The terrain branch of the M015 shader, moved across unchanged (plan: "move it as-is, replace it
  // in input 4"). It returns the ground colour M015 showed before sky tint and fog.
  // M049: the Wildwood runs on south (src/world/16b-eastern-plains-layout.js): its woodland floor fades out 22 m inside
  // the new south edge (a piecewise-linear copy of epSouth() along the forest, every 32 m) instead of at z 220-242, and
  // the new land is woodland too (from z 172 between the Wildwood gate and x 1375, where the old band had open ground; from
  // z 228 east of it). Without the layout: M015's.
  const woodEdge = () => {
    if (typeof EP_LAYOUT === 'undefined' || !EP_LAYOUT.on) return null;
    const x0 = EASTERN_LAYOUT.forestGate.x, x1 = EP_LAYOUT.x1, pts = [];
    for (let x = x0; x < x1; x += 32) pts.push([x, epSouth(x) - 5]); pts.push([x1, epSouth(x1) - 5]);
    let e = pts[pts.length - 1][1].toFixed(1);
    for (let i = pts.length - 2; i >= 0; i--) { const [a, za] = pts[i], [b, zb] = pts[i + 1]; e = `p.x<${b.toFixed(1)}?mix(${za.toFixed(1)},${zb.toFixed(1)},(p.x-${a.toFixed(1)})/${(b - a).toFixed(1)}):(${e})` }
    return e;
  };
  // M049: south of the land mask (the Eastern Plains and the Wildwood run on past it) the ground is grass: the mask's last
  // row, stretched south by the texture's edge clamp, drew long straight streaks wherever it had a road or earth.
  const woodSouth = () => { const e = woodEdge(); return e ? `(${e})-22.0,${e}` : '220.0,242.0'; };
  const woodNew = () => { const e = woodEdge(); return e ? `float zs=mix(172.0,228.0,smoothstep(1375.0,1395.0,p.x));woods=max(woods,.92*smoothstep(${EASTERN_LAYOUT.forestGate.x.toFixed(1)},${(EASTERN_LAYOUT.forestGate.x + 22).toFixed(1)},p.x)*(1.0-smoothstep(2171.0,2195.0,p.x))*smoothstep(zs,zs+22.0,p.y)*(1.0-smoothstep((${e})-22.0,${e},p.y)));` : ''; };
  const landGLSL = () => `
uniform sampler2D landMask, landGrass, landEarth, landCobble, landPaver, northAtlas, northLight;
vec3 northTile(vec2 p,vec2 cell){vec2 f=fract(p);return texture2D(northAtlas,(cell*512.0+vec2(1.0)+f*510.0)/1024.0).rgb;}
vec3 landColor(vec2 p){
 vec3 m=texture2D(landMask,(p-vec2(${LAND.minX.toFixed(1)},${LAND.minZ.toFixed(1)}))/vec2(${(LAND.maxX - LAND.minX).toFixed(1)},${(LAND.maxZ - LAND.minZ).toFixed(1)})).rgb;m*=1.0-smoothstep(${(LAND.maxZ - 6).toFixed(1)},${LAND.maxZ.toFixed(1)},p.y);float a=max(0.0,1.0-m.r-m.g-m.b);vec3 turfColor=texture2D(landGrass,p/6.4).rgb,earthColor=texture2D(landEarth,p/4.6).rgb;vec3 c=turfColor*a+earthColor*m.r+texture2D(landCobble,p/4.0).rgb*m.g+texture2D(landPaver,p/5.1).rgb*m.b;float shade=.95+.051*sin(p.x*.071+sin(p.y*.061)*1.9)+.036*sin(p.y*.14+p.x*.091)+.025*sin(p.x*.193+sin(p.y*.157)*2.1)+.012*sin(p.x*1.02-p.y*.89);float wx=p.x>=2403.0?p.x-1708.0:p.x>=2191.0?695.0:p.x>=1375.0?695.0:p.x>=1142.0?p.x-680.0:p.x>=462.0?462.0:p.x;float widen=smoothstep(122.0,147.0,p.x)*mix(80.52135,65.61384375,smoothstep(1118.0,1150.0,p.x));float wz=p.y<=174.0?p.y:p.y<=181.5+widen?174.0+(p.y-174.0)*7.5/(7.5+widen):p.y-widen;float ex=wx<=${EAST_REACH.west.toFixed(1)}?wx:wx<${(EAST_REACH.east + EAST_REACH.extra).toFixed(1)}?${EAST_REACH.west.toFixed(1)}+(wx-${EAST_REACH.west.toFixed(1)})*${(EAST_REACH.east - EAST_REACH.west).toFixed(1)}/${(EAST_REACH.east - EAST_REACH.west + EAST_REACH.extra).toFixed(1)}:wx-${EAST_REACH.extra.toFixed(1)};
 float ox=ex<=124.0?ex:ex<212.0?124.0+(ex-124.0)/11.0:ex<=358.0?ex-80.0:ex<462.0?278.0+(ex-358.0)/13.0:ex-176.0;float localX=ox-64.0,edge=222.0+4.0*sin(wz*.085)+2.1*sin(wz*.19+1.0),fn=72.0+8.0*sin(localX*.052)+3.5*sin(localX*.17),fs=183.0+4.0*cos(localX*.069);float woods=smoothstep(edge,edge+17.0,ox)*(1.0-smoothstep(335.0,352.0,ox))*smoothstep(fn,fn+18.0,wz)*(1.0-smoothstep(fs-14.0,fs,wz));float verge=.24*smoothstep(0.0,26.0,p.x-313.0-${MARCH_EXTRA.toFixed(1)}-3.0*sin(p.y*.16))*(1.0-smoothstep(343.0+${MARCH_EXTRA.toFixed(1)},355.0+${MARCH_EXTRA.toFixed(1)},p.x))*smoothstep(94.0,108.0,p.y)*(1.0-smoothstep(161.0,173.0,p.y));
 woods=max(woods,verge);float extendedWood=smoothstep(1373.0,1395.0,p.x)*(1.0-smoothstep(2171.0,2195.0,p.x))*smoothstep(86.0,101.0,p.y)*(1.0-smoothstep(${woodSouth()},p.y));woods=max(woods,extendedWood*.92);${woodNew()}float dap=smoothstep(0.0,1.0,.5+.35*sin(p.x*.23+sin(p.y*.19)*2.0)+.15*sin(p.x*.69-p.y*.41));
 c+=(earthColor-turfColor)*a*woods*(.25+.22*dap);shade*=1.0-.27*woods-.085*woods*dap;float nMix=smoothstep(128.0,144.0,-p.y);if(nMix>0.0){vec3 field=texture2D(northLight,clamp((p-vec2(-144.0,-384.0))/vec2(288.0,256.0),0.0,1.0)).rgb;
 vec3 ng=northTile(p/6.4,vec2(0.0,0.0)),ne=northTile(p/4.6,vec2(1.0,0.0)),nk=northTile(p/4.0,vec2(0.0,1.0)),np=northTile(p/5.1,vec2(1.0,1.0));
 float bare=clamp((1.0-field.g)*.68+field.b*.115,0.0,.49);
 vec3 turf=mix(ng,ne,bare)*(.93+.095*field.g);
 vec3 earth=mix(ne,nk,field.b*.085)*(.94+.18*field.b);
 vec3 nc=turf*a+earth*m.r+nk*m.g+np*m.b;float sh=field.r;
 return mix(c*shade,nc*sh,nMix);}
 return c*shade;
}`;

  // M019 — the painted terrain. One fragment: the page's maps say how much of each layer lies here
  // (weights), the layers bring their painted colour and HEIGHT, and where two meet the higher one
  // wins: cobbles stand out of the earth, blades overlap the road, no join is a straight line.
  //   dfPageA   weights: dry grass, earth, cobble, paver        dfPageB   litter / moss, scree, mud, coverage
  //   dfPageT   rgb = large-scale tint (0.5 = as painted), a = hollow (holds water first)
  // Layer 0 (grass) takes what the seven weights leave. Layers with (almost) no weight cost nothing.
  const terrainGLSL = `
uniform highp sampler2DArray dfLayers;
uniform sampler2D dfPageA, dfPageB, dfPageT;
uniform vec4 dfPage;                         // world x, z of the page maps' first texel edge; 1 / their size in metres
uniform vec4 dfLayerA[8];                    // 1 / tile size (m), 1 / size of the second look, built (1) or grown (0), mean brightness
uniform vec4 dfLayerB[8];                    // tint r, g, b; how much wet darkens this layer
uniform vec4 dfTerrain;                      // x: blend depth (how much height decides a join), y: softness of the join
vec3 terrainColor(vec2 p, out float alpha) {
  vec2 pu = (p - dfPage.xy) * dfPage.z;
  vec4 A = texture2D(dfPageA, pu), B = texture2D(dfPageB, pu), M = texture2D(dfPageT, pu);
  alpha = B.a;
  float w[8];
  w[1] = A.r; w[2] = A.g; w[3] = A.b; w[4] = A.a; w[5] = B.r; w[6] = B.g; w[7] = B.b;
  w[0] = max(0.0, 1.0 - (A.r + A.g + A.b + A.a + B.r + B.g + B.b));
  vec2 dx = dFdx(p), dy = dFdy(p);
  const mat2 TURN = mat2(0.788, 0.616, -0.616, 0.788);                      // the second look is turned 38 degrees
  vec2 q = TURN * p, qx = TURN * dx, qy = TURN * dy;
  float slow = texture2D(dfNoise, p * 0.0137 + 0.21).r - 0.5;              // where a layer shows its second look
  vec3 col[8]; float sc[8]; float best = -1.0;
  for (int i = 0; i < 8; i++) {
    sc[i] = -1.0; col[i] = vec3(0.0);
    if (w[i] > 0.012) {
      vec4 s = dfLayerA[i]; float fi = float(i);
      vec4 a = textureGrad(dfLayers, vec3(p * s.x, fi), dx * s.x, dy * s.x);
      vec4 b = textureGrad(dfLayers, vec3(q * s.y + vec2(0.37, 0.61), fi), qx * s.y, qy * s.y);
      // built layers (cobbles, flags): the second look is the same stones laid somewhere else, and takes
      // over in patches, stone by stone. Grown layers: it is larger and only lends its light and dark.
      float pick = smoothstep(-0.07, 0.07, slow * 1.6 + (b.a - a.a) * 0.45) * s.z;
      vec4 c = mix(a, b, pick);
      c.rgb *= mix(1.0, dot(b.rgb, vec3(0.299, 0.587, 0.114)) / s.w, 0.62 * (1.0 - s.z));
      col[i] = c.rgb * dfLayerB[i].rgb;
      sc[i] = w[i] + dfTerrain.x * c.a;
      best = max(best, sc[i]);
    }
  }
  vec3 sum = vec3(0.0); float total = 0.0, wk = 0.0;
  for (int i = 0; i < 8; i++) {
    float k = max(sc[i] - best + dfTerrain.y, 0.0);
    sum += col[i] * k; total += k; wk += dfLayerB[i].a * k;
  }
  total = max(total, 0.0001);
  dfPool = M.a; dfWetK = wk / total;
  return sum / total * (M.rgb * 2.0);
}`;

  const lampUniforms = () => { let s = ''; for (let i = 0; i < MAX_LAMPS; i++) s += `uniform vec4 dfLampP${i}; uniform vec3 dfLampC${i};\n`; return s; };
  const lampCalls = () => { let s = ''; for (let i = 0; i < MAX_LAMPS; i++) s += `#if DF_LAMPS > ${i}\n  DF_LAMP(dfLampP${i}, dfLampC${i})\n#endif\n`; return s; };

  const frag = () => `
uniform sampler2D map;
uniform float dfCut;
uniform vec4 dfKind;                         // x: 1 = light source / baked light overlay, shown as painted
uniform vec3 dfSunDir, dfKey, dfMid, dfShade, dfBounce;
uniform vec4 dfRamp;                         // N.L where mid starts, where key starts, softness, key share of facing-less faces
uniform vec4 dfShadowInfo;                   // shadow texel (u, v), strength, on/off
uniform highp sampler2DShadow dfShadowMap;
uniform vec4 dfCloud;                        // strength, 1/size, drift x, drift z
uniform sampler2D dfNoise;
uniform vec4 dfLeaf;                         // x: share of the sun shadow that leaf cards take, y: how much sunlight hides a lamp pool
uniform vec4 dfFogColor, dfFogRange;         // rgb + amount ; depth start/end, radius start/end
uniform vec3 dfViewOrigin, dfViewBack;
uniform vec4 dfEye, dfFar, dfShadowFar;      // M038: the low camera (see uniforms())
uniform vec3 dfFarColor;
uniform vec4 dfNight;                        // M041: x = night (window glass glows); 0 by day
uniform vec4 dfGradeA;                       // exposure, contrast, pivot, saturation
uniform vec3 dfGradeLow, dfGradeHigh, dfFloor;
uniform vec4 dfWet;                          // weather hook: x wetness 0..1, y darkening, z sheen
${lampUniforms()}
varying vec2 vUv; varying vec3 vPos, vNormal, vShadowPos; varying float vTint, vUnlit;
#ifdef DF_ASSET
varying vec4 vInst; varying vec2 vVary;
uniform vec4 dfWear;                         // growth colour (moss, lichen, dirt) and its strength
uniform vec3 dfMossDir;
uniform vec4 dfFoliage;                      // x: share of the sun shadow leaves take, y: light wrap, z: alpha gain per mip level, w: texture size
#endif
#if defined(DF_COVER) && defined(DF_SPRITE) && !defined(DF_A2C)
#define DF_SPRITE_OPEN 1
varying vec2 vOpen;
#endif
#ifdef DF_COVER
uniform vec4 dfHero0, dfHero1, dfHero2, dfOpen;
uniform vec4 dfCover;                        // x: radius of the opening round a hero (m), y: width of its soft rim (m)
// 1 inside the opening: this fragment lies between the camera and a party member.
float coverOpening() {
  float open = dfOpen.x;
  #define DF_OPENING(H) if (H.w > 0.5) { vec3 d = vPos - H.xyz; float along = dot(d, dfViewBack); if (along > -0.35) open = max(open, 1.0 - smoothstep(dfCover.x - dfCover.y, dfCover.x, length(d - dfViewBack * along))); }
  #define DF_OPENING_P(H) if (H.w > 0.5) { vec3 vb = normalize(dfEye.xyz - H.xyz), d = vPos - H.xyz; float along = dot(d, vb); if (along > -0.35) open = max(open, 1.0 - smoothstep(dfCover.x - dfCover.y, dfCover.x, length(d - vb * along))); }
  if (dfEye.w > 0.5) { DF_OPENING_P(dfHero0) DF_OPENING_P(dfHero1) DF_OPENING_P(dfHero2) }       // M038: toward the eye of the perspective camera
  else { DF_OPENING(dfHero0) DF_OPENING(dfHero1) DF_OPENING(dfHero2) }
  return open;
}
#endif
#ifdef DF_LAND
${landGLSL()}
#endif
float dfPool = 0.0, dfWetK = 1.0;            // ground only: puddle amount of this fragment (from painted hollows), how much wet darkens it
#ifdef DF_DECAL
varying vec4 vDecal;
#endif
#ifdef DF_TERRAIN
${terrainGLSL}
#endif

float sunShadow() {
  vec3 p = vShadowPos;
  vec2 edge = min(p.xy, 1.0 - p.xy);
  float inside = clamp(min(edge.x, edge.y) * 48.0, 0.0, 1.0) * step(p.z, 1.0);
  if (dfShadowFar.w > 0.0) inside *= 1.0 - smoothstep(dfShadowFar.z, dfShadowFar.w, length(vPos.xz - dfShadowFar.xy));   // M038: far away (low camera) the sun shadow fades out
  if (inside <= 0.0) return 1.0;
  vec2 t = dfShadowInfo.xy;
#if DF_PCF >= 9
  float s = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) s += texture(dfShadowMap, vec3(p.xy + vec2(float(x), float(y)) * t * 1.15, p.z));
  s /= 9.0;
#elif DF_PCF >= 4
  float s = 0.25 * (texture(dfShadowMap, vec3(p.xy + vec2(-0.65, -0.65) * t, p.z)) + texture(dfShadowMap, vec3(p.xy + vec2(0.65, -0.65) * t, p.z))
                  + texture(dfShadowMap, vec3(p.xy + vec2(-0.65, 0.65) * t, p.z)) + texture(dfShadowMap, vec3(p.xy + vec2(0.65, 0.65) * t, p.z)));
#else
  float s = texture(dfShadowMap, p);
#endif
  return mix(1.0, s, inside);
}

vec3 pools(vec3 N) {
  vec3 sum = vec3(0.0);
  #define DF_LAMP(P, C) { vec3 dl = P.xyz - vPos; float q = dot(dl, dl); float a = 1.0 - q * P.w; if (a > 0.0) { float f = mix(clamp(dot(N, dl) * inversesqrt(q + 0.02) * 0.62 + 0.46, 0.0, 1.0), 0.8, vUnlit); sum += C * (a * a * f); } }
${lampCalls()}
  return sum;
}

vec3 grade(vec3 c) {
  c *= dfGradeA.x;
  c = max((c - dfGradeA.z) * dfGradeA.y + dfGradeA.z, 0.0);                // contrast about the pivot
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(l), c, dfGradeA.w);                                         // environment keeps less colour than the heroes
  c *= mix(dfGradeLow, dfGradeHigh, smoothstep(0.06, 0.55, l));            // cool darks, warm lights
  vec3 over = max(c - 0.78, 0.0); c = c - over + over / (1.0 + 2.2 * over); // soft shoulder, no clipped paint
  return dfFloor + (1.0 - dfFloor) * c;                                    // shade is never pure black
}

void main() {
  vec3 N = normalize(vNormal);
#ifdef DF_LAND
  vec3 albedo = landColor(vPos.xz); float alpha = 1.0; vec3 painted = albedo;
#elif defined(DF_TERRAIN)
  float alpha = 1.0;
  vec3 albedo = terrainColor(vPos.xz, alpha);
  #ifdef DF_TERRAIN_BLEND
  if (alpha < 0.004) discard;                // outside the section, inside a house: the old ground shows
  #else
  alpha = 1.0;
  #endif
  vec3 painted = albedo;
#else
  vec4 c = texture2D(map, vUv);
  #ifdef DF_ROCK
  { vec3 w = pow(abs(N), vec3(4.0)); w /= max(0.001, w.x + w.y + w.z);
    c = texture2D(map, vPos.zy / 4.8) * w.x + texture2D(map, vPos.xz / 4.8) * w.y + texture2D(map, vPos.xy / 4.8) * w.z; }
  #endif
  #ifdef DF_CUTOUT
  float cover = c.a;
    #ifdef DF_ALPHA_MIP
  { // Minified leaves lose coverage level by level; give it back (keeps crowns full on Auto, no anti-aliasing there).
    vec2 tx = vUv * dfFoliage.w, ddx = dFdx(tx), ddy = dFdy(tx);
    cover *= 1.0 + max(0.0, 0.5 * log2(max(dot(ddx, ddx), dot(ddy, ddy)))) * dfFoliage.z; }
    #endif
    #ifdef DF_A2C
  cover = clamp((cover - dfCut) / max(fwidth(cover), 0.0001) + 0.5, 0.0, 1.0);   // one-pixel soft edge for alpha-to-coverage
  if (cover <= 0.004) discard;
    #else
  if (cover < dfCut) discard;
    #endif
  #endif
  vec3 painted = c.rgb * vTint; vec3 albedo = painted; float alpha = c.a;
  #ifdef DF_DECAL
  alpha = c.a * vDecal.x * (vDecal.z < 0.0 ? smoothstep(0.04, 0.55, dfWet.x) * -vDecal.z : 1.0 - dfWet.x * vDecal.z);   // M032: z < 0 = shows only as it gets wet (a dry road's puddle hollows)
  if (alpha < 0.012) discard;
  dfPool = vDecal.y; dfWetK = 1.2;
  #endif
  #ifdef DF_ASSET
  alpha = 1.0;
    #ifdef DF_A2C
  alpha = cover;
    #endif
  // A crown or roof that would hide a party member opens round them. vVary.x is this copy's own
  // amount (eased over a quarter second, so nothing pops); the opening itself has a dithered rim.
  float solid = vVary.x;
  #ifdef DF_SPRITE_OPEN
  if (solid > -0.5 && solid < 0.998) { if (mix(1.0, solid, vOpen.x) <= vOpen.y) discard; solid = 1.0; }   // M032: whole sprites (see the vertex stage)
  #endif
  #ifdef DF_COVER
  if (solid < -0.5) solid += 2.0;                // M025: a copy that follows the game's own cut-away (a new roof on an old house) fades whole
  else if (solid < 0.998) solid = mix(1.0, solid, coverOpening());
  #endif
  if (solid < 0.998) {
    #ifdef DF_A2C
    alpha *= solid;                            // with anti-aliasing the fade is coverage, not dither
    if (alpha <= 0.004) discard;
    #else
    if (solid <= fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 0.98 + 0.01) discard;
    #endif
  }
    #ifndef DF_CUTOUT
  { // Wear: this instance's own amount of moss / dirt, grown from the painted mask (texture alpha),
    // thicker on faces that look up and away from the sun — whichever way the copy was turned.
    float side = 0.55 + 0.45 * smoothstep(-0.15, 0.65, dot(N, dfMossDir));
    float t = 1.0 - vInst.a * 1.05;
    float grow = smoothstep(t - 0.10, t + 0.14, c.a * side) * dfWear.a;
    albedo = mix(albedo, dfWear.rgb * (0.55 + 0.9 * dot(c.rgb, vec3(0.299, 0.587, 0.114))) * vTint, grow);
  }
    #endif
  albedo *= vInst.rgb; painted = albedo;
  #endif
#endif
  // Weather hook (step 2.0 drives it; 0 = dry = no change at all): wet stone, wood and earth go darker.
  float wet = dfWet.x * (1.0 - dfKind.x);
  albedo *= 1.0 - min(0.85, wet * dfWet.y * dfWetK);
  // Ground: water stands in the painted hollows first (ruts, the low joints of the paving), then spreads.
  float pool = min(1.0, wet * 4.0) * smoothstep(1.02 - 0.72 * wet, 1.14 - 0.60 * wet, dfPool);
  // M037: flat ground with no painted hollows (the M015 paving, floors of courts) holds water in shallow patches of its own
  float flatUp = smoothstep(0.90, 0.98, N.y) * step(dfPool, 0.001);
#ifdef DF_SPRITE
  flatUp = 0.0;
#endif
  if (wet > 0.01 && flatUp > 0.0) {
    float pn = texture2D(dfNoise, vPos.xz * 0.11 + 0.13).r * 0.6 + texture2D(dfNoise, vPos.xz * 0.37 + 0.71).r * 0.4;
    pool = max(pool, flatUp * min(1.0, wet * 1.6) * smoothstep(0.70 - 0.03 * wet, 0.77 - 0.03 * wet, pn) * 0.8);
  }
  albedo *= 1.0 - 0.42 * pool;
  // three soft bands
  float s = dfRamp.z, ndl = dot(N, dfSunDir);
#ifdef DF_SPRITE
  ndl = mix(ndl, ndl * 0.5 + 0.5, dfFoliage.y);            // leaves pass some light: a wider, softer lit side
#endif
  float wMid = smoothstep(dfRamp.x - s, dfRamp.x + s, ndl), wKey = smoothstep(dfRamp.y - s, dfRamp.y + s, ndl);
  // Faces without a meaningful facing (leaf cards, blades): flat ones lie on the ground and take the
  // ground's light; the rest sit between mid and key.
  float lying = smoothstep(0.80, 0.95, abs(N.y));
  float groundKey = smoothstep(dfRamp.y - s, dfRamp.y + s, dfSunDir.y);
  wMid = mix(wMid, 1.0, vUnlit); wKey = mix(wKey, mix(dfRamp.w, groundKey, lying), vUnlit);
  float direct = 1.0;
  // Leaf cards shadow each other all over; they take only part of it, or every crown goes dark.
  float standing = vUnlit * (1.0 - lying);
  float shadowShare = dfShadowInfo.z * mix(1.0, dfLeaf.x, standing);
#ifdef DF_SPRITE
  shadowShare *= dfFoliage.x;
#endif
  if (dfShadowInfo.w > 0.5 && wMid > 0.004) direct = mix(1.0, sunShadow(), shadowShare);
  if (dfCloud.x > 0.001) {
    vec2 q = vPos.xz * dfCloud.y + dfCloud.zw;
    float n = texture2D(dfNoise, q).r * 0.62 + texture2D(dfNoise, q * 2.7 + 0.37).r * 0.38;
    direct *= 1.0 - dfCloud.x * smoothstep(0.44, 0.66, n);
  }
  vec3 light = dfShade + (dfMid - dfShade) * (wMid * direct) + (dfKey - dfMid) * (wKey * direct);
  // M025: light thrown back by the sunlit ground: upright faces that the sun does not reach (a gate's
  // field face, a wall in its own shade) take it in full, ground looking at the sky not at all.
  light += dfBounce * ((1.0 - wMid * direct) * (1.0 - smoothstep(0.35, 0.90, N.y)));
#if DF_LAMPS > 0
  light += pools(N) * (1.0 - dfLeaf.y * wKey * direct);               // a lamp shows in shade, hardly in full sun
#endif
  light += dfShade * (wet * dfWet.z * smoothstep(0.55, 0.98, N.y)) * (1.0 + 3.2 * pool);     // wet flat ground mirrors the sky a little, standing water more
  vec3 col = grade(albedo * light);
  // M037: wet flat ground takes a sheen of the sky (the fog colour stands in for it), standing water most
  col = mix(col, dfFogColor.rgb, wet * smoothstep(0.60, 0.95, N.y) * (0.04 + 0.22 * pool) * (1.0 - dfKind.x));
  col = mix(col, painted, dfKind.x);
  // zone fog: deeper into the picture and farther from the party = hazier (M015's shape, zone colour)
  vec3 q = vPos - dfViewOrigin; float depth = max(0.0, -dot(q, dfViewBack)), rad = length(q.xz);
  float haze = dfFogColor.a * (0.75 * smoothstep(dfFogRange.x, dfFogRange.y, depth * 1.18) + 0.25 * smoothstep(dfFogRange.z, dfFogRange.w, rad));
  col = mix(col, dfFogColor.rgb, haze * (1.0 - 0.6 * dfKind.x));
  // one step of ordered noise hides banding in dark gradients
  col += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  gl_FragColor = vec4(col, alpha);
  // M038: with the low camera the land goes into the haze of the sky toward the horizon (dfFar.z = 0 at 44°). Applied
  // after the final colour: placed before the dither it changed the compiled 44° shader and moved 5 pixels of M037.
  if (dfFar.z > 0.0) gl_FragColor.rgb = mix(gl_FragColor.rgb, dfFarColor, dfFar.z * smoothstep(dfFar.x, dfFar.y, length(vPos - dfEye.xyz)));
  // M041: at night window glass glows warm, its leading and panes kept from the painted texture. After the final colour,
  // like the far haze: by day dfNight.x = 0 and the 44° picture is the one before M041.
  // (glass that looks up — a skylight, a glass roof — glows less: the light inside shows mostly through upright windows)
  if (dfNight.x * dfKind.y > 0.0) gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0, 0.64, 0.30) * (0.50 + 0.80 * dot(painted, vec3(0.3333))), dfNight.x * dfKind.y * 0.86 * (1.0 - 0.85 * smoothstep(0.25, 0.70, N.y)));
}`;

  const DEPTH_VERT = `
varying vec2 vUv;
#ifdef DF_SPRITE
attribute vec2 dfCorner;
#endif
#ifdef DF_CROWN
attribute vec4 dfVary;
${POSE}
uniform vec4 dfWindA;
  #ifdef DF_SPRITE
    #ifndef DF_SPRITE_OPEN
uniform vec3 dfViewBack;
    #endif
attribute vec4 dfCrown;
  #endif
#endif
void main() {
  #ifdef USE_INSTANCING
  mat4 m = modelMatrix * instanceMatrix;
  #else
  mat4 m = modelMatrix;
  #endif
  vUv = uv;
  #ifdef DF_CROWN
  vec4 wp = m * vec4(dfPose(position, dfVary.w), 1.0);      // M033: the shadow of a posed copy is the copy's own (see the view shader)
  wp.xyz = dfLean(wp.xyz, m[3].xyz, vec2(length(m[0].xyz), length(m[1].xyz)), dfWindA.xy);
  #else
  vec4 wp = m * vec4(position, 1.0);
  #endif
  #ifdef DF_SPRITE
  vec2 corner = dfCorner * length(m[0].xyz);
    #ifdef DF_CROWN
  if (dfCrown.y > 0.5 && fract(dfCrown.x * 61.7 + dfVary.w * 37.3) < dfCrownA.y) corner = vec2(0.0);
    #endif
  wp.xyz += vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]) * corner.x + vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]) * corner.y;
  #endif
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
  const DEPTH_FRAG = `
uniform sampler2D map; uniform float dfCut; varying vec2 vUv;
void main() {
  #ifdef DF_CUTOUT
  if (texture2D(map, vUv).a < dfCut) discard;
  #endif
  gl_FragColor = vec4(1.0);
}`;

  // --- materials --------------------------------------------------------------------------
  const made = [];
  const defines = extra => Object.assign({ DF_PCF: N.quality.pcf, DF_LAMPS: N.quality.lamps }, extra);

  // The material for one of the world's M015 materials (m is a material record from 20-world-pack.js).
  function world(m) {
    const T = N.THREE, info = m.info || (m.info = classify(m.name));
    const extra = {}; if (info.land) extra.DF_LAND = 1; if (info.rock) extra.DF_ROCK = 1; if (info.cutout) extra.DF_CUTOUT = 1;
    const u = Object.assign({}, uniforms(), info.land ? landUniforms() : null, {
      map: { value: worldTex(m.name) }, dfCut: { value: info.cut }, dfKind: { value: new T.Vector4(info.emissive ? 1 : 0, info.window ? 1 : 0, 0, 0) } });
    const mat = new T.ShaderMaterial({ name: 'DFWorld:' + m.name, uniforms: u, vertexShader: VERT, fragmentShader: frag(), defines: defines(extra),
      side: T.DoubleSide, transparent: info.cutout, depthWrite: true, depthTest: true });
    mat.dfInfo = info; made.push(mat);
    return mat;
  }

  // For new art (inputs 3 and 4): the same lighting for any texture.
  //   opts: { cutout, cut, emissive, rock, side }                        as in M017
  //         { asset: true }            per-instance tint / wear / fade (needs the instanced attributes dfTint, dfVary)
  //         { wear: [r, g, b, k] }     growth colour and strength (opaque asset parts)
  //         { wind: true }             sway + flutter from the dfWind vertex attribute
  //         { windKind: 1 | 2 }        M032: tree | grass and low plants move in the one gust field (0 = cloth, flame: as before)
  //         { sprite: true }           camera-facing leaf sprites (needs dfCorner)
  //         { foliage: { shadow, wrap, mip } }   leaf lighting and the mip-corrected alpha test
  //         { cover: { radius, rim } }  the part opens round party members it would hide (crowns, roofs)
  //         { crown: { warp, drop, flag, height, push, hue, stem, stemW } }   M033 (stem: M035): a tree built by art/_lib/dfcrown.py (wood and leaf parts alike): see POSE
  const crownA = c => new N.THREE.Vector4(c.warp ?? 0, c.drop ?? 0, c.flag ?? 0, c.height || 10);
  function custom(texture, opts = {}) {
    const T = N.THREE, extra = {}; if (opts.rock) extra.DF_ROCK = 1; if (opts.cutout) extra.DF_CUTOUT = 1;
    if (opts.asset) extra.DF_ASSET = 1; if (opts.wind) extra.DF_WIND = 1; if (opts.sprite) extra.DF_SPRITE = 1;
    if (opts.asset && opts.cover) extra.DF_COVER = 1;
    if (opts.asset && opts.crown) extra.DF_CROWN = 1;
    const a2c = !!(opts.cutout && opts.asset && N.msaa);                // alpha-to-coverage: High only, when the context is anti-aliased
    if (opts.cutout && opts.asset) { extra.DF_ALPHA_MIP = 1; if (a2c) extra.DF_A2C = 1; }
    const f = opts.foliage || {}, size = texture && texture.image ? Math.max(texture.image.width || 0, texture.image.height || 0) || 512 : 512;
    const u = Object.assign({}, uniforms(), { map: { value: texture }, dfCut: { value: opts.cut ?? 0.5 }, dfKind: { value: new T.Vector4(opts.emissive ? 1 : 0, 0, 0, 0) },
      dfWear: { value: new T.Vector4().fromArray(opts.wear || [0.3, 0.33, 0.17, 0]) },
      dfFoliage: { value: new T.Vector4(f.shadow ?? 0.6, f.wrap ?? 0.5, f.mip ?? 0.22, size) },
      dfCover: { value: new T.Vector4(opts.cover ? opts.cover.radius ?? 2.8 : 0, opts.cover ? opts.cover.rim ?? 1.0 : 1, 0, 0) },
      dfWindK: { value: new T.Vector4(opts.windKind || 0, 0, 0, 0) } });
    if (opts.asset && opts.crown) { u.dfCrownA = { value: crownA(opts.crown) }; u.dfCrownB = { value: new T.Vector4(opts.crown.push ?? 0.14, opts.crown.hue ?? 0, opts.crown.stem ?? 0, opts.crown.stemW ?? 0.9) }; }
    const mat = new T.ShaderMaterial({ name: 'DFWorld:custom', uniforms: u, vertexShader: VERT, fragmentShader: frag(), defines: defines(extra),
      side: opts.side ?? T.FrontSide, transparent: false, depthWrite: true, depthTest: true });
    if (a2c) mat.alphaToCoverage = true;
    made.push(mat); return mat;
  }

  // New art: give a normal three.js geometry the `dfNormal` attribute this material reads
  // (xyz = normal, w = ambient occlusion / 2, taken from the red vertex colour when there is one).
  function prepareGeometry(geometry) {
    const T = N.THREE, n = geometry.attributes.normal, c = geometry.attributes.color, count = geometry.attributes.position.count;
    const a = new Int8Array(count * 4);
    for (let i = 0; i < count; i++) {
      const x = n ? n.getX(i) : 0, y = n ? n.getY(i) : 1, z = n ? n.getZ(i) : 0, k = 127 / (Math.hypot(x, y, z) || 1);
      a[i * 4] = Math.round(x * k); a[i * 4 + 1] = Math.round(y * k); a[i * 4 + 2] = Math.round(z * k);
      a[i * 4 + 3] = Math.round(Math.min(1, (c ? c.getX(i) : 1) * 0.5) * 127);
    }
    geometry.setAttribute('dfNormal', new T.BufferAttribute(a, 4, true));
    return geometry;
  }

  // M019: the painted ground. `page` gives the three page maps and where they lie; `layers` is the
  // shared texture array with its two tables. blend = the page has a feathered edge or holes.
  function terrain(page, shared, blend) {
    const T = N.THREE, extra = { DF_TERRAIN: 1 }; if (blend) extra.DF_TERRAIN_BLEND = 1;
    const u = Object.assign({}, uniforms(), { map: { value: null }, dfCut: { value: 0 }, dfKind: { value: new T.Vector4(0, 0, 0, 0) },
      dfLayers: shared.layers, dfLayerA: shared.layerA, dfLayerB: shared.layerB, dfTerrain: shared.blend,
      dfPageA: { value: page.texA }, dfPageB: { value: page.texB }, dfPageT: { value: page.texT },
      dfPage: { value: new T.Vector4(page.mapX, page.mapZ, 1 / page.mapSize, 0) } });
    const mat = new T.ShaderMaterial({ name: 'DFTerrain', uniforms: u, vertexShader: VERT, fragmentShader: frag(), defines: defines(extra),
      side: T.FrontSide, transparent: !!blend, depthWrite: true, depthTest: true });
    made.push(mat); return mat;
  }
  // M019: flat painted patches lying on the ground (one atlas, alpha-blended, never written to depth).
  function decal(texture) {
    const T = N.THREE;
    const u = Object.assign({}, uniforms(), { map: { value: texture }, dfCut: { value: 0 }, dfKind: { value: new T.Vector4(0, 0, 0, 0) } });
    const mat = new T.ShaderMaterial({ name: 'DFDecal', uniforms: u, vertexShader: VERT, fragmentShader: frag(), defines: defines({ DF_DECAL: 1 }),
      side: T.DoubleSide, transparent: true, depthWrite: false, depthTest: true, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -3.0 });
    made.push(mat); return mat;
  }

  let depthOpaque = null;
  function depthMaterial(extraDefines, u) {
    const T = N.THREE;
    return new T.ShaderMaterial({ name: 'DFDepth', uniforms: u, vertexShader: DEPTH_VERT, fragmentShader: DEPTH_FRAG, defines: extraDefines,
      side: T.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.6, polygonOffsetUnits: 3.0 });
  }
  const depth = () => depthOpaque || (depthOpaque = depthMaterial({}, { map: { value: null }, dfCut: { value: 0 } }));
  // Leaves cast through the holes of their texture; a higher threshold than the view keeps soft fringes from casting.
  const depthCutout = m => depthMaterial({ DF_CUTOUT: 1 }, { map: { value: worldTex(m.name) }, dfCut: { value: 0.33 } });
  // M033: `crown` = the part of a posed tree (see POSE): its shadow takes the copy's own shape, and leaves out the bosses the copy leaves out.
  const depthCutoutFor = (texture, sprite, crown) => depthMaterial(Object.assign(sprite ? { DF_CUTOUT: 1, DF_SPRITE: 1 } : { DF_CUTOUT: 1 }, crown ? { DF_CROWN: 1 } : null),
    Object.assign({ map: { value: texture }, dfCut: { value: 0.5 } }, crown ? { dfCrownA: { value: crownA(crown) }, dfWindA: uniforms().dfWindA } : null));
  const depthPosed = crown => depthMaterial({ DF_CROWN: 1 }, { map: { value: null }, dfCut: { value: 0 }, dfCrownA: { value: crownA(crown) }, dfWindA: uniforms().dfWindA });

  // Graphics setting changed: new shadow filter / lamp count means new shader variants.
  function applyQuality() {
    for (const mat of made) { mat.defines.DF_PCF = N.quality.pcf; mat.defines.DF_LAMPS = N.quality.lamps; mat.needsUpdate = true; }
    for (const t of texCache.values()) if (t.anisotropy !== N.quality.aniso) { t.anisotropy = N.quality.aniso; t.needsUpdate = true; }
  }

  N.material = { MAX_LAMPS, classify, smoothAngle, uniforms, world, custom, terrain, decal, prepareGeometry, depth, depthCutout, depthCutoutFor, depthPosed, applyQuality, plain,
    forget(mat) { const i = made.indexOf(mat); if (i >= 0) made.splice(i, 1); },          // M029: a dropped terrain page's material
    get count() { return made.length; }, get textures() { return texCache.size; } };
})();
// Dark Fall 3D — next renderer, the sun shadow map (N100, M017).
//
// One directional shadow map for the sun. Its orthographic "light camera" is fitted to what the
// game camera can see (the view box between two heights) plus a margin, and its centre moves in
// whole-texel steps of about 3 m, so shadows do not swim while the party walks.
// The map is drawn again ONLY when something it depends on changed: the fitted box, the sun
// direction, the cutaway set (hidden roofs and canopies do not cast) or the map size.
// Standing still costs nothing; walking redraws it about once a second.
//
// What casts: world triangles that are not ground detail, terrain, water or light sources.
// Sprites do not cast — heroes and enemies keep their contact shade (60-sprites-contact.js).
// New art casts by putting a mesh into DF_NEXT.casterScene (see DF_NEXT.castShadow()).
(() => {
  'use strict';
  const N = DF_NEXT;
  const st = { target: null, size: 0, camera: null, key: '', on: false, renders: 0, calls: 0, vertices: 0, chunks: 0, texel: 0, extent: [0, 0], ms: 0, matrix: null };
  const HEIGHT_BELOW = 5, HEIGHT_ABOVE = 26, MARGIN = 2.6, DEPTH = 150;
  const SHADOW_FAR = 52;                            // M038: perspective camera: sun shadows reach this far beyond the centre (m at zoom 13.4)

  function ensureTarget(size) {
    const T = N.THREE;
    if (st.target && st.size === size) return;
    if (st.target) { st.target.depthTexture.dispose(); st.target.dispose(); }
    const depth = new T.DepthTexture(size, size);
    depth.type = T.UnsignedIntType; depth.minFilter = depth.magFilter = T.LinearFilter;
    depth.compareFunction = T.LessEqualCompare;                 // hardware-filtered comparison (sampler2DShadow)
    st.target = new T.WebGLRenderTarget(size, size, { depthBuffer: true, stencilBuffer: false, depthTexture: depth,
      format: T.RedFormat, type: T.UnsignedByteType, minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false });
    st.size = size; st.key = '';
  }

  // Chunks whose bounds touch the light box, in buffer order.
  function chunksInBox(scene, r, u, cx, cy, ex, ey) {
    const out = [], tree = WORLD_VIEW_TREES[scene];
    if (!tree) return out;
    const touches = o => {
      const c = o.center, e = o.extent;
      const px = c[0] * r[0] + c[1] * r[1] + c[2] * r[2], py = c[0] * u[0] + c[1] * u[1] + c[2] * u[2];
      const rx = Math.abs(r[0]) * e[0] + Math.abs(r[1]) * e[1] + Math.abs(r[2]) * e[2], ry = Math.abs(u[0]) * e[0] + Math.abs(u[1]) * e[1] + Math.abs(u[2]) * e[2];
      return Math.abs(px - cx) <= ex + rx && Math.abs(py - cy) <= ey + ry;
    };
    const stack = [tree];
    while (stack.length) {
      const n = stack.pop();
      if (!touches(n)) continue;
      if (n.items) { for (const o of n.items) if (touches(o)) out.push(o); }
      else { if (n.right) stack.push(n.right); if (n.left) stack.push(n.left); }
    }
    return out.sort((a, b) => a.order - b.order);
  }

  // Called every frame before the main view is drawn. Sets the shadow uniforms; redraws the map if needed.
  function update(world, look, hidden, hiddenKey, wanted) {
    const U = N.material.uniforms(), T = N.THREE;
    const on = wanted && N.options.shadows && look.shadow > 0.01 && camera.zoom <= 40;
    st.on = on;
    if (!on) {
      U.dfShadowInfo.value.set(0, 0, 0, 0);
      // M039: a game that STARTS in the keep or the crypt (a loaded save) never drew the sun shadow map, so the world's
      // shadow sampler had no depth texture at all and every world draw failed in WebGL ("mismatch between texture format
      // and sampler type"): the keep came up without its walls and floors. Bind a cleared map once; it is not read (info = 0).
      if (!U.dfShadowMap.value) { ensureTarget(N.quality.shadowSize); const R = N.renderer; R.setRenderTarget(st.target); R.clear(true, true, false); R.setRenderTarget(null); U.dfShadowMap.value = st.target.depthTexture; }
      return;
    }
    const size = N.quality.shadowSize;
    ensureTarget(size);
    if (!st.camera) { st.camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.5, DEPTH * 2); st.camera.matrixAutoUpdate = false; st.matrix = new T.Matrix4(); }

    // Light basis: L toward the sun, r and u span the map.
    const L = look.sunDir, r = norm(cross([0, 1, 0], L)), u = cross(L, r);
    // The part of the world the game camera can show, between two heights, seen from the light.
    const C = [camera.x, camera.y, camera.z], R = camera.right, Up = camera.up, B = camera.back;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    if (DF_VIEW.g > 0) {
      // M038, the perspective camera of the low tilt: the view's corners between the two heights, cut at SHADOW_FAR
      // metres beyond the centre (x zoom / 13.4); beyond that the shadow fades out (dfShadowFar) into the far haze.
      const zs = Math.max(1, camera.zoom / 13.4), far = -SHADOW_FAR * zs;
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const h of [camera.y - HEIGHT_BELOW, camera.y + HEIGHT_ABOVE]) {
        const p = viewRayAt(a, b, h, far), lx = p[0] * r[0] + p[1] * r[1] + p[2] * r[2], ly = p[0] * u[0] + p[1] * u[1] + p[2] * u[2];
        x0 = Math.min(x0, lx); x1 = Math.max(x1, lx); y0 = Math.min(y0, ly); y1 = Math.max(y1, ly);
      }
      const E = DF_VIEW.eye, reach = (DF_VIEW.dist + SHADOW_FAR * zs) * Math.cos(camera.pitch);
      U.dfShadowFar.value.set(E[0], E[2], reach - 16 * zs, reach - 2);
    } else {
    U.dfShadowFar.value.set(0, 0, 1, 0);                 // off (w = 0); edges apart: no 0 / 0 even where a GPU evaluates it
    for (const a of [-camera.halfWidth, camera.halfWidth]) for (const b of [-camera.halfHeight, camera.halfHeight]) for (const h of [camera.y - HEIGHT_BELOW, camera.y + HEIGHT_ABOVE]) {
      const t = (h - C[1] - b * Up[1]) / Math.max(0.2, B[1]);
      const p = [C[0] + a * R[0] + b * Up[0] + t * B[0], h, C[2] + a * R[2] + b * Up[2] + t * B[2]];
      const lx = dot(p, r), ly = dot(p, u);
      x0 = Math.min(x0, lx); x1 = Math.max(x1, lx); y0 = Math.min(y0, ly); y1 = Math.max(y1, ly);
    }
    }
    // Box size in 4 m steps (so small zoom changes keep the texel size), centre in ~3 m whole-texel steps.
    const ex = Math.ceil(((x1 - x0) / 2 + MARGIN) / 4) * 4, ey = Math.ceil(((y1 - y0) / 2 + MARGIN) / 4) * 4;
    const tx = 2 * ex / size, ty = 2 * ey / size;
    const sx = tx * Math.max(1, Math.round(3 / tx)), sy = ty * Math.max(1, Math.round(3 / ty));
    const cx = Math.round((x0 + x1) / 2 / sx) * sx, cy = Math.round((y0 + y1) / 2 / sy) * sy, cz = Math.round(dot(C, L) / 8) * 8;
    const key = [world.scene, size, ex, ey, Math.round(cx / sx), Math.round(cy / sy), cz, L.map(v => v.toFixed(4)).join(','), hiddenKey].join('|');

    if (key !== st.key) {
      const t0 = performance.now();
      st.key = key;
      const cam = st.camera, px = r[0] * cx + u[0] * cy + L[0] * (cz + DEPTH), py = r[1] * cx + u[1] * cy + L[1] * (cz + DEPTH), pz = r[2] * cx + u[2] * cy + L[2] * (cz + DEPTH);
      cam.left = -ex; cam.right = ex; cam.top = ey; cam.bottom = -ey; cam.near = 0.5; cam.far = DEPTH * 2; cam.updateProjectionMatrix();
      cam.matrix.set(r[0], u[0], L[0], px, r[1], u[1], L[1], py, r[2], u[2], L[2], pz, 0, 0, 0, 1);
      cam.matrixWorldNeedsUpdate = true; cam.updateMatrixWorld(true);
      st.matrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
      const chunks = chunksInBox(world.scene, r, u, cx, cy, ex, ey);
      const sel = N.world.selectCasters(world, chunks, hidden);
      for (const fn of redrawHooks) fn(world.scene, r, u, cx, cy, ex, ey);          // new art picks its casters for this box
      const renderer = N.renderer;
      renderer.setRenderTarget(st.target);
      renderer.clear(true, true, false);
      renderer.render(N.casterScene, cam);
      st.calls = renderer.info.render.calls; st.vertices = sel.vertices; st.chunks = chunks.length;
      renderer.setRenderTarget(null);
      st.renders++; st.texel = Math.max(tx, ty); st.extent = [ex, ey]; st.ms = performance.now() - t0;
    }
    U.dfShadowMap.value = st.target.depthTexture;
    U.dfShadowMatrix.value.copy(st.matrix);
    U.dfShadowInfo.value.set(1 / size, 1 / size, Math.min(1, look.shadow), 1);
    U.dfShadowBias.value.set(st.texel * 1.9 + 0.012, st.texel * 0.35, 0);
  }

  const redrawHooks = [];
  N.shadow = { update, state: st, invalidate() { st.key = ''; }, onRedraw(fn) { redrawHooks.push(fn); } };

  // New art (input 3 on): make `mesh` cast into the sun shadow map. Adds a twin that shares the mesh's
  // geometry (and instance matrices) to the caster scene. `cutout` = a texture whose alpha cuts holes.
  // opts.sprite: the mesh is made of leaf sprites (they turn toward the sun in the shadow map).
  // opts.crown (M033): the part belongs to a posed tree (30-world-material.js, POSE): the shadow takes the copy's own shape.
  // The twin is returned; set twin.visible to choose when it casts (N.shadow.onRedraw tells when the map is redrawn).
  N.castShadow = function (mesh, cutout, opts) {
    const T = N.THREE, crown = opts && opts.crown || null;
    const material = cutout ? N.material.depthCutoutFor(cutout, !!(opts && opts.sprite), crown) : crown ? N.material.depthPosed(crown) : N.material.depth();
    const twin = mesh.isInstancedMesh ? new T.InstancedMesh(mesh.geometry, material, mesh.count) : new T.Mesh(mesh.geometry, material);
    if (mesh.isInstancedMesh) twin.instanceMatrix = mesh.instanceMatrix;
    twin.matrixAutoUpdate = false; twin.matrix = mesh.matrixWorld; twin.matrixWorld = mesh.matrixWorld; twin.matrixWorldAutoUpdate = false;
    twin.frustumCulled = false;
    N.casterScene.add(twin); st.key = '';
    return twin;
  };
})();
// Dark Fall 3D — next renderer, local warm light (N100, M017).
//
// "Every light has a reason": lanterns, hearths and braziers light the world around them.
// Sources are found once, from data the game already has:
//   - SKY_LAMPS            the 73 street and wall lanterns M015 drew halos for
//   - flame geometry       every cluster of flame triangles (keep braziers, torches, the smithy
//                          hearth, camp fires) becomes one light at the middle of the cluster
// Each frame the nearest few (8 on High, 6 on Auto) are handed to the world material.
// They add warm light on top of the three sun bands; in the keep they are the key light.
(() => {
  'use strict';
  const N = DF_NEXT;
  const FLAME = /Flame/;
  const LANTERN = [1.00, 0.66, 0.32], FIRE = [1.00, 0.56, 0.24];
  let sources = null;
  const chosen = [];
  const stats = { total: 0, lamps: 0, fires: 0, assetLights: 0, used: 0 };
  const halos = [];                                 // M019: glow of lights carried by assets (70-atmosphere.js draws them with the old lanterns')

  function discover() {
    sources = [[], []];
    const keepFrom = KEEP.x - 200;
    const retired = N.assets && N.assets.enabled() ? N.assets.retired : null;      // M018: old art replaced by new assets
    for (const l of SKY_LAMPS) {
      if (l.dfRetired) continue;
      sources[l.x > keepFrom ? 1 : 0].push({ x: l.x, y: l.y - 0.15, z: l.z, r: l.wall ? 5.2 : 6.4, k: l.wall ? 0.50 : 0.62, color: LANTERN, flicker: 0.25, phase: l.x * 0.8 + l.z, roofId: null });
      stats.lamps++;
    }
    // Cluster flame triangles: a flame belongs to the first cluster whose centre is within 1.3 m.
    const cell = 1.3, grid = new Map(), clusters = [];
    for (const t of geometry) {
      if (t.gpuSkip || !FLAME.test(t.mat) || retired && retired(t)) continue;
      const x = (t.v[0][0] + t.v[1][0] + t.v[2][0]) / 3, y = (t.v[0][1] + t.v[1][1] + t.v[2][1]) / 3, z = (t.v[0][2] + t.v[1][2] + t.v[2][2]) / 3;
      const ix = Math.floor(x / cell), iy = Math.floor(y / cell), iz = Math.floor(z / cell);
      let hit = null;
      for (let a = -1; a <= 1 && !hit; a++) for (let b = -1; b <= 1 && !hit; b++) for (let c = -1; c <= 1 && !hit; c++) {
        const list = grid.get((ix + a) + ',' + (iy + b) + ',' + (iz + c));
        if (list) for (const q of list) if (Math.hypot(q.x / q.n - x, q.y / q.n - y, q.z / q.n - z) < cell) { hit = q; break; }
      }
      if (!hit) {
        hit = { x: 0, y: 0, z: 0, n: 0, roofId: t.roofId || null, top: -Infinity };
        clusters.push(hit);
        const key = ix + ',' + iy + ',' + iz; let list = grid.get(key); if (!list) grid.set(key, list = []); list.push(hit);
      }
      hit.x += x; hit.y += y; hit.z += z; hit.n++; hit.top = Math.max(hit.top, t.v[0][1], t.v[1][1], t.v[2][1]);
    }
    for (const q of clusters) {
      if (q.n < 4) continue;                                          // a stray painted spark is not a fire
      const x = q.x / q.n, z = q.z / q.n, y = q.top + 0.35, big = Math.min(1, q.n / 60);
      sources[x > keepFrom ? 1 : 0].push({ x, y, z, r: 5.6 + 2.6 * big, k: 0.62 + 0.30 * big, color: FIRE, flicker: 1, phase: x * 1.7 + z * 0.9, roofId: q.roofId });
      stats.fires++;
    }
    // M019: lights that a placed asset carries (a lantern post). The sidecar says where on the asset, how far and how warm:
    //   lights: [{ x, y, z, r, k, color: [r, g, b], flicker, halo }]   (asset's own coordinates; halo: radius of its glow, false = none)
    halos.length = 0;
    if (N.assets && N.assets.enabled()) for (const q of N.assets.instances) for (const L of q.def.lights || []) {
      const p = N.assets.toWorld(q, [L.x || 0, L.y || 0, L.z || 0]);
      sources[N.assets.sceneOf(q.x)].push({ x: p[0], y: p[1], z: p[2], r: L.r ?? 6.4, k: L.k ?? 0.62, color: L.color || LANTERN, flicker: L.flicker ?? 0.25, phase: q.x * 0.8 + q.z, roofId: null });
      if (L.halo !== false) halos.push({ x: p[0], y: p[1], z: p[2], wall: false, rad: L.halo || 0.89 });
      stats.assetLights++;
    }
    stats.total = sources[0].length + sources[1].length;
  }

  // Nearest lights to the middle of the view -> the world material's lamp uniforms.
  function update(scene, look, hidden) {
    if (!sources) discover();
    const U = N.material.uniforms(), max = N.quality.lamps, strength = N.options.pools ? look.pools : 0;
    chosen.length = 0;
    if (strength > 0.01) {
      const reach = Math.hypot(camera.halfWidth, camera.halfHeight / Math.max(0.3, Math.sin(camera.pitch))) + 2;
      for (const s of sources[scene]) {
        if (s.roofId && hidden.has(s.roofId)) continue;
        const d = Math.hypot(s.x - camera.x, (s.y - camera.y) * 1.6, s.z - camera.z);
        if (d > reach + s.r) continue;
        s.d = d; s.w = Math.min(1, (reach + s.r - d) / 3);            // fade in at the edge of reach instead of popping
        chosen.push(s);
      }
      chosen.sort((a, b) => a.d - b.d);
      if (chosen.length > max) chosen.length = max;
    }
    for (let i = 0; i < N.material.MAX_LAMPS; i++) {
      const P = U['dfLampP' + i].value, C = U['dfLampC' + i].value, s = chosen[i];
      if (!s) { P.set(0, -9999, 0, 1e9); C.set(0, 0, 0); continue; }
      const f = 1 + s.flicker * (0.060 * Math.sin(now * 11 + s.phase) + 0.032 * Math.sin(now * 17 + s.phase * 1.7));
      const k = s.k * strength * s.w * f;
      P.set(s.x, s.y, s.z, 1 / (s.r * s.r)); C.set(s.color[0] * k, s.color[1] * k, s.color[2] * k);
    }
    stats.used = chosen.length;
  }

  N.lights = { update, stats, halos, get sources() { if (!sources) discover(); return sources; }, get chosen() { return chosen; } };
})();
// Dark Fall 3D — next renderer, sprites and contact shade (N100, M017).
//
// DFSpriteMaterial — heroes, enemies and (later) NPCs.
//   UNLIT. A sprite pixel is the pixel of its artwork: no sky tint, no fog, no environment
//   grade, no sun bands, no shadow map. (M015 drew sprites through the world shader, so the
//   weather tint and depth fog reached them: measured in M016, -4.5 % blue in Highland light,
//   -9 / -18 / -29 % R/G/B at dusk.) For heroes the per-sprite tint is fixed at 1, so the 7.5 %
//   lift that Haven code can put on `sprite.tint` cannot reach them either. (M015's later
//   "Living Earth" code already switches that lift off; zone code is not edited here.)
//   Enemies keep the game's own tint (it shows a boss weakening) and get a soft cool rim on the
//   edge that faces the key light, so dark enemies stay readable in the deep wood and the keep.
//   All sprites of a frame go into one small dynamic buffer; one draw call per atlas in use.
//
// Contact shade — the 3,687 blob shadows of M015 plus one under every hero and enemy, kept as
//   soft ambient decals. Under props and walls they are weaker than in M015 (the sun shadow map
//   does the real shadows now); under heroes and enemies they keep about their M015 strength.
//   One dynamic buffer, one draw call.
(() => {
  'use strict';
  const N = DF_NEXT;
  const MAX_SPRITES = 160, MAX_BLOBS = 1400;
  let sprite = null, contact = null, worldBlobs = null;
  const stats = { sprites: 0, spriteCalls: 0, heroes: 0, rims: 0, blobs: 0 };

  const SPRITE_VERT = `
attribute vec4 dfSprite;      // tint, opacity, rim strength
attribute vec4 dfRect;        // atlas rectangle of the frame (u0, v0, u1, v1)
attribute vec2 dfStep;        // one rim step toward the key light, in atlas uv
varying vec2 vUv; varying vec4 vSprite; varying vec4 vRect; varying vec2 vStep;
void main() { vUv = uv; vSprite = dfSprite; vRect = dfRect; vStep = dfStep; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`;
  const SPRITE_FRAG = `
uniform sampler2D map; uniform vec3 dfRimColor;
uniform vec4 dfSpriteNight;                           // M041: moonlight on sprites (rgb) and the night (a); 0 by day
varying vec2 vUv; varying vec4 vSprite; varying vec4 vRect; varying vec2 vStep;
float alphaAt(vec2 uv) {
  vec2 lo = min(vRect.xy, vRect.zw), hi = max(vRect.xy, vRect.zw);
  if (uv.x < lo.x || uv.y < lo.y || uv.x > hi.x || uv.y > hi.y) return 0.0;      // outside this frame = empty
  return texture2D(map, uv).a;
}
void main() {
  vec4 c = texture2D(map, vUv);
  if (c.a < 0.09) discard;
  vec3 col = c.rgb * vSprite.x;                       // heroes: vSprite.x is exactly 1
  if (vSprite.z > 0.0) {                              // enemies only: is the neighbour toward the light empty?
    float open = 1.0 - (alphaAt(vUv + vStep) * 0.55 + alphaAt(vUv + vStep * 2.3) * 0.45);
    col += dfRimColor * (open * vSprite.z) * (0.40 + 0.60 * (1.0 - dot(col, vec3(0.3333))));
  }
  // M041 (step 2.0b), until the lit sprites of step 4.1: at night a sprite takes the cool moonlight and the warm light of
  // the lamps near it (vSprite.w, from the lamps the world uses this frame) — never applied by day
  if (dfSpriteNight.a > 0.0) col *= mix(vec3(1.0), dfSpriteNight.rgb + vec3(1.0, 0.70, 0.40) * (vSprite.w - (vSprite.w > 1.5 ? 2.0 : 0.0)), dfSpriteNight.a);   // w: lamp light (+ 2 for a hero, M042)
  gl_FragColor = vec4(col, c.a * vSprite.y);
}`;
  // M042 — THE PARTY OUTLINE. Mark (M039 decision, Dec 8): houses, walls and the castle stay solid (M039), and a hero
  // they hide shows as a faint outline through them. Drawn after the sprites with the depth test reversed (only where
  // something is NEARER than the hero), each sprite moved toward the eye by dfXray.w metres first, so that what stands
  // round the hero — grass, its own blob, a fence it touches — does not set it off; the legs below the knee never show
  // (tall grass in front of the feet at a low tilt). Heroes only (dfSprite.w > 1.5): enemies stay hidden behind walls.
  const XRAY_VERT = `
attribute vec4 dfSprite; attribute vec4 dfRect;
uniform vec4 dfXray;                          // eye (x, y, z; perspective) and the distance moved toward it (m)
uniform vec4 dfXrayBack;                      // xyz: toward the eye of the orthographic camera; w = 1: perspective
varying vec2 vUv; varying vec4 vSprite; varying vec4 vRect;
void main() {
  vUv = uv; vSprite = dfSprite; vRect = dfRect;
  vec3 to = dfXrayBack.w > 0.5 ? normalize(dfXray.xyz - position) : dfXrayBack.xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(position + to * dfXray.w, 1.0);
}`;
  const XRAY_FRAG = `
uniform sampler2D map; uniform vec3 dfXrayColor; uniform vec2 dfXrayTexel;
varying vec2 vUv; varying vec4 vSprite; varying vec4 vRect;
float alphaAt(vec2 uv) {
  vec2 lo = min(vRect.xy, vRect.zw), hi = max(vRect.xy, vRect.zw);
  if (uv.x < lo.x || uv.y < lo.y || uv.x > hi.x || uv.y > hi.y) return 0.0;
  return texture2D(map, uv).a;
}
void main() {
  if (vSprite.w < 1.5) discard;                                   // heroes only
  float up = (vUv.y - min(vRect.y, vRect.w)) / max(1e-5, abs(vRect.w - vRect.y));   // 0 at the top of the frame, 1 at the feet
  if (up > 0.80) discard;                                         // not the legs below the knee
  float a = texture2D(map, vUv).a;
  if (a < 0.09) discard;
  vec2 t = dfXrayTexel;                                           // the outline's width: about 8 cm of the sprite (set per atlas)
  float inner = min(min(alphaAt(vUv + vec2(t.x, 0.0)), alphaAt(vUv - vec2(t.x, 0.0))), min(alphaAt(vUv + vec2(0.0, t.y)), alphaAt(vUv - vec2(0.0, t.y))));
  float edge = 1.0 - smoothstep(0.25, 0.85, inner);              // the outline: where a neighbour is empty
  float fade = smoothstep(0.80, 0.68, up);                        // soft toward the knees
  gl_FragColor = vec4(dfXrayColor, (0.28 + 0.57 * edge) * fade * vSprite.y);
}`;
  const CONTACT_VERT = `
attribute float dfAlpha; varying vec2 vUv; varying float vAlpha;
void main() { vUv = uv; vAlpha = dfAlpha; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`;
  const CONTACT_FRAG = `
uniform sampler2D map; uniform vec3 dfContactColor; varying vec2 vUv; varying float vAlpha;
void main() { gl_FragColor = vec4(dfContactColor, texture2D(map, vUv).a * vAlpha); }`;

  function dynamicGeometry(attrs, vertices) {
    const T = N.THREE, g = new T.BufferGeometry();
    for (const [name, size] of attrs) { const a = new T.BufferAttribute(new Float32Array(vertices * size), size); a.setUsage(T.DynamicDrawUsage); g.setAttribute(name, a); }
    g.boundingSphere = new T.Sphere(new T.Vector3(), Infinity);
    return g;
  }
  function upload(geometry, vertices) {
    for (const name in geometry.attributes) { const a = geometry.attributes[name]; a.clearUpdateRanges(); a.addUpdateRange(0, vertices * a.itemSize); a.needsUpdate = true; }
    geometry.setDrawRange(0, vertices);
  }

  function setup() {
    const T = N.THREE;
    // sprites
    const sg = dynamicGeometry([['position', 3], ['uv', 2], ['dfSprite', 4], ['dfRect', 4], ['dfStep', 2]], MAX_SPRITES * 6);
    const mesh = new T.Mesh(sg, []);
    mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = 6000;
    sprite = { geometry: sg, mesh, materials: new Map(), rim: { value: new T.Vector3(0.6, 0.72, 0.9) }, night: { value: new T.Vector4(1, 1, 1, 0) } };
    N.scene.add(mesh);
    // M042: the party outline (see XRAY_FRAG): the same buffer, drawn again after the sprites
    const xmesh = new T.Mesh(sg, []);
    xmesh.frustumCulled = false; xmesh.matrixAutoUpdate = false; xmesh.renderOrder = 6001;
    sprite.xray = { mesh: xmesh, materials: new Map(), eye: { value: new T.Vector4() }, back: { value: new T.Vector4() },
      color: { value: new T.Vector3(1.0, 0.88, 0.62) } };
    N.scene.add(xmesh);
    // contact shade: M015's blob (dark centre, soft edge)
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), grad = g.createRadialGradient(32, 32, 2, 32, 32, 31);
    grad.addColorStop(0, 'rgba(0,0,0,.98)'); grad.addColorStop(.45, 'rgba(0,0,0,.67)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    const cg = dynamicGeometry([['position', 3], ['uv', 2], ['dfAlpha', 1]], MAX_BLOBS * 6);
    const cm = new T.ShaderMaterial({ name: 'DFContact', vertexShader: CONTACT_VERT, fragmentShader: CONTACT_FRAG,
      uniforms: { map: { value: N.material.plain(c, false) }, dfContactColor: { value: new T.Vector3(0.03, 0.04, 0.055) } },
      transparent: true, depthWrite: false, depthTest: true, side: T.DoubleSide });
    worldBlobs = new WeakSet();                     // the pre-placed blobs; everything else from currentShadows() stands under a sprite
    for (const list of SHADOW_SCENES) for (const g of list) worldBlobs.add(g.s);
    const cmesh = new T.Mesh(cg, cm);
    cmesh.frustumCulled = false; cmesh.matrixAutoUpdate = false; cmesh.renderOrder = 5000;
    contact = { geometry: cg, mesh: cmesh, material: cm };
    N.scene.add(cmesh);
  }

  function spriteMaterial(img) {
    let m = sprite.materials.get(img);
    if (!m) {
      const T = N.THREE;
      m = new T.ShaderMaterial({ name: 'DFSprite', vertexShader: SPRITE_VERT, fragmentShader: SPRITE_FRAG,
        uniforms: { map: { value: N.material.plain(img, false) }, dfRimColor: sprite.rim, dfSpriteNight: sprite.night },
        transparent: true, depthWrite: true, depthTest: true, side: T.DoubleSide });
      sprite.materials.set(img, m);
    }
    return m;
  }

  function xrayMaterial(img) {
    let m = sprite.xray.materials.get(img);
    if (!m) {
      const T = N.THREE, X = sprite.xray;
      m = new T.ShaderMaterial({ name: 'DFSpriteOutline', vertexShader: XRAY_VERT, fragmentShader: XRAY_FRAG,
        uniforms: { map: { value: N.material.plain(img, false) }, dfXray: X.eye, dfXrayBack: X.back, dfXrayColor: X.color,
          dfXrayTexel: { value: new T.Vector2(1 / (img.naturalWidth || 1), 1 / (img.naturalHeight || 1)) } },
        transparent: true, depthWrite: false, depthTest: true, depthFunc: T.GreaterDepth, side: T.DoubleSide });
      sprite.xray.materials.set(img, m);
    }
    return m;
  }

  // The game's sprite list (already sorted far to near) -> one buffer, groups per atlas image.
  function updateSprites(below, look) {
    const g = sprite.geometry, P = g.attributes.position.array, UV = g.attributes.uv.array, S = g.attributes.dfSprite.array, RC = g.attributes.dfRect.array, ST = g.attributes.dfStep.array;
    const R = camera.right, Up = camera.up, mats = [];
    // Rim direction on screen: toward the sun; in the keep (no sun) from above-left.
    let lx = dot(look.sunDir, R), ly = dot(look.sunDir, Up);
    if (look.shadow <= 0.01) { lx = -0.5; ly = 0.87; }
    const ll = Math.hypot(lx, ly) || 1; lx /= ll; ly /= ll;
    sprite.rim.value.set(look.rim[0], look.rim[1], look.rim[2]);
    // M041: at night, the moonlight a sprite takes and the lamps near it (the world's own lamps of this frame)
    const night = Math.min(1, Math.max(0, look.night || 0)), LU = night > 0 ? N.material.uniforms() : null;
    sprite.night.value.set(0.60, 0.66, 0.84, night);
    const lampsAt = (x, y, z) => {
      let w = 0;
      for (let i = 0; i < N.material.MAX_LAMPS; i++) {
        const P = LU['dfLampP' + i].value, C = LU['dfLampC' + i].value;
        if (P.y < -9000) continue;
        const dx = P.x - x, dy = P.y - y, dz = P.z - z, a = 1 - (dx * dx + dy * dy + dz * dz) * P.w;
        if (a > 0) w += (C.x + C.y + C.z) / 3 * a * a * 0.8;
      }
      return Math.min(0.5, w);
    };
    g.clearGroups();
    // M042: the outline's step toward the eye: 1.6 m at 44°, more at a low tilt (grass farther out hides the feet there)
    const X = sprite.xray, xmats = [], persp = typeof DF_VIEW !== 'undefined' && DF_VIEW.g > 0;
    const lowTilt = Math.sqrt(Math.max(0.28, Math.tan(camera.pitch) / Math.tan(0.76)));
    X.eye.value.set(persp ? DF_VIEW.eye[0] : 0, persp ? DF_VIEW.eye[1] : 0, persp ? DF_VIEW.eye[2] : 0, 1.6 / Math.min(1, lowTilt));
    X.back.value.set(camera.back[0], camera.back[1], camera.back[2], persp ? 1 : 0);
    let n = 0, last = null, groupStart = 0, heroes = 0;
    stats.heroes = stats.rims = 0;
    for (const s of spriteList) {
      if (n >= MAX_SPRITES) break;
      if (below && (s.y || 0) > -.12) continue;
      if (!s.img || !s.img.complete || !s.img.naturalWidth) continue;
      if (s.img !== last) { if (last) g.addGroup(groupStart * 6, (n - groupStart) * 6, mats.length - 1); mats.push(spriteMaterial(s.img)); xmats.push(xrayMaterial(s.img)); last = s.img; groupStart = n; }
      const [sx, sy, w, h, ox, oy] = s.rect, k = s.scale, bx = s.x, by = s.y || 0, bz = s.z, iw = s.img.naturalWidth, ih = s.img.naturalHeight;
      let u0 = sx / iw, u1 = (sx + w) / iw; const v0 = sy / ih, v1 = (sy + h) / ih;
      if (s.flip) { const t = u0; u0 = u1; u1 = t; }
      const hero = s.kind === 'hero', tint = hero ? 1 : (s.tint || 1), opacity = s.opacity ?? 1;
      const rim = !hero && N.options.rim ? 0.48 : 0;
      // rim width: about 4.5 cm of the sprite, expressed in atlas texels
      const px = 0.045 / k, stepU = lx * px / iw * (s.flip ? -1 : 1), stepV = -ly * px / ih;
      if (hero) stats.heroes++; else if (rim) stats.rims++;
      const corner = [[ox, oy, u0, v0], [ox + w, oy, u1, v0], [ox + w, oy + h, u1, v1], [ox, oy + h, u0, v1]];
      const lamp = (night > 0 ? lampsAt(bx, by + 0.9, bz) : 0) + (hero && N.options.outline !== false ? 2 : 0);   // M042: + 2 = a hero (its outline shows)
      if (hero) { heroes++; xmats[xmats.length - 1].uniforms.dfXrayTexel.value.set(0.08 / k / iw, 0.08 / k / ih); }
      let vi = n * 6;
      for (const i of [0, 1, 2, 0, 2, 3]) {
        const c = corner[i], x = c[0] * k, y = -c[1] * k;
        P[vi * 3] = bx + R[0] * x + Up[0] * y; P[vi * 3 + 1] = by + R[1] * x + Up[1] * y; P[vi * 3 + 2] = bz + R[2] * x + Up[2] * y;
        UV[vi * 2] = c[2]; UV[vi * 2 + 1] = c[3];
        S[vi * 4] = tint; S[vi * 4 + 1] = opacity; S[vi * 4 + 2] = rim; S[vi * 4 + 3] = lamp;
        RC[vi * 4] = u0; RC[vi * 4 + 1] = v0; RC[vi * 4 + 2] = u1; RC[vi * 4 + 3] = v1;
        ST[vi * 2] = stepU; ST[vi * 2 + 1] = stepV;
        vi++;
      }
      n++;
    }
    if (last) g.addGroup(groupStart * 6, (n - groupStart) * 6, mats.length - 1);
    sprite.mesh.material = mats; sprite.mesh.visible = n > 0;
    X.mesh.material = xmats; X.mesh.visible = heroes > 0 && !below && !camera.plan && N.options.outline !== false;
    upload(g, n * 6);
    stats.sprites = n; stats.spriteCalls = mats.length;
  }

  // Same blobs, same placement as M015 renderGPU(); strength comes from the zone look.
  function updateContact(hidden, below, look) {
    const g = contact.geometry, P = g.attributes.position.array, UV = g.attributes.uv.array, A = g.attributes.dfAlpha.array;
    let n = 0;
    // Props, trunks and walls now have real sun shadows, so their blobs are kept weak (look.contact).
    // Sprites cast no sun shadow: the blob is what stands a hero or an enemy on the ground (look.contactSprite).
    for (const s of currentShadows()) {
      const strength = worldBlobs.has(s) ? look.contact : look.contactSprite;
      if (n >= MAX_BLOBS) break;
      if (s.dfRetired) continue;                                     // M018: the old art it belonged to was replaced
      if (s.roofId && hidden.has(s.roofId)) continue;
      if (below && (s.y || 0) > -.12) continue;
      if (!onScreen(s.x, s.z, 180)) continue;
      const alpha = Math.min(1, s.alpha * strength);
      if (alpha <= 0.01) continue;
      const y = (s.y || 0) + .033, follow = s.ground && s.z < -128;
      const H = (x, z) => follow ? groundY(x, z) + .033 : y;
      const xa = s.x - s.rx, xb = s.x + s.rx, za = s.z + s.rz, zb = s.z - s.rz;
      const quad = [[xa, H(xa, za), za, 0, 0], [xb, H(xb, za), za, 1, 0], [xb, H(xb, zb), zb, 1, 1], [xa, H(xa, zb), zb, 0, 1]];
      let vi = n * 6;
      for (const i of [0, 1, 2, 0, 2, 3]) { const c = quad[i]; P[vi * 3] = c[0]; P[vi * 3 + 1] = c[1]; P[vi * 3 + 2] = c[2]; UV[vi * 2] = c[3]; UV[vi * 2 + 1] = c[4]; A[vi] = alpha; vi++; }
      n++;
    }
    contact.mesh.visible = n > 0;
    upload(g, n * 6);
    stats.blobs = n;
  }

  N.sprites = { setup, updateSprites, updateContact, stats, hideContact() { contact.mesh.visible = false; }, get atlases() { return sprite ? sprite.materials.size : 0; } };
})();
// Dark Fall 3D — next renderer, lantern halos and ground mist in the 3D picture (N100, M017).
//
// M015 painted lantern halos and the northern mist patches on the 2D overlay canvas, on top of
// everything — heroes included. Here the same halos and patches (same places, sizes, textures and
// strengths, taken from the game's own SKY tables) are small camera-facing quads inside the 3D
// picture, drawn after the world and BEFORE the sprites: walls hide them, and they never lie over
// a hero. Rain stays on the overlay (it is in front of the camera, and it is not a tint).
//
// install() wraps the game's paintSkyOverlay() so that, while this layer is drawing, the overlay
// skips its own halos and mist. With ?renderer=legacy nothing is wrapped.
(() => {
  'use strict';
  const N = DF_NEXT;
  const MAX = 24;
  let batch = null;
  const stats = { lamps: 0, mist: 0, smoke: 0 };
  const sources = [];                               // M026: chimneys that smoke ({ x, y, z, k }), set by zones through a.smoke()

  const VERT = `
attribute float dfAlpha; varying vec2 vUv; varying float vAlpha;
void main() { vUv = uv; vAlpha = dfAlpha; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`;
  const FRAG = `
uniform sampler2D map; uniform vec3 dfTint; varying vec2 vUv; varying float vAlpha;
void main() { vec4 c = texture2D(map, vUv); gl_FragColor = vec4(c.rgb * dfTint, c.a * vAlpha); }`;     // M041: dfTint darkens mist at night (1 by day)
  // M026: chimney smoke — the mist texture, a warm grey, thinner at its edge
  const FRAG_SMOKE = `
uniform sampler2D map; uniform vec3 dfTint; varying vec2 vUv; varying float vAlpha;
void main() { vec4 c = texture2D(map, vUv); gl_FragColor = vec4(c.rgb * vec3(0.74, 0.72, 0.69) * dfTint, c.a * c.a * vAlpha); }`;

  let nightTint = null;                                          // M041: mist and smoke under the moon (1, 1, 1 by day)
  function setup() {
    const T = N.THREE;
    prepareSkyTextures();
    nightTint = { value: new T.Vector3(1, 1, 1) };
    const g = new T.BufferGeometry();
    for (const [name, size] of [['position', 3], ['uv', 2], ['dfAlpha', 1]]) { const a = new T.BufferAttribute(new Float32Array(MAX * 2 * 6 * size), size); a.setUsage(T.DynamicDrawUsage); g.setAttribute(name, a); }
    g.boundingSphere = new T.Sphere(new T.Vector3(), Infinity);
    const material = (map, tint) => new T.ShaderMaterial({ name: 'DFAtmosphere', vertexShader: VERT, fragmentShader: FRAG, uniforms: { map: { value: N.material.plain(map, false) }, dfTint: tint },
      transparent: true, depthWrite: false, depthTest: true, side: T.DoubleSide });
    const smoke = new T.ShaderMaterial({ name: 'DFSmoke', vertexShader: VERT, fragmentShader: FRAG_SMOKE, uniforms: { map: { value: N.material.plain(SKY.mistTexture, false) }, dfTint: nightTint },
      transparent: true, depthWrite: false, depthTest: true, side: T.DoubleSide });
    const mesh = new T.Mesh(g, [material(SKY.mistTexture, nightTint), material(SKY.glowTexture, { value: new T.Vector3(1, 1, 1) }), smoke]);
    mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = 5500;
    batch = { geometry: g, mesh };
    N.scene.add(mesh);
  }

  function update(sky) {
    const g = batch.geometry, P = g.attributes.position.array, UV = g.attributes.uv.array, A = g.attributes.dfAlpha.array;
    const R = camera.right, Up = camera.up, B = camera.back, clock = SKY.clock;
    const nt = Math.min(1, Math.max(0, (SKY.visual && SKY.visual.night) || 0));
    nightTint.value.set(1 - 0.70 * nt, 1 - 0.66 * nt, 1 - 0.56 * nt);
    let n = 0;
    const quad = (x, y, z, hw, up, down, alpha) => {            // camera-facing quad around (x, y, z)
      const c = [[-hw, up, 0, 0], [hw, up, 1, 0], [hw, -down, 1, 1], [-hw, -down, 0, 1]];
      let vi = n * 6;
      for (const i of [0, 1, 2, 0, 2, 3]) {
        const q = c[i];
        P[vi * 3] = x + R[0] * q[0] + Up[0] * q[1]; P[vi * 3 + 1] = y + R[1] * q[0] + Up[1] * q[1]; P[vi * 3 + 2] = z + R[2] * q[0] + Up[2] * q[1];
        UV[vi * 2] = q[2]; UV[vi * 2 + 1] = q[3]; A[vi] = alpha; vi++;
      }
      n++;
    };
    g.clearGroups();
    stats.mist = stats.lamps = 0;
    const show = !camera.plan && !sky.dungeon;
    // M038: with the perspective camera of the low tilt the picture reaches farther: mist, halos and smoke are looked
    // for round the ground the view covers (to 60 m beyond its centre), not round its centre; none right at the eye.
    const persp = DF_VIEW.g > 0, area = persp ? viewGroundCircle(camera.y - 2, camera.y + 4, -60 * Math.max(1, camera.zoom / 13.4)) : null;
    const ax = persp ? area.x : camera.x, az = persp ? area.z : camera.z, E = DF_VIEW.eye;
    const reachOf = extra => persp ? area.r + extra * 0.5 : camera.halfWidth + extra;
    const atEye = (x, z) => persp && Math.hypot(x - E[0], z - E[2]) < 14;
    // Ground mist: the same drifting patches M015 used (northern highlands), nearest nine.
    if (show && sky.mist > .004) {
      const p = typeof player === 'function' ? player() : null, list = [];
      for (const [i, s] of SKY_MIST_PATCHES.entries()) {
        let [x, z, w, h] = s; x += Math.sin(clock * .065 + i * 1.68) * 1.9; z += Math.cos(clock * .045 + i * 1.35) * .65;
        if (Math.hypot(x - ax, z - az) > reachOf(20) || atEye(x, z)) continue;
        const y = groundY(x, z) + .60 + .12 * Math.sin(i * 2.1 + clock * .07);
        list.push({ x, y, z, w, h, i, depth: (x - camera.x) * B[0] + (y - camera.y) * B[1] + (z - camera.z) * B[2] });
      }
      list.sort((a, b) => a.depth - b.depth);
      for (const m of list.slice(0, 9)) {
        let alpha = sky.mist * (.65 + .20 * Math.sin(m.i * 1.91 + clock * .12));
        if (p && Math.hypot(p.x - m.x, p.z - m.z) < 5) alpha *= .40;
        quad(m.x, m.y, m.z, m.w / 2, m.h * .52, m.h * .48, alpha); stats.mist++;
      }
    }
    // M037: Veiled morning lays low mist in every outdoor zone, not only the northern highlands: patches on a 17 m grid
    // round the view (each cell its own place, size and drift), only for the misty preset (the other skies' small mist stays north)
    const vm = (SKY.visual.mist || 0) * (1 - (sky.north || 0)) * Math.min(1, Math.max(0, (SKY.visual.mist - 0.13) / 0.11));
    if (show && !sky.indoor && vm > .004) {
      const p = typeof player === 'function' ? player() : null, list = [], G = 17, reach = reachOf(12);
      const hash = (i, j, k) => { let h = Math.imul(i + 1013, 73856093) ^ Math.imul(j + 7919, 19349663) ^ Math.imul(k, 83492791); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
      const ci = Math.floor(ax / G), cj = Math.floor(az / G), span = Math.ceil(reach / G) + 1;
      for (let i = ci - span; i <= ci + span; i++) for (let j = cj - span; j <= cj + span; j++) {
        if (hash(i, j, 1) > 0.62) continue;
        const x = (i + 0.15 + 0.7 * hash(i, j, 2)) * G + Math.sin(clock * .05 + i) * 1.6, z = (j + 0.15 + 0.7 * hash(i, j, 3)) * G + Math.cos(clock * .04 + j) * .6;
        if (Math.hypot(x - ax, z - az) > reach || atEye(x, z)) continue;
        if (typeof insideBuilding === 'function' && insideBuilding(x, z)) continue;
        const y = groundY(x, z) + .9, w = 18 + 8 * hash(i, j, 4), h = 4.0 + 1.2 * hash(i, j, 5);
        list.push({ x, y, z, w, h, i: i * 31 + j, depth: (x - camera.x) * B[0] + (y - camera.y) * B[1] + (z - camera.z) * B[2] });
      }
      if (persp) { list.sort((a, b) => Math.hypot(a.x - camera.x, a.z - camera.z) - Math.hypot(b.x - camera.x, b.z - camera.z)); list.length = Math.min(list.length, 14); }
      list.sort((a, b) => a.depth - b.depth);
      for (const m of list.slice(0, persp ? 14 : 12)) {
        let alpha = vm * 0.85 * (.60 + .20 * Math.sin(m.i * 1.91 + clock * .12));
        if (p && Math.hypot(p.x - m.x, p.z - m.z) < 6) alpha *= .35;          // the party's own ground stays clear
        quad(m.x, m.y, m.z, m.w / 2, m.h * .52, m.h * .48, alpha); stats.mist++;
      }
    }
    if (n) g.addGroup(0, n * 6, 0);
    const mistQuads = n;
    // Lantern halos: nearest twelve, wall lanterns only from their open side — as in M015.
    if (show && sky.glow > .04 && !sky.indoor) {
      const reach = persp ? Math.min(60, reachOf(10)) : Math.min(34, camera.halfWidth + 10), list = [];
      for (const l of SKY_LAMPS) {
        const d = Math.hypot(l.x - ax, l.z - az);
        if (d < reach && !l.dfRetired && (!l.normal || dot(l.normal, B) > -.10)) list.push([d, l]);
      }
      for (const l of N.lights.halos) { const d = Math.hypot(l.x - ax, l.z - az); if (d < reach) list.push([d, l]); }      // M019: lanterns that are placed assets
      list.sort((a, b) => a[0] - b[0]);
      for (const [, l] of list.slice(0, 12)) {
        const pulse = .96 + .04 * Math.sin(clock * 3.6 + l.x * .8 + l.z), rad = l.rad || (l.wall ? .74 : .89);
        // pulled 0.7 m toward the camera so the lantern's own glass does not cut the halo in half
        quad(l.x + B[0] * .7, l.y + B[1] * .7, l.z + B[2] * .7, rad, rad, rad, sky.glow * pulse * .75); stats.lamps++;
      }
    }
    if (n > mistQuads) g.addGroup(mistQuads * 6, (n - mistQuads) * 6, 1);
    // M026: chimney smoke — puffs that rise, lean with the wind, grow and thin out; each chimney its own phase
    const lampQuads = n; stats.smoke = 0;
    if (show && sources.length && !sky.indoor) {
      const wind = N.weather.wind, wl = Math.hypot(wind.x, wind.z) || 1, wx = wind.x / wl, wz = wind.z / wl;
      for (const src of sources) {
        if (Math.hypot(src.x - ax, src.z - az) > reachOf(24)) continue;
        if (src.follow && N.hiddenSet && N.hiddenSet.has(src.follow)) continue;         // the roof is open (the party is inside): no smoke over it
        for (let i = 0; i < 6 && n < MAX * 2; i++) {
          const ph = (clock * 0.075 * src.rate + i / 6 + src.seed) % 1, rise = ph * 4.6, side = Math.sin(clock * 0.3 + i * 2.1 + src.seed * 9) * 0.35 * ph;
          const x = src.x + wx * ph * ph * 2.6 - wz * side, z = src.z + wz * ph * ph * 2.6 + wx * side, y = src.y + rise;
          const size = 0.35 + ph * 1.5, alpha = src.k * 0.55 * Math.pow(Math.sin(Math.PI * Math.min(1, ph * 1.15)), 1.3) * (1 - 0.5 * (sky.rain || 0));
          if (alpha < 0.01) continue;
          quad(x, y, z, size, size, size, alpha); stats.smoke++;
        }
      }
    }
    if (n > lampQuads) g.addGroup(lampQuads * 6, (n - lampQuads) * 6, 2);
    for (const name in g.attributes) { const a = g.attributes[name]; a.clearUpdateRanges(); a.addUpdateRange(0, n * 6 * a.itemSize); a.needsUpdate = true; }
    g.setDrawRange(0, n * 6);
    batch.mesh.visible = n > 0;
  }

  function install() {
    const overlay = paintSkyOverlay;
    paintSkyOverlay = function (c) {
      if (!N.active) return overlay(c);
      const real = skyContext;
      skyContext = function () { const a = real(); a.mist = 0; a.glow = 0; return a; };     // halos and mist are in the 3D picture now
      try { overlay(c); } finally { skyContext = real; }
      SKY.stats.mist = stats.mist; SKY.stats.lamps = stats.lamps;
    };
  }

  N.atmosphere = { setup, update, install, stats, sources, hide() { batch.mesh.visible = false; } };
})();
// Dark Fall 3D — rain in the 3D picture (M037, step 2.0).
//
// M015's rain was 24–72 thin lines painted on the 2D overlay, in front of everything, with no depth and no effect on
// the ground. Here:
//   - DROPS: falling streaks in a box of air around the view, one draw call. Every drop keeps its own place in the
//     world (the box wraps round the view, it does not move the drops), falls at its own speed, slanted by the one
//     wind of M032. The streaks are depth-tested: walls, roofs and trees hide the rain behind them, and rain in front
//     of a wall shows against it. A streak is about one pixel wide whatever the zoom.
//   - SPLASHES: short-lived rings where drops land on open ground in view (not on roofs or inside the houses), one
//     draw call, placed on the game's own ground height.
//   - WET: rain soaks the world over time and it dries slowly after (DF_NEXT.weather.wet, the hook of M019): ground,
//     stone and wood go darker, water stands in the painted hollows first (ruts, paving joints), flat ground mirrors
//     the sky a little, the plains road's puddle decals appear (M032).
// The amount of rain is the weather preset's own `rain` (Light drizzle .34, Steady rain .85: src/engine/01-sky-weather.js),
// none indoors, in the keep, the crypt or the map view. setSky(id, true) (instant) also sets the wetness at once.
// No full-screen pass; the overlay's M015 lines are not drawn while this renderer runs.
(() => {
  'use strict';
  const N = DF_NEXT;
  const DROPS = 7000, SPLASHES = 320;
  const RAIN_FAR = 70, SPLASH_FAR = 30;            // M038, perspective camera: rain drawn to this far beyond the centre, splashes to this (m, x zoom / 13.4)
  const state = { rain: 0, drops: 0, splashes: 0, live: 0, snap: false, clock: null, box: 0 };
  let rain = null, splash = null;

  const RAIN_VERT = `
attribute vec4 dfSeed;                        // x, z, y: place in the box 0..1; w: this drop's own speed and length
attribute vec3 dfEnd;                         // x: -1 / 1 side of the streak, y: 0 tail .. 1 head, z: drop number / DROPS
uniform vec4 dfRainA;                         // box: centre x, ground y, centre z; box side (m)
uniform vec4 dfRainB;                         // time (s), fall speed (m/s), wind x, wind z (m/s)
uniform vec4 dfRainC;                         // share of drops falling 0..1, streak length (m), width (px), height of the box (m)
uniform vec2 dfRes;
uniform vec4 dfRainEye;                       // M038: the eye of the perspective camera (w = 1), or w = 0 (orthographic, as before)
varying float vA;
void main() {
  if (dfEnd.z > dfRainC.x) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vA = 0.0; return; }
  float L = dfRainA.w, Hh = dfRainC.w, k = 0.80 + 0.40 * dfSeed.w;
  vec3 vel = vec3(dfRainB.z, -dfRainB.y, dfRainB.w) * k;
  vec3 lo = vec3(dfRainA.x - 0.5 * L, dfRainA.y - 6.0, dfRainA.z - 0.5 * L), size = vec3(L, Hh, L);
  vec3 p = lo + mod(vec3(dfSeed.x, dfSeed.z, dfSeed.y) * size + vel * dfRainB.x - lo, size);   // its own place in the world, wrapped into the box
  vec3 tail = p - normalize(vel) * dfRainC.y * k;
  vec4 h = projectionMatrix * viewMatrix * vec4(p, 1.0), t = projectionMatrix * viewMatrix * vec4(tail, 1.0);
  if (min(h.w, t.w) < 0.05) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vA = 0.0; return; }        // M038: behind the eye
  vec2 d = (h.xy / h.w - t.xy / t.w) * dfRes; float dl = length(d); d = dl > 0.001 ? d / dl : vec2(0.0, 1.0);
  vec4 q = mix(t, h, dfEnd.y);
  q.xy += vec2(-d.y, d.x) * dfEnd.x * dfRainC.z / dfRes * q.w;     // about a pixel wide at any depth (w = 1: orthographic)
  gl_Position = q;
  // fade at the box's sides and top (no drop appears or vanishes in view) and along the streak (the head is the drop)
  vec2 e = abs(p.xz - dfRainA.xz) / (0.5 * L);
  vA = dfEnd.y * (1.0 - smoothstep(0.80, 1.0, max(e.x, e.y))) * (1.0 - smoothstep(Hh - 10.0, Hh - 6.0, p.y - lo.y));
  if (dfRainEye.w > 0.5) { float de = distance(p, dfRainEye.xyz); vA *= smoothstep(3.0, 9.0, de) * (1.0 - smoothstep(0.55, 1.0, de / dfRainEye.w)); }
}`;
  const RAIN_FRAG = `
uniform vec4 dfRainColor;                     // rgb, opacity
varying float vA;
void main() { gl_FragColor = vec4(dfRainColor.rgb, dfRainColor.a * vA); }`;

  const SPLASH_VERT = `
attribute vec3 dfSplash;                      // x, y: corner -1..1, z: age 0..1
varying vec2 vC; varying float vAge;
void main() { vC = dfSplash.xy; vAge = dfSplash.z; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`;
  const SPLASH_FRAG = `
uniform vec4 dfRainColor;
varying vec2 vC; varying float vAge;
void main() {
  float r = length(vC), ring = 0.20 + 0.75 * vAge;                          // a ring that widens and fades
  float a = (1.0 - smoothstep(0.0, 0.16, abs(r - ring))) * (1.0 - vAge) * (1.0 - vAge);
  a += (1.0 - smoothstep(0.0, 0.22, r)) * (1.0 - smoothstep(0.0, 0.35, vAge)) * 0.8;   // the first instant: a small bright crown of water
  if (a < 0.02) discard;
  gl_FragColor = vec4(dfRainColor.rgb * 1.08, dfRainColor.a * 1.6 * a);
}`;

  function setup() {
    const T = N.THREE;
    // the drops: a fixed mesh, every quad one drop (two triangles), moved only in the vertex shader
    const g = new T.BufferGeometry(), seed = new Float32Array(DROPS * 4 * 4), end = new Float32Array(DROPS * 4 * 3), pos = new Float32Array(DROPS * 4 * 3);
    const idx = new Uint32Array(DROPS * 6);
    let s = 1234567;
    const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; };
    for (let i = 0; i < DROPS; i++) {
      const a = rnd(), b = rnd(), c = rnd(), w = rnd(), share = (i + 0.5) / DROPS;
      for (let k = 0; k < 4; k++) {
        const v = i * 4 + k; seed.set([a, b, c, w], v * 4);
        end.set([k === 0 || k === 3 ? -1 : 1, k < 2 ? 0 : 1, share], v * 3);
      }
      idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
    }
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('dfSeed', new T.BufferAttribute(seed, 4)); g.setAttribute('dfEnd', new T.BufferAttribute(end, 3));
    g.setIndex(new T.BufferAttribute(idx, 1));
    g.boundingSphere = new T.Sphere(new T.Vector3(), Infinity);
    const color = { value: new T.Vector4(0.78, 0.82, 0.85, 0.3) };
    const mat = new T.ShaderMaterial({ name: 'DFRain', vertexShader: RAIN_VERT, fragmentShader: RAIN_FRAG,
      uniforms: { dfRainA: { value: new T.Vector4() }, dfRainB: { value: new T.Vector4() }, dfRainC: { value: new T.Vector4() }, dfRes: { value: new T.Vector2(1, 1) }, dfRainColor: color,
        dfRainEye: { value: new T.Vector4() } },
      transparent: true, depthWrite: false, depthTest: true, side: T.DoubleSide });
    const mesh = new T.Mesh(g, mat);
    mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = 6500; mesh.visible = false;      // after the heroes: rain in front of them shows
    rain = { mesh, mat };
    N.scene.add(mesh);
    // the splashes: a small dynamic batch of flat quads on the ground
    const sg = new T.BufferGeometry();
    sg.setAttribute('position', new T.BufferAttribute(new Float32Array(SPLASHES * 6 * 3), 3).setUsage(T.DynamicDrawUsage));
    sg.setAttribute('dfSplash', new T.BufferAttribute(new Float32Array(SPLASHES * 6 * 3), 3).setUsage(T.DynamicDrawUsage));
    sg.boundingSphere = new T.Sphere(new T.Vector3(), Infinity);
    const smat = new T.ShaderMaterial({ name: 'DFSplash', vertexShader: SPLASH_VERT, fragmentShader: SPLASH_FRAG, uniforms: { dfRainColor: color },
      transparent: true, depthWrite: false, depthTest: true, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const smesh = new T.Mesh(sg, smat);
    smesh.frustumCulled = false; smesh.matrixAutoUpdate = false; smesh.renderOrder = 5600; smesh.visible = false;
    splash = { mesh: smesh, geometry: sg, list: [], rnd, spawn: 0 };
    N.scene.add(smesh);
    // setSky(id, true) — instant, as the QA tools and a loaded save use it — sets the wetness at once too
    const real = setSky;
    setSky = function (id, instant) { const ok = real(id, instant); if (ok && instant) state.snap = true; return ok; };
  }

  // where the middle of the picture meets the ground
  function viewCentre() {
    const B = camera.back, p = typeof player === 'function' ? player() : null;
    const gy = p ? (p.y || groundY(p.x, p.z)) : groundY(camera.x, camera.z);
    const t = (camera.y - gy) / Math.max(0.2, B[1]);
    return [camera.x - B[0] * t, gy, camera.z - B[2] * t];
  }

  function update(sky, look, scene, below) {
    if (!rain) return;
    const clock = SKY.clock, dt = state.clock === null ? 0 : Math.min(0.25, Math.max(0, clock - state.clock)); state.clock = clock;
    // how hard it rains here and now (none indoors, in the keep, in the crypt, on the map)
    const outside = scene === 0 && !below && !camera.plan && !sky.indoor;
    const want = outside ? Math.min(1, Math.max(0, sky.rain || 0)) : 0;
    state.rain += (want - state.rain) * (dt > 0 ? 1 - Math.exp(-dt * 3.0) : 1);
    // wetness: the preset's rain soaks the world (indoors too: the street outside stays wet); it dries more slowly
    const v = SKY.visual, soak = Math.min(1, (v.rain || 0) * 1.2), w = +N.weather.wet || 0;
    if (state.snap) { N.weather.wet = soak; state.snap = false; }
    else if (dt > 0) N.weather.wet = w + (soak - w) * (1 - Math.exp(-dt / (soak > w ? 22 : 75)));
    // indoors the floors are not wet: while the party is inside, the wetness shows at a third (the street outside stays darker)
    const dampTo = sky.indoor ? 0.33 : 1, dm = N.weather.indoorDamp ?? 1;
    N.weather.indoorDamp = dm + (dampTo - dm) * (dt > 0 ? 1 - Math.exp(-dt * 2.5) : 1);
    const r = state.rain, on = r > 0.01 && N.options.rain !== false;
    rain.mesh.visible = on; splash.mesh.visible = on && splash.list.length > 0;
    state.drops = 0; state.splashes = 0;
    if (!on) { splash.list.length = 0; return; }
    // the box of air: wide enough for the view at this zoom, centred on the ground in the middle of the picture
    let c = viewCentre(), side;
    const hw = camera.halfWidth, hh = camera.halfHeight, Hh = 26, persp = DF_VIEW.g > 0, zs = Math.max(1, camera.zoom / 13.4);
    if (persp) {
      // M038, the perspective camera of the low tilt: the box holds the air from the eye out to RAIN_FAR beyond the
      // centre (farther rain is in the haze); the drops thin out near the eye and toward the box's far side
      const circle = viewGroundCircle(c[1] - 6, c[1] + Hh - 6, -RAIN_FAR * zs);
      side = Math.min(170, 2 * circle.r + 6); c = [circle.x, c[1], circle.z];
      rain.mat.uniforms.dfRainEye.value.set(DF_VIEW.eye[0], DF_VIEW.eye[1], DF_VIEW.eye[2], DF_VIEW.dist + RAIN_FAR * zs);
    } else {
      side = 2 * Math.max(hw, hh / Math.max(0.3, camera.back[1])) + 2 * Hh * Math.hypot(camera.back[0], camera.back[2]) / Math.max(0.3, camera.back[1]) + 8;
      rain.mat.uniforms.dfRainEye.value.set(0, 0, 0, 0);
    }
    state.box = side;
    const wind = N.weather.wind, wl = Math.hypot(wind.x, wind.z) || 1, ws = 1.2 + 9.0 * wind.strength;   // the M032 wind slants the rain
    const fall = 6.5 + 3.0 * r, share = Math.min(1, 0.10 + 0.95 * r) * (persp ? 1 : Math.min(1, (90 * 90) / (side * side) * 1.6));   // the same density at any zoom, up to the drops we have
    const U = rain.mat.uniforms, res = N.renderer.getDrawingBufferSize(rain.res || (rain.res = new N.THREE.Vector2()));
    U.dfRainA.value.set(c[0], c[1], c[2], side);
    U.dfRainB.value.set(typeof now === 'number' ? now : clock, fall, wind.x / wl * ws, wind.z / wl * ws);
    U.dfRainC.value.set(share, 0.55 + 0.45 * r, Math.max(0.6, res.y / 900) * (0.55 + 0.25 * r), Hh);
    U.dfRes.value.set(res.x * 0.5, res.y * 0.5);
    // the streaks take the sky's light: pale against dark ground, never brighter than the fog in murk
    const f = look.fog.color, lum = Math.max(0.35, Math.min(1, (f[0] + f[1] + f[2]) / 3 * 1.5));
    U.dfRainColor.value.set(0.80 * lum + 0.10, 0.84 * lum + 0.10, 0.88 * lum + 0.10, 0.22 + 0.26 * r);
    state.drops = Math.round(DROPS * share);
    // splashes on open ground in view
    const list = splash.list, rnd = splash.rnd;
    for (let i = list.length - 1; i >= 0; i--) { list[i].age += dt / list[i].life; if (list[i].age >= 1) list.splice(i, 1); }
    splash.spawn += dt * r * 900 * Math.min(1.6, (hw * hh) / (29 * 13.4));
    if (state.snap === false && dt === 0 && list.length === 0) splash.spawn = SPLASHES * 0.6 * r;      // a frozen frame (QA) shows splashes too
    const R = camera.right, fw = [-camera.back[0], 0, -camera.back[2]], fl = Math.hypot(fw[0], fw[2]) || 1, sp = Math.max(0.3, camera.back[1]);
    const gy = c[1];
    while (splash.spawn >= 1 && list.length < SPLASHES) {
      splash.spawn -= 1;
      let x, z;
      if (persp) { const q = viewRayAt(rnd() * 2 - 1, rnd() * 2 - 1, gy, -SPLASH_FAR * zs); x = q[0]; z = q[2]; }    // M038: a point of the picture, on the ground
      else {
      const u = (rnd() * 2 - 1) * hw, vv = (rnd() * 2 - 1) * hh / sp;
      x = c[0] + R[0] * u + fw[0] / fl * vv; z = c[2] + R[2] * u + fw[2] / fl * vv;
      }
      if (typeof insideBuilding === 'function' && insideBuilding(x, z)) continue;
      list.push({ x, z, y: groundY(x, z) + 0.035, size: 0.16 + 0.16 * rnd(), age: dt === 0 ? rnd() * 0.9 : 0, life: 0.22 + 0.16 * rnd() });
    }
    splash.spawn = Math.min(splash.spawn, 4);
    const P = splash.geometry.attributes.position.array, A = splash.geometry.attributes.dfSplash.array;
    let n = 0;
    for (const q of list) {
      const s = q.size * (0.6 + 0.8 * q.age);
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
      for (const [cx, cz] of corners) { P[n * 3] = q.x + cx * s; P[n * 3 + 1] = q.y; P[n * 3 + 2] = q.z + cz * s; A[n * 3] = cx; A[n * 3 + 1] = cz; A[n * 3 + 2] = q.age; n++; }
    }
    for (const name of ['position', 'dfSplash']) { const a = splash.geometry.attributes[name]; a.clearUpdateRanges(); a.addUpdateRange(0, n * 3); a.needsUpdate = true; }
    splash.geometry.setDrawRange(0, n);
    splash.mesh.visible = n > 0;
    state.splashes = list.length;
  }

  // the overlay's M015 drizzle lines are not drawn while this renderer runs (the 3D rain replaces them)
  function install() {
    const overlay = paintSkyOverlay;
    paintSkyOverlay = function (c) {
      if (!N.active) return overlay(c);
      const real = skyContext;
      skyContext = function () { const a = real(); a.rain = 0; return a; };
      try { overlay(c); } finally { skyContext = real; }
      SKY.stats.rain = state.drops;
    };
  }

  N.rain = { setup, update, install, state, hide() { if (rain) { rain.mesh.visible = false; splash.mesh.visible = false; } } };
})();
// Dark Fall 3D — the sky behind the world, and the haze that takes the land into it (M038, step CAM-1).
//
// At 44° (M015's camera) the picture never reaches the horizon: the ground fills it to the top, and nothing here is
// drawn. Below 35° the camera blends into a perspective one (src/engine/03-camera-view.js) whose top edge reaches
// toward the horizon. Then:
//   - the SKY: a painted gradient from the horizon to the zenith with soft clouds and a glow toward the sun, its own
//     colours for every weather preset (Steady rain a low grey, Amber dusk warm at the horizon). One triangle at the
//     far plane, drawn after the opaque world and only where nothing else was drawn (depth test): no full-screen pass.
//     It is the base for the night sky of step 2.0b (stars go here).
//   - (M041, step 2.0b) at NIGHT: a deep blue sky, stars fixed to the sky (they stay put as the camera turns) and a
//     moon low on the side its light comes from, with a halo; thin moonlit clouds pass in front. In M041 the lowest tilt
//     (25°) still looked about 3° below the horizon, so none of this was seen; since M042 the tilt goes on to 15° and
//     the top of the picture shows up to about 9° of sky: the moon rises 5° above the horizon (in the south-west) and
//     the stars come down to about 1° above it.
//   - the FAR HAZE: the world material mixes the land toward the sky's horizon colour with distance from the eye
//     (dfFar, dfFarColor; 30-world-material.js), so the world never ends at an edge: it fades into the sky first.
// Both come in with the perspective share DF_VIEW.k (0 at 35° and above: the picture is the one before M038).
// Colours change between presets as the weather does (SKY.visual eases; here the same rate).
(() => {
  'use strict';
  const N = DF_NEXT;
  // zenith, horizon, lit cloud, shaded cloud, sun glow colour; cloud cover 0..1; glow strength
  const PAINT = {
    highland: { zenith: [0.43, 0.53, 0.61], horizon: [0.66, 0.70, 0.68], lit: [0.86, 0.85, 0.80], shade: [0.55, 0.59, 0.61], glow: [1.00, 0.90, 0.72], cover: 0.40, sun: 0.22 },
    clear:    { zenith: [0.35, 0.50, 0.67], horizon: [0.67, 0.74, 0.76], lit: [0.92, 0.92, 0.89], shade: [0.64, 0.69, 0.73], glow: [1.00, 0.95, 0.82], cover: 0.14, sun: 0.30 },
    overcast: { zenith: [0.53, 0.57, 0.60], horizon: [0.64, 0.67, 0.67], lit: [0.71, 0.73, 0.73], shade: [0.47, 0.51, 0.53], glow: [0.90, 0.90, 0.86], cover: 0.86, sun: 0.05 },
    mist:     { zenith: [0.60, 0.65, 0.67], horizon: [0.72, 0.75, 0.74], lit: [0.78, 0.80, 0.79], shade: [0.62, 0.66, 0.67], glow: [0.95, 0.93, 0.86], cover: 0.58, sun: 0.10 },
    drizzle:  { zenith: [0.45, 0.49, 0.52], horizon: [0.58, 0.62, 0.63], lit: [0.60, 0.63, 0.64], shade: [0.40, 0.43, 0.45], glow: [0.85, 0.86, 0.84], cover: 0.92, sun: 0.03 },
    rain:     { zenith: [0.36, 0.39, 0.41], horizon: [0.50, 0.53, 0.54], lit: [0.48, 0.50, 0.51], shade: [0.31, 0.33, 0.35], glow: [0.80, 0.82, 0.82], cover: 1.00, sun: 0.00 },
    dusk:     { zenith: [0.28, 0.31, 0.43], horizon: [0.82, 0.60, 0.42], lit: [0.94, 0.69, 0.48], shade: [0.40, 0.34, 0.40], glow: [1.00, 0.64, 0.34], cover: 0.42, sun: 0.55 },
    // M041 (step 2.0b): night — a deep blue sky, a paler band at the horizon, thin moonlit clouds; the glow is the moon's halo
    night:    { zenith: [0.035, 0.050, 0.095], horizon: [0.13, 0.16, 0.23], lit: [0.30, 0.33, 0.40], shade: [0.07, 0.08, 0.12], glow: [0.62, 0.68, 0.82], cover: 0.30, sun: 0.30 },
  };
  const KEYS = ['zenith', 'horizon', 'lit', 'shade', 'glow'];
  const now = { zenith: [0, 0, 0], horizon: [0, 0, 0], lit: [0, 0, 0], shade: [0, 0, 0], glow: [0, 0, 0], cover: 0, sun: 0, id: null };
  const state = { on: false, horizon: [0, 0, 0] };
  let mesh = null, U = null, clock = null, snap = true;

  const VERT = `
varying vec2 vNdc;
void main() { vNdc = position.xy; gl_Position = vec4(position.xy, 1.0, 1.0); }`;
  const FRAG = `
uniform vec3 dfSkyR, dfSkyU, dfSkyB, dfSkyEye, dfSkySun;
uniform vec3 dfZenith, dfHorizon, dfCloudLit, dfCloudShade, dfGlow;
uniform vec4 dfSkyA;                          // cloud cover, sun glow strength, cloud drift x, z
uniform vec4 dfSkyN;                          // M041: night 0..1, time (s), 0, 0
uniform vec3 dfSkyMoon;                       // M041: toward the moon (low in the sky, on the side its light comes from)
uniform sampler2D dfNoise;
varying vec2 vNdc;
void main() {
  vec3 d = normalize(dfSkyR * vNdc.x + dfSkyU * vNdc.y + dfSkyB);
  float e = d.y;
  vec3 col = mix(dfHorizon, dfZenith, pow(smoothstep(0.0, 0.62, e), 0.8));
  float sd = max(dot(d, dfSkySun), 0.0);
  col += dfGlow * dfSkyA.y * (0.55 * pow(sd, 5.0) + 0.45 * pow(sd, 36.0)) * smoothstep(-0.08, 0.10, e);
  float c = 0.0;
  if (e > 0.004 && dfSkyA.x > 0.0) {          // soft clouds on a plane 520 m up, thinning into the haze at the horizon
    vec2 q = (dfSkyEye.xz + d.xz * (520.0 / e)) * 0.00105 + dfSkyA.zw;
    float n = texture2D(dfNoise, q).r * 0.58 + texture2D(dfNoise, q * 2.37 + 0.31).r * 0.30 + texture2D(dfNoise, q * 5.3 + 0.77).r * 0.12;
    c = smoothstep(1.02 - dfSkyA.x - 0.16, 1.02 - dfSkyA.x + 0.30, n) * smoothstep(0.004, 0.16, e);
    float lit = clamp(smoothstep(0.30, 0.95, n) * 0.75 + 0.35 * sd, 0.0, 1.0);
    if (dfSkyN.x > 0.0) {                       // stars and the moon sit behind the clouds: draw them first
      // stars: one in about forty cells of a grid fixed to the sky (they stay put as the camera turns), each its own
      // size, brightness and slow twinkle; fewer toward the hazy horizon
      vec3 p = d * 150.0, cell = floor(p);
      vec3 p3 = fract(cell * 0.1031); p3 += dot(p3, p3.zyx + 31.32); float h = fract((p3.x + p3.y) * p3.z);   // a hash without sin (GPUs differ there)
      vec3 j = vec3(fract(h * 13.7), fract(h * 71.3), fract(h * 29.1)) * 0.6 + 0.2;
      float star = step(0.974, h) * smoothstep(0.20 + 0.10 * fract(h * 5.1), 0.0, length(p - cell - j)) * (0.45 + 0.55 * fract(h * 91.7));
      star *= (0.78 + 0.22 * sin(dfSkyN.y * (1.3 + 2.6 * fract(h * 7.3)) + h * 40.0)) * smoothstep(0.012, 0.10, e);
      vec3 sky = col + vec3(0.80, 0.85, 1.00) * star;
      // the moon: a pale disc with darker seas and a soft edge
      float md = dot(d, dfSkyMoon);
      float disc = smoothstep(0.99962, 0.99976, md);
      float sea = texture2D(dfNoise, (d.xz - dfSkyMoon.xz) * 9.0 + 0.37).r;
      sky = mix(sky, vec3(0.90, 0.91, 0.86) * (0.80 + 0.22 * smoothstep(0.35, 0.65, sea)), disc);
      col = mix(col, sky, dfSkyN.x);
    }
    col = mix(col, mix(dfCloudShade, dfCloudLit, lit), c * 0.9);
  }
  col = mix(col, dfHorizon, smoothstep(0.004, -0.03, e));     // below the horizon (past the world's end): the haze
  col += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}`;

  function setup() {
    const T = N.THREE, g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    g.boundingSphere = new T.Sphere(new T.Vector3(), Infinity);
    const v3 = () => ({ value: new T.Vector3() });
    U = { dfSkyR: v3(), dfSkyU: v3(), dfSkyB: v3(), dfSkyEye: v3(), dfSkySun: v3(), dfZenith: v3(), dfHorizon: v3(), dfCloudLit: v3(),
      dfCloudShade: v3(), dfGlow: v3(), dfSkyA: { value: new T.Vector4() }, dfSkyN: { value: new T.Vector4() }, dfSkyMoon: v3(),
      dfNoise: N.material.uniforms().dfNoise };
    const mat = new T.ShaderMaterial({ name: 'DFSky', vertexShader: VERT, fragmentShader: FRAG, uniforms: U,
      depthTest: true, depthWrite: false, depthFunc: T.LessEqualDepth, side: T.DoubleSide });
    mesh = new T.Mesh(g, mat);
    mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = 9000; mesh.visible = false;   // last of the opaque things
    N.scene.add(mesh);
    // setSky(id, true) — at once, as the QA tools and a loaded save use it — sets the sky's colours at once too
    const real = setSky;
    setSky = function (id, instant) { const ok = real(id, instant); if (ok && instant) snap = true; return ok; };
  }

  // The colours of the current weather, eased toward the preset as the game's own sky is (rate 2.65 / s).
  function ease(dt) {
    const want = PAINT[SKY.id] || PAINT.highland;
    if (now.id === null || dt === null) { for (const k of KEYS) now[k] = want[k].slice(); now.cover = want.cover; now.sun = want.sun; now.id = SKY.id; return; }
    const f = 1 - Math.exp(-Math.max(0, dt) * (typeof skyEaseRate === 'function' ? skyEaseRate() : 2.65));   // M041: slow into and out of night
    for (const k of KEYS) for (let i = 0; i < 3; i++) now[k][i] += (want[k][i] - now[k][i]) * f;
    now.cover += (want.cover - now.cover) * f; now.sun += (want.sun - now.sun) * f;
  }

  // Once per frame, before the world is drawn: the sky's uniforms and the far haze of the world material.
  function update(look, sky, scene, below) {
    const W = N.material.uniforms(), V = DF_VIEW, k = V.k;
    const t = SKY.clock, dt = clock === null ? null : Math.min(0.25, Math.max(0, t - clock)); clock = t;
    ease(snap ? null : dt); snap = false;
    const outside = scene === 0 && !below && !camera.plan;
    state.on = k > 0 && outside;
    mesh.visible = state.on;
    if (k <= 0) { W.dfEye.value.set(0, 0, 0, 0); W.dfFar.value.set(1, 2, 0, 0); return; }      // off (edges apart: no 0 / 0 even where a GPU evaluates it)
    // the horizon: the preset's, drawn a quarter of the way toward the zone's own haze (the Wildwood's sky is duller)
    const f = look.fog.color, fl = (f[0] + f[1] + f[2]) / 3 || 1, h = now.horizon, hl = (h[0] + h[1] + h[2]) / 3;
    for (let i = 0; i < 3; i++) state.horizon[i] = h[i] * 0.75 + f[i] / fl * hl * 0.25;
    const zs = Math.max(1, camera.zoom / 13.4);
    W.dfEye.value.set(V.eye[0], V.eye[1], V.eye[2], 1);
    W.dfFar.value.set(V.dist + 48 * zs, V.dist + 185 * zs, k, 0);
    W.dfFarColor.value.fromArray(state.horizon);
    if (!state.on) return;
    const R = camera.right, Up = camera.up, B = camera.back, sx = camera.halfWidth * V.g, sy = camera.halfHeight * V.g;
    U.dfSkyR.value.set(R[0] * sx, R[1] * sx, R[2] * sx);
    U.dfSkyU.value.set(Up[0] * sy, Up[1] * sy, Up[2] * sy);
    U.dfSkyB.value.set(Up[0] * sy * V.shift - B[0], Up[1] * sy * V.shift - B[1], Up[2] * sy * V.shift - B[2]);
    U.dfSkyEye.value.fromArray(V.eye);
    // M041: at night the moon: low on the side its light comes from (M042: 5° up, rising — the low camera sees up to ~9°);
    // its halo is the sky's glow
    const night = Math.min(1, Math.max(0, (SKY.visual && SKY.visual.night) || 0)), sdir = look.sunDir, sl = Math.hypot(sdir[0], sdir[2]) || 1;
    const ce = Math.cos(0.087), se = Math.sin(0.087);
    U.dfSkyMoon.value.set(sdir[0] / sl * ce, se, sdir[2] / sl * ce);
    U.dfSkyN.value.set(night, t, 0, 0);
    if (night > 0) U.dfSkySun.value.set(sdir[0] + (U.dfSkyMoon.value.x - sdir[0]) * night, sdir[1] + (se - sdir[1]) * night, sdir[2] + (U.dfSkyMoon.value.z - sdir[2]) * night).normalize();
    else U.dfSkySun.value.fromArray(look.sunDir);
    U.dfZenith.value.fromArray(now.zenith); U.dfHorizon.value.fromArray(state.horizon);
    U.dfCloudLit.value.fromArray(now.lit); U.dfCloudShade.value.fromArray(now.shade); U.dfGlow.value.fromArray(now.glow);
    const wind = N.weather.wind, wl = Math.hypot(wind.x, wind.z) || 1;
    U.dfSkyA.value.set(now.cover, now.sun, t * 0.0016 * wind.x / wl, t * 0.0016 * wind.z / wl);
  }

  N.sky = { setup, update, state, PAINT, hide() { if (mesh) mesh.visible = false; } };
})();
// Dark Fall 3D — next renderer, placed assets (N110, M018, Fable input 3).
//
// The path from a Blender script to an object standing in the game ends here.
//
//   art/<name>/build_<name>.py  ->  assets/models/<name>.glb + <name>.json  ->  build.py puts both
//   into the HTML  ->  zone code places it by name  ->  this file draws it.
//
// What a zone writes (inside one of its runtime hooks; `c` is the hook's context):
//
//     if (typeof DF_ASSETS !== 'undefined') DF_ASSETS.zone(c, a => {
//       a.retire({ rect: [x0, z0, x1, z1], groups: [...], mats: /.../, collision: { max: 0.8 }, blobs: true });
//       a.place('rock_plains_a', { x: 133, z: 28 });                 // one object
//       a.cluster({ name: 'rock_plains_a', x: 140, z: 11, feet: { count: [4, 7] } });   // src/next/82-asset-scatter.js
//       a.scatter({ area: { polygon: [...] }, layers: [...] });
//     });
//
// What place() does, at once, while the world is still being built:
//   - checks the footprint against the zone's own bounds (c.heightAt throws outside, as c.box does)
//   - gives THIS copy its own scale, squash, turn, lean, tint and wear from a seed — no two alike
//   - registers its collision boxes in `solids` and its contact shade in `shadows`, the shapes the
//     game has always used (so navigation, clicks and movement need no change)
// What happens later, when the painted renderer starts and the .glb has been decoded:
//   - instanced copies per asset + level of detail + 32 m cell; cells outside the view are skipped
//   - level of detail from camera zoom (the camera is orthographic: distance does not matter)
//   - parts tagged _CANOPY / _ROOF fade through a dither while they cover a party member — since M039 only a TREE's crown
//     does that; a roof or wall with `follow` / `followParts` opens with the game's own cut-away (a hero inside the house);
//     gate spans, towers and walls stay solid
//   - DF_NEXT.material.custom gives the look, DF_NEXT.castShadow the sun shadow
//
// The sidecar table is inside this script (build.py), so collision never waits for a model.
// Old M015 art that an asset replaces is skipped where the world is packed (20-world-pack.js asks
// retired() below); its blob shadows, lights and collision follow the same list.
//
// Nothing here runs with ?renderer=legacy, without WebGL 2, or with ?assets=0: then no asset is
// placed, nothing is retired, and the world is exactly the M015 one.
const DF_ASSETS = (() => {
  'use strict';
  const N = DF_NEXT;
  const TABLE = {"aqueduct_arch_a":{"bounds":{"max":[7.0,4.332,1.389],"min":[-7.025,-0.307,-1.393],"radius":7.162},"bytes":682880,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/aqueduct_arch_a.glb","lods":[{"tris":5099,"zoom":0},{"tris":2021,"zoom":17.5},{"tris":601,"zoom":26.0}],"owner":"next","parts":[{"key":"a","kind":"opaque","nodes":["aqueduct_arch_a_LOD0","aqueduct_arch_a_LOD1","aqueduct_arch_a_LOD2"],"tag":"","texture":"albedo","tris":[5099,2021,601]}],"shadowLod":1,"sink":0.0,"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.04,"warm":0.03,"wear":[0.4,0.9]},"wear":{"color":[0.26,0.31,0.15],"strength":0.7}},"aqueduct_pier_a":{"bounds":{"max":[1.396,10.977,1.469],"min":[-1.359,-0.152,-1.477],"radius":2.032},"bytes":529576,"collision":[{"angle":0.0,"d":1.35,"h":11.0,"w":1.25,"x":0.0,"z":0.0}],"contact":[{"alpha":0.32,"rx":2.0,"rz":2.1,"x":0.0,"z":0.0}],"footprint":{"d":1.47,"w":1.4,"x":0.0,"z":0.0},"glb":"assets/models/aqueduct_pier_a.glb","lods":[{"tris":3399,"zoom":0},{"tris":1449,"zoom":17.5},{"tris":479,"zoom":26.0}],"owner":"next","parts":[{"key":"p","kind":"opaque","nodes":["aqueduct_pier_a_LOD0","aqueduct_pier_a_LOD1","aqueduct_pier_a_LOD2"],"tag":"","texture":"albedo","tris":[3399,1449,479]}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.45,"layer":"scree","r":2.4,"x":0.0,"z":0.0}],"type":"building-piece","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.04,"warm":0.03,"wear":[0.4,0.9]},"wear":{"color":[0.26,0.31,0.15],"strength":0.7}},"aqueduct_pier_b":{"bounds":{"max":[3.47,3.396,2.242],"min":[-2.385,-0.196,-3.599],"radius":4.999},"bytes":417652,"collision":[{"angle":0.0,"d":1.35,"h":4.2,"w":1.25,"x":0.0,"z":0.0}],"contact":[{"alpha":0.34,"rx":2.6,"rz":2.6,"x":0.0,"z":0.0}],"footprint":{"d":1.82,"w":1.82,"x":0.0,"z":0.0},"glb":"assets/models/aqueduct_pier_b.glb","lods":[{"tris":3200,"zoom":0},{"tris":1350,"zoom":17.5},{"tris":460,"zoom":26.0}],"owner":"next","parts":[{"key":"p","kind":"opaque","nodes":["aqueduct_pier_b_LOD0","aqueduct_pier_b_LOD1","aqueduct_pier_b_LOD2"],"tag":"","texture":"albedo","tris":[3200,1350,460]}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.7,"layer":"scree","r":3.4,"x":0.0,"z":0.0}],"type":"building-piece","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.03,"wear":[0.6,1.0]},"wear":{"color":[0.26,0.31,0.15],"strength":0.7}},"barrel_a":{"bounds":{"max":[0.351,0.957,0.326],"min":[-0.325,-0.239,-0.326],"radius":0.479},"bytes":43848,"collision":[{"angle":0.0,"d":0.32,"h":0.95,"w":0.32,"x":0.0,"z":0.0}],"contact":[{"alpha":0.35,"rx":0.5,"rz":0.5,"x":0.0,"z":0.0}],"footprint":{"d":0.35,"w":0.35,"x":0.0,"z":0.0},"glb":"assets/models/barrel_a.glb","lods":[{"tris":522,"zoom":0},{"tris":232,"zoom":17.5},{"tris":82,"zoom":26.0}],"owner":"next","parts":[{"key":"b","kind":"opaque","nodes":["barrel_a_LOD0","barrel_a_LOD1","barrel_a_LOD2"],"tag":"","texture":"albedo","tris":[520,230,80]},{"castShadow":false,"key":"water","kind":"opaque","nodes":["barrel_a_WATER_LOD0","barrel_a_WATER_LOD1","barrel_a_WATER_LOD2"],"tag":"","texture":"water","tris":[2,2,2]}],"shadowLod":1,"sink":0.0,"type":"prop","vary":{"lean":0.3,"scale":[0.94,1.06],"spin":1.0,"squash":0.04,"tint":0.06,"warm":0.05,"wear":[0.08,0.2]},"wear":{"color":[0.25,0.3,0.15],"strength":0.8}},"bench_town_a":{"bounds":{"max":[1.484,1.066,0.367],"min":[-1.467,-0.239,-0.394],"radius":1.535},"bytes":88776,"collision":[{"angle":0.0,"d":0.45,"h":1.1,"w":1.47,"x":0.0,"z":0.0}],"contact":[{"alpha":0.24,"rx":1.72,"rz":0.55,"x":0.0,"z":0.0}],"footprint":{"d":0.45,"w":1.47,"x":0.0,"z":0.0},"glb":"assets/models/bench_town_a.glb","lods":[{"tris":779,"zoom":0},{"tris":339,"zoom":17.5},{"tris":117,"zoom":26.0}],"owner":"next","parts":[{"key":"b","kind":"opaque","nodes":["bench_town_a_LOD0","bench_town_a_LOD1","bench_town_a_LOD2"],"tag":"","texture":"albedo","tris":[400,204,70]},{"key":"w","kind":"opaque","nodes":["bench_town_a_W_LOD0","bench_town_a_W_LOD1","bench_town_a_W_LOD2"],"tag":"","texture":"albedo","tris":[379,135,47]}],"shadowLod":1,"sink":0.0,"type":"prop","vary":{"lean":0.0,"scale":[0.98,1.02],"spin":0.0,"squash":0.0,"tint":0.06,"warm":0.04,"wear":[0.3,0.8]},"wear":{"color":[0.25,0.3,0.15],"strength":0.8}},"bench_town_b":{"bounds":{"max":[1.424,0.613,0.293],"min":[-1.487,-0.245,-0.292],"radius":1.516},"bytes":85432,"collision":[{"angle":0.0,"d":0.32,"h":0.6,"w":1.47,"x":0.0,"z":0.0}],"contact":[{"alpha":0.24,"rx":1.72,"rz":0.55,"x":0.0,"z":0.0}],"footprint":{"d":0.385,"w":1.47,"x":0.0,"z":0.0},"glb":"assets/models/bench_town_b.glb","lods":[{"tris":779,"zoom":0},{"tris":339,"zoom":17.5},{"tris":117,"zoom":26.0}],"owner":"next","parts":[{"key":"b","kind":"opaque","nodes":["bench_town_b_LOD0","bench_town_b_LOD1","bench_town_b_LOD2"],"tag":"","texture":"albedo","tris":[399,277,113]},{"key":"w","kind":"opaque","nodes":["bench_town_b_W_LOD0","bench_town_b_W_LOD1","bench_town_b_W_LOD2"],"tag":"","texture":"albedo","tris":[380,62,4]}],"shadowLod":1,"sink":0.0,"type":"prop","vary":{"lean":0.0,"scale":[0.98,1.02],"spin":0.0,"squash":0.0,"tint":0.06,"warm":0.04,"wear":[0.3,0.8]},"wear":{"color":[0.25,0.3,0.15],"strength":0.8}},"birch_plains_a":{"bounds":{"max":[6.389,18.232,8.649],"min":[-6.31,-0.361,-8.181],"radius":10.753},"bytes":426104,"collision":[{"angle":0.0,"d":0.3,"h":4.0,"w":0.3,"x":0.13,"z":-0.01}],"contact":[{"alpha":0.3,"rx":1.3,"rz":1.079,"x":0.1,"z":0.0}],"footprint":{"d":0.755,"w":0.91,"x":0.1,"z":0.0},"glb":"assets/models/birch_plains_a.glb","lods":[{"tris":3002,"zoom":0},{"tris":1264,"zoom":17.5},{"tris":450,"zoom":26.0}],"owner":"next","parts":[{"crown":{"drop":0.08,"flag":0.0,"height":12.5,"hue":0.07,"push":0.14,"warp":0.16},"key":"wood","kind":"opaque","nodes":["birch_plains_a_LOD0","birch_plains_a_LOD1","birch_plains_a_LOD2"],"tag":"","texture":"bark","tris":[1804,720,240],"wind":true},{"cover":[{"c":[0.1,11.58,1.74],"r":1.8},{"c":[-1.12,6.08,-2.15],"r":1.8},{"c":[-0.24,7.22,2.26],"r":1.8},{"c":[1.14,9.2,-1.14],"r":1.8},{"c":[1.31,6.21,-1.92],"r":1.8},{"c":[1.68,8.34,1.35],"r":1.8}],"crown":{"drop":0.08,"flag":0.0,"height":12.5,"hue":0.07,"push":0.14,"warp":0.16},"fadeTo":0.0,"foliage":{"mip":0.26,"shadow":0.45,"wrap":0.45},"key":"crown","kind":"cutout","nodes":["birch_plains_a_CANOPY_LOD0","birch_plains_a_CANOPY_LOD1","birch_plains_a_CANOPY_LOD2"],"opening":3.0,"rim":1.3,"sprite":true,"tag":"CANOPY","texture":"leaf","tris":[1198,544,210],"wind":true}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.6,"layer":"earth","r":0.7,"x":0.0,"z":0.0}],"type":"tree","vary":{"lean":3.0,"scale":[0.86,1.14],"spin":"any","squash":0.06,"tint":0.1,"warm":0.06,"wear":[0.1,0.9]},"wear":{"color":[0.24,0.3,0.15],"strength":0.45},"wind":{"strength":1.25}},"birch_plains_b":{"bounds":{"max":[9.622,16.532,6.393],"min":[-5.135,-0.365,-6.93],"radius":11.858},"bytes":396596,"collision":[{"angle":0.0,"d":0.3,"h":4.0,"w":0.3,"x":0.13,"z":-0.01}],"contact":[{"alpha":0.3,"rx":1.3,"rz":1.079,"x":0.1,"z":0.0}],"footprint":{"d":0.755,"w":0.91,"x":0.1,"z":0.0},"glb":"assets/models/birch_plains_b.glb","lods":[{"tris":2775,"zoom":0},{"tris":1128,"zoom":17.5},{"tris":407,"zoom":26.0}],"owner":"next","parts":[{"crown":{"drop":0.08,"flag":0.0,"height":13.6,"hue":0.07,"push":0.14,"warp":0.16},"key":"wood","kind":"opaque","nodes":["birch_plains_b_LOD0","birch_plains_b_LOD1","birch_plains_b_LOD2"],"tag":"","texture":"bark","tris":[1803,720,239],"wind":true},{"cover":[{"c":[2.3,11.25,-0.69],"r":1.8},{"c":[0.9,7.27,-0.93],"r":1.8},{"c":[0.32,10.25,1.32],"r":1.8},{"c":[2.93,9.08,0.8],"r":1.8},{"c":[0.72,9.9,-1.18],"r":1.8},{"c":[-0.37,8.39,0.64],"r":1.8}],"crown":{"drop":0.08,"flag":0.0,"height":13.6,"hue":0.07,"push":0.14,"warp":0.16},"fadeTo":0.0,"foliage":{"mip":0.26,"shadow":0.45,"wrap":0.45},"key":"crown","kind":"cutout","nodes":["birch_plains_b_CANOPY_LOD0","birch_plains_b_CANOPY_LOD1","birch_plains_b_CANOPY_LOD2"],"opening":3.0,"rim":1.3,"sprite":true,"tag":"CANOPY","texture":"leaf","tris":[972,408,168],"wind":true}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.6,"layer":"earth","r":0.7,"x":0.0,"z":0.0}],"type":"tree","vary":{"lean":3.0,"scale":[0.86,1.14],"spin":"any","squash":0.06,"tint":0.1,"warm":0.06,"wear":[0.1,0.9]},"varyAs":"birch_plains_a","wear":{"color":[0.24,0.3,0.15],"strength":0.45},"wind":{"strength":1.25}},"bramble_a":{"bounds":{"max":[1.72,1.659,1.952],"min":[-2.178,-1.739,-2.302],"radius":3.169},"bytes":28608,"castShadow":false,"collision":[],"contact":[],"detail":true,"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/bramble_a.glb","lods":[{"tris":26,"zoom":0},{"tris":14,"zoom":17.5},{"tris":6,"zoom":26.0}],"owner":"next","parts":[{"castShadow":false,"foliage":{"mip":0.28,"shadow":0.55,"wrap":0.42},"key":"leaves","kind":"cutout","nodes":["bramble_a_LOD0","bramble_a_LOD1","bramble_a_LOD2"],"sprite":true,"tag":"","texture":"leaf","tris":[26,14,6],"wind":true}],"sink":0.0,"type":"ground-cover","vary":{"lean":0.0,"scale":[0.75,1.25],"spin":"any","squash":0.2,"tint":0.12,"warm":0.08,"wear":[0,0]},"wind":{"strength":0.35}},"cliff_plains_a":{"bounds":{"max":[3.986,3.261,0.411],"min":[-4.429,-0.393,-4.404],"radius":6.246},"bytes":240096,"collision":[{"angle":0.0,"d":0.3,"h":3.6,"w":3.3,"x":0.0,"z":-0.34}],"contact":[{"alpha":0.34,"rx":4.2,"rz":0.55,"x":0.0,"z":-0.25}],"footprint":{"d":0.388,"w":3.3,"x":0.0,"z":-0.252},"glb":"assets/models/cliff_plains_a.glb","lods":[{"tris":1653,"zoom":0},{"tris":779,"zoom":17.5},{"tris":280,"zoom":26.0}],"owner":"next","parts":[{"key":"body","kind":"opaque","nodes":["cliff_plains_a_LOD0","cliff_plains_a_LOD1","cliff_plains_a_LOD2"],"tag":"","texture":"albedo","tris":[1653,779,280]}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.9,"layer":"scree","r":3.4,"x":0.0,"z":0.5}],"type":"cliff","vary":{"lean":1.5,"scale":[0.82,1.22],"spin":0.22,"squash":0.12,"tint":0.07,"warm":0.05,"wear":[0.2,0.95]},"wear":{"color":[0.33,0.38,0.18],"strength":0.86}},"column_king_a":{"bounds":{"max":[1.466,6.464,1.467],"min":[-1.467,-0.239,-1.467],"radius":2.075},"bytes":338372,"collision":[{"angle":0.0,"d":1.3,"h":6.445214777354387,"w":1.3,"x":0.0,"z":0.0}],"contact":[{"alpha":0.35,"rx":1.85,"rz":1.85,"x":0.0,"z":0.0}],"footprint":{"d":1.3,"w":1.3,"x":0.0,"z":0.0},"glb":"assets/models/column_king_a.glb","lods":[{"tris":3199,"zoom":0},{"tris":1399,"zoom":17.5},{"tris":479,"zoom":26.0}],"owner":"next","parts":[{"key":"m","kind":"opaque","nodes":["column_king_a_LOD0","column_king_a_LOD1","column_king_a_LOD2"],"tag":"","texture":"albedo","tris":[3199,1399,479]}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.2,"layer":"scree","r":2.05,"x":0.0,"z":0.0}],"type":"building-piece","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.03,"warm":0.02,"wear":[0.12,0.3]},"wear":{"color":[0.25,0.3,0.15],"strength":0.8}},"compass_square_a":{"bounds":{"max":[1.924,0.064,1.931],"min":[-1.937,-0.257,-1.931],"radius":2.735},"bytes":86268,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/compass_square_a.glb","lods":[{"tris":780,"zoom":0},{"tris":340,"zoom":17.5},{"tris":118,"zoom":26.0}],"owner":"next","parts":[{"key":"c","kind":"opaque","nodes":["compass_square_a_LOD0","compass_square_a_LOD1","compass_square_a_LOD2"],"tag":"","texture":"albedo","tris":[780,340,118]}],"shadowLod":1,"sink":0.0,"type":"prop","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.0,"warm":0.0,"wear":[0.05,0.1]},"wear":{"color":[0.25,0.3,0.15],"strength":0.8}},"fern_a":{"bounds":{"max":[1.741,1.442,1.655],"min":[-1.751,-1.522,-1.879],"radius":2.568},"bytes":26104,"castShadow":false,"collision":[],"contact":[],"detail":true,"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/fern_a.glb","lods":[{"tris":18,"zoom":0},{"tris":10,"zoom":17.5},{"tris":4,"zoom":26.0}],"owner":"next","parts":[{"castShadow":false,"foliage":{"mip":0.3,"shadow":0.9,"wrap":0.25},"key":"leaves","kind":"cutout","nodes":["fern_a_LOD0","fern_a_LOD1","fern_a_LOD2"],"sprite":true,"tag":"","texture":"leaf","tris":[18,10,4],"wind":true}],"sink":0.0,"type":"ground-cover","vary":{"lean":0.0,"scale":[0.75,1.25],"spin":"any","squash":0.2,"tint":0.12,"warm":0.08,"wear":[0,0]},"wind":{"strength":0.55}},"flowerbox_a":{"bounds":{"max":[0.627,0.218,0.301],"min":[-0.626,-0.305,-0.005],"radius":0.696},"bytes":30724,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/flowerbox_a.glb","lods":[{"tris":359,"zoom":0},{"tris":159,"zoom":17.5},{"tris":59,"zoom":26.0}],"owner":"next","parts":[{"key":"b","kind":"opaque","nodes":["flowerbox_a_LOD0","flowerbox_a_LOD1","flowerbox_a_LOD2"],"tag":"","texture":"albedo","tris":[359,159,59]}],"shadowLod":1,"sink":0.0,"type":"prop","vary":{"lean":0.0,"scale":[0.97,1.03],"spin":0.0,"squash":0.0,"tint":0.06,"warm":0.05,"wear":[0.05,0.15]},"wear":{"color":[0.25,0.3,0.15],"strength":0.8}},"flowerbox_b":{"bounds":{"max":[0.849,0.221,0.303],"min":[-0.849,-0.302,-0.0],"radius":0.902},"bytes":33960,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/flowerbox_b.glb","lods":[{"tris":359,"zoom":0},{"tris":159,"zoom":17.5},{"tris":59,"zoom":26.0}],"owner":"next","parts":[{"key":"b","kind":"opaque","nodes":["flowerbox_b_LOD0","flowerbox_b_LOD1","flowerbox_b_LOD2"],"tag":"","texture":"albedo","tris":[359,159,59]}],"shadowLod":1,"sink":0.0,"type":"prop","vary":{"lean":0.0,"scale":[0.97,1.03],"spin":0.0,"squash":0.0,"tint":0.06,"warm":0.05,"wear":[0.05,0.15]},"wear":{"color":[0.25,0.3,0.15],"strength":0.8}},"flowers_plains_a":{"bounds":{"max":[1.101,1.025,1.065],"min":[-1.275,-1.105,-1.235],"radius":1.775},"bytes":33116,"castShadow":false,"collision":[],"contact":[],"detail":true,"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/flowers_plains_a.glb","lods":[{"tris":10,"zoom":0},{"tris":6,"zoom":17.5},{"tris":2,"zoom":26.0}],"owner":"next","parts":[{"castShadow":false,"foliage":{"mip":0.3,"shadow":0.9,"wrap":0.2},"key":"flowers","kind":"cutout","nodes":["flowers_plains_a_LOD0","flowers_plains_a_LOD1","flowers_plains_a_LOD2"],"sprite":true,"tag":"","texture":"leaf","tris":[10,6,2],"wind":true}],"sink":0.0,"type":"ground-cover","vary":{"lean":0.0,"scale":[0.8,1.2],"spin":"any","squash":0.15,"tint":0.08,"warm":0.05,"wear":[0,0]},"wind":{"strength":0.8}},"fountain_crown_a":{"bounds":{"max":[2.202,3.008,2.2],"min":[-2.199,-0.241,-2.202],"radius":3.114},"bytes":543256,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/fountain_crown_a.glb","lods":[{"tris":5000,"zoom":0},{"tris":2150,"zoom":17.5},{"tris":690,"zoom":26.0}],"owner":"next","parts":[{"key":"stone","kind":"opaque","nodes":["fountain_crown_a_LOD0","fountain_crown_a_LOD1","fountain_crown_a_LOD2"],"tag":"","texture":"albedo","tris":[5000,2150,690]}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.25,"layer":"scree","r":2.7,"x":0.0,"z":0.0}],"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.0,"warm":0.0,"wear":[0.6,0.6]},"wear":{"color":[0.25,0.3,0.15],"strength":0.8}},"goods_a":{"bounds":{"max":[1.631,1.07,1.008],"min":[-1.404,-0.201,-0.809],"radius":1.918},"bytes":103884,"collision":[{"angle":0.0,"d":0.66,"h":1.1,"w":1.3,"x":0.05,"z":0.05}],"contact":[{"alpha":0.34,"rx":1.9,"rz":1.25,"x":0.05,"z":0.1}],"footprint":{"d":0.875,"w":1.33,"x":0.05,"z":0.1},"glb":"assets/models/goods_a.glb","lods":[{"tris":781,"zoom":0},{"tris":322,"zoom":17.5},{"tris":101,"zoom":26.0}],"owner":"next","parts":[{"key":"goods","kind":"opaque","nodes":["goods_a_LOD0","goods_a_LOD1","goods_a_LOD2"],"tag":"","texture":"albedo","tris":[781,322,101]}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.8,"layer":"earth","r":1.7,"x":0.0,"z":0.1}],"type":"prop","vary":{"lean":1.0,"scale":[0.95,1.06],"spin":"any","squash":0.03,"tint":0.06,"warm":0.04,"wear":[0.0,0.45]},"wear":{"color":[0.25,0.3,0.15],"strength":0.5}},"grass_plains_a":{"bounds":{"max":[1.176,1.082,1.122],"min":[-1.198,-1.162,-1.206],"radius":1.7},"bytes":37240,"castShadow":false,"collision":[],"contact":[],"detail":true,"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/grass_plains_a.glb","lods":[{"tris":18,"zoom":0},{"tris":10,"zoom":17.5},{"tris":4,"zoom":26.0}],"owner":"next","parts":[{"castShadow":false,"foliage":{"mip":0.3,"shadow":0.9,"wrap":0.2},"key":"blades","kind":"cutout","nodes":["grass_plains_a_LOD0","grass_plains_a_LOD1","grass_plains_a_LOD2"],"sprite":true,"tag":"","texture":"leaf","tris":[18,10,4],"wind":true}],"sink":0.0,"type":"ground-cover","vary":{"lean":0.0,"scale":[0.7,1.35],"spin":"any","squash":0.2,"tint":0.14,"warm":0.08,"wear":[0,0]},"wind":{"strength":0.7}},"grass_plains_b":{"bounds":{"max":[1.953,1.429,1.668],"min":[-1.861,-1.509,-1.659],"radius":2.568},"bytes":39256,"castShadow":false,"collision":[],"contact":[],"detail":true,"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/grass_plains_b.glb","lods":[{"tris":28,"zoom":0},{"tris":16,"zoom":17.5},{"tris":6,"zoom":26.0}],"owner":"next","parts":[{"castShadow":false,"foliage":{"mip":0.3,"shadow":0.9,"wrap":0.2},"key":"blades","kind":"cutout","nodes":["grass_plains_b_LOD0","grass_plains_b_LOD1","grass_plains_b_LOD2"],"sprite":true,"tag":"","texture":"leaf","tris":[28,16,6],"wind":true}],"sink":0.0,"type":"ground-cover","vary":{"lean":0.0,"scale":[0.75,1.25],"spin":"any","squash":0.22,"tint":0.12,"warm":0.09,"wear":[0,0]},"wind":{"strength":0.75}},"grass_plains_c":{"bounds":{"max":[1.851,1.811,1.851],"min":[-1.862,-1.891,-1.862],"radius":2.633},"bytes":42728,"castShadow":false,"collision":[],"contact":[],"detail":true,"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/grass_plains_c.glb","lods":[{"tris":20,"zoom":0},{"tris":12,"zoom":17.5},{"tris":4,"zoom":26.0}],"owner":"next","parts":[{"castShadow":false,"foliage":{"mip":0.3,"shadow":0.9,"wrap":0.25},"key":"leaves","kind":"cutout","nodes":["grass_plains_c_LOD0","grass_plains_c_LOD1","grass_plains_c_LOD2"],"sprite":true,"tag":"","texture":"leaf","tris":[20,12,4],"wind":true}],"sink":0.0,"type":"ground-cover","vary":{"lean":0.0,"scale":[0.75,1.25],"spin":"any","squash":0.2,"tint":0.12,"warm":0.08,"wear":[0,0]},"wind":{"strength":0.95}},"grass_plains_d":{"bounds":{"max":[1.341,0.84,0.982],"min":[-1.202,-0.92,-1.412],"radius":1.948},"bytes":29988,"castShadow":false,"collision":[],"contact":[],"detail":true,"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/grass_plains_d.glb","lods":[{"tris":28,"zoom":0},{"tris":16,"zoom":17.5},{"tris":6,"zoom":26.0}],"owner":"next","parts":[{"castShadow":false,"foliage":{"mip":0.3,"shadow":0.9,"wrap":0.25},"key":"leaves","kind":"cutout","nodes":["grass_plains_d_LOD0","grass_plains_d_LOD1","grass_plains_d_LOD2"],"sprite":true,"tag":"","texture":"leaf","tris":[28,16,6],"wind":true}],"sink":0.0,"type":"ground-cover","vary":{"lean":0.0,"scale":[0.75,1.25],"spin":"any","squash":0.2,"tint":0.12,"warm":0.08,"wear":[0,0]},"wind":{"strength":0.5}},"handcart_a":{"bounds":{"max":[1.082,1.189,0.777],"min":[-2.086,-0.272,-0.785],"radius":2.228},"bytes":109552,"collision":[{"angle":0.0,"d":0.78,"h":1.0,"w":1.25,"x":-0.3,"z":0.0}],"contact":[{"alpha":0.35,"rx":1.5,"rz":0.9,"x":-0.3,"z":0.0}],"footprint":{"d":0.78,"w":1.25,"x":-0.3,"z":0.0},"glb":"assets/models/handcart_a.glb","lods":[{"tris":780,"zoom":0},{"tris":340,"zoom":17.5},{"tris":108,"zoom":26.0}],"owner":"next","parts":[{"key":"c","kind":"opaque","nodes":["handcart_a_LOD0","handcart_a_LOD1","handcart_a_LOD2"],"tag":"","texture":"albedo","tris":[780,340,108]}],"shadowLod":1,"sink":0.0,"type":"prop","vary":{"lean":0.0,"scale":[0.97,1.03],"spin":0.3,"squash":0.0,"tint":0.05,"warm":0.04,"wear":[0.05,0.12]},"wear":{"color":[0.25,0.3,0.15],"strength":0.8}},"hawthorn_plains_a":{"bounds":{"max":[8.074,6.956,7.769],"min":[-6.725,-0.393,-7.107],"radius":11.205},"bytes":361268,"collision":[{"angle":0.0,"d":0.3,"h":4.0,"w":0.3,"x":0.22,"z":-0.06}],"contact":[{"alpha":0.3,"rx":1.5,"rz":1.2449999999999999,"x":0.1,"z":0.0}],"footprint":{"d":0.871,"w":1.05,"x":0.1,"z":0.0},"glb":"assets/models/hawthorn_plains_a.glb","lods":[{"tris":2115,"zoom":0},{"tris":894,"zoom":17.5},{"tris":385,"zoom":26.0}],"owner":"next","parts":[{"crown":{"drop":0.12,"flag":1.7,"height":5.6,"hue":0.07,"push":0.14,"warp":0.12},"key":"wood","kind":"opaque","nodes":["hawthorn_plains_a_LOD0","hawthorn_plains_a_LOD1","hawthorn_plains_a_LOD2"],"tag":"","texture":"bark","tris":[1619,640,233],"wind":true},{"cover":[{"c":[2.35,3.74,0.62],"r":1.8},{"c":[-0.65,3.42,-0.62],"r":1.8},{"c":[2.35,2.61,-1.26],"r":1.8},{"c":[0.14,3.59,0.14],"r":1.8},{"c":[1.88,3.12,0.92],"r":1.8},{"c":[-0.08,3.28,0.31],"r":1.8}],"crown":{"drop":0.12,"flag":1.7,"height":5.6,"hue":0.07,"push":0.14,"warp":0.12},"fadeTo":0.0,"foliage":{"mip":0.26,"shadow":0.55,"wrap":0.45},"key":"crown","kind":"cutout","nodes":["hawthorn_plains_a_CANOPY_LOD0","hawthorn_plains_a_CANOPY_LOD1","hawthorn_plains_a_CANOPY_LOD2"],"opening":3.0,"rim":1.3,"sprite":true,"tag":"CANOPY","texture":"leaf","tris":[496,254,152],"wind":true}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.6,"layer":"earth","r":1.0,"x":0.0,"z":0.0}],"type":"tree","vary":{"lean":3.0,"scale":[0.86,1.14],"spin":"any","squash":0.06,"tint":0.1,"warm":0.06,"wear":[0.1,0.9]},"wear":{"color":[0.24,0.29,0.15],"strength":0.9},"wind":{"strength":0.8}},"hawthorn_plains_b":{"bounds":{"max":[7.274,8.32,7.282],"min":[-9.217,-0.368,-8.916],"radius":12.824},"bytes":374424,"collision":[{"angle":0.0,"d":0.3,"h":4.0,"w":0.3,"x":0.22,"z":-0.06}],"contact":[{"alpha":0.3,"rx":1.5,"rz":1.2449999999999999,"x":0.1,"z":0.0}],"footprint":{"d":0.871,"w":1.05,"x":0.1,"z":0.0},"glb":"assets/models/hawthorn_plains_b.glb","lods":[{"tris":2120,"zoom":0},{"tris":897,"zoom":17.5},{"tris":377,"zoom":26.0}],"owner":"next","parts":[{"crown":{"drop":0.12,"flag":1.7,"height":5.0,"hue":0.07,"push":0.14,"warp":0.12},"key":"wood","kind":"opaque","nodes":["hawthorn_plains_b_LOD0","hawthorn_plains_b_LOD1","hawthorn_plains_b_LOD2"],"tag":"","texture":"bark","tris":[1610,639,249],"wind":true},{"cover":[{"c":[-0.06,3.66,0.92],"r":1.8},{"c":[-1.59,3.16,-2.81],"r":1.8},{"c":[-1.99,3.14,-0.6],"r":1.8},{"c":[0.94,3.44,-0.73],"r":1.8},{"c":[-1.11,3.58,0.32],"r":1.8},{"c":[-1.03,3.62,-2.12],"r":1.8}],"crown":{"drop":0.12,"flag":1.7,"height":5.0,"hue":0.07,"push":0.14,"warp":0.12},"fadeTo":0.0,"foliage":{"mip":0.26,"shadow":0.55,"wrap":0.45},"key":"crown","kind":"cutout","nodes":["hawthorn_plains_b_CANOPY_LOD0","hawthorn_plains_b_CANOPY_LOD1","hawthorn_plains_b_CANOPY_LOD2"],"opening":3.0,"rim":1.3,"sprite":true,"tag":"CANOPY","texture":"leaf","tris":[510,258,128],"wind":true}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.6,"layer":"earth","r":1.0,"x":0.0,"z":0.0}],"type":"tree","vary":{"lean":3.0,"scale":[0.86,1.14],"spin":"any","squash":0.06,"tint":0.1,"warm":0.06,"wear":[0.1,0.9]},"varyAs":"hawthorn_plains_a","wear":{"color":[0.24,0.29,0.15],"strength":0.9},"wind":{"strength":0.8}},"kerb_avenue_a":{"bounds":{"max":[2.553,0.08,6.333],"min":[-2.551,-0.238,-6.336],"radius":6.831},"bytes":279772,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kerb_avenue_a.glb","lods":[{"tris":3299,"zoom":0},{"tris":1399,"zoom":17.5},{"tris":479,"zoom":26.0}],"owner":"next","parts":[{"key":"k","kind":"opaque","nodes":["kerb_avenue_a_LOD0","kerb_avenue_a_LOD1","kerb_avenue_a_LOD2"],"tag":"","texture":"albedo","tris":[3299,1399,479]}],"shadowLod":1,"sink":0.0,"type":"building-piece","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.0,"warm":0.0,"wear":[0.08,0.16]},"wear":{"color":[0.25,0.3,0.15],"strength":0.8}},"kerb_square_a":{"bounds":{"max":[14.728,0.089,13.344],"min":[-14.725,-0.166,-13.332],"radius":19.874},"bytes":416384,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kerb_square_a.glb","lods":[{"tris":3300,"zoom":0},{"tris":1400,"zoom":17.5},{"tris":480,"zoom":26.0}],"owner":"next","parts":[{"key":"k","kind":"opaque","nodes":["kerb_square_a_LOD0","kerb_square_a_LOD1","kerb_square_a_LOD2"],"tag":"","texture":"albedo","tris":[3300,1400,480]}],"shadowLod":1,"sink":0.0,"type":"building-piece","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.0,"warm":0.0,"wear":[0.08,0.16]},"wear":{"color":[0.25,0.3,0.15],"strength":0.8}},"kit_fieldwall_a":{"bounds":{"max":[17.687,1.035,21.193],"min":[-8.614,-0.243,-27.488],"radius":32.687},"bytes":504828,"collision":[{"angle":-0.0,"d":0.28,"h":0.96,"w":1.65,"x":-6.65,"z":15.2},{"angle":-0.0,"d":0.28,"h":0.96,"w":2.35,"x":-0.35,"z":15.2},{"angle":-1.5708,"d":0.28,"h":0.96,"w":2.85,"x":2.0,"z":18.35},{"angle":-1.5708,"d":0.28,"h":0.96,"w":1.95,"x":-8.3,"z":17.45},{"angle":-0.0,"d":0.28,"h":0.96,"w":2.15,"x":8.65,"z":-15.9},{"angle":-0.0,"d":0.28,"h":0.96,"w":2.35,"x":15.35,"z":-15.9},{"angle":1.5708,"d":0.28,"h":0.96,"w":5.65,"x":6.5,"z":-21.85}],"contact":[],"footprint":{"d":24.35,"w":13.14,"x":4.56,"z":-3.15},"glb":"assets/models/kit_fieldwall_a.glb","lods":[{"tris":3299,"zoom":0},{"tris":1399,"zoom":17.5},{"tris":468,"zoom":26.0}],"owner":"next","parts":[{"key":"wall","kind":"opaque","nodes":["kit_fieldwall_a_LOD0","kit_fieldwall_a_LOD1","kit_fieldwall_a_LOD2"],"tag":"","texture":"albedo","tris":[3299,1399,468]}],"shadowLod":1,"sink":0.0,"type":"building-piece","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.03,"wear":[0.4,0.9]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_gardenwall_a":{"bounds":{"max":[6.536,1.138,5.765],"min":[-6.519,-0.284,-5.728],"radius":8.715},"bytes":506004,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_gardenwall_a.glb","lods":[{"tris":3299,"zoom":0},{"tris":1399,"zoom":17.5},{"tris":458,"zoom":26.0}],"owner":"next","parts":[{"key":"wall","kind":"opaque","nodes":["kit_gardenwall_a_LOD0","kit_gardenwall_a_LOD1","kit_gardenwall_a_LOD2"],"tag":"","texture":"albedo","tris":[3299,1399,458]}],"shadowLod":1,"sink":0.0,"type":"building-piece","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.03,"wear":[0.4,0.9]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_gate_a":{"bounds":{"max":[8.49,8.735,2.193],"min":[-8.501,-0.507,-1.95],"radius":8.779},"bytes":600264,"collision":[{"angle":0.0,"d":1.77,"h":8.6,"w":1.38,"x":-6.925,"z":0.0},{"angle":0.0,"d":1.77,"h":8.6,"w":1.38,"x":6.925,"z":0.0}],"contact":[{"alpha":0.34,"rx":2.28,"rz":2.67,"x":-6.925,"z":0.0},{"alpha":0.34,"rx":2.28,"rz":2.67,"x":6.925,"z":0.0}],"footprint":{"d":1.869,"w":8.521,"x":0.0,"z":0.0},"glb":"assets/models/kit_gate_a.glb","lods":[{"tris":4981,"zoom":0},{"tris":2080,"zoom":17.5},{"tris":690,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-3.7,5.4,0.0],"r":3.5},{"c":[0.0,5.4,0.0],"r":3.5},{"c":[3.7,5.4,0.0],"r":3.5}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_gate_a_ROOF_LOD0","kit_gate_a_ROOF_LOD1","kit_gate_a_ROOF_LOD2"],"opening":2.7,"rim":1.0,"tag":"ROOF","texture":"albedo","tris":[2300,962,240]},{"cover":[{"c":[-3.7,5.4,0.0],"r":3.5},{"c":[0.0,5.4,0.0],"r":3.5},{"c":[3.7,5.4,0.0],"r":3.5}],"fadeTo":0.0,"key":"top","kind":"opaque","nodes":["kit_gate_a_ROOF_TOP_LOD0","kit_gate_a_ROOF_TOP_LOD1","kit_gate_a_ROOF_TOP_LOD2"],"opening":2.7,"rim":1.0,"tag":"ROOF","texture":"albedo","tris":[1650,682,254]},{"key":"base","kind":"opaque","nodes":["kit_gate_a_LOD0","kit_gate_a_LOD1","kit_gate_a_LOD2"],"tag":"","texture":"albedo","tris":[901,306,66]},{"foliage":{"mip":0.1,"shadow":1.0,"wrap":0.0},"key":"cloth","kind":"cutout","nodes":["kit_gate_a_CLOTH_LOD0","kit_gate_a_CLOTH_LOD1","kit_gate_a_CLOTH_LOD2"],"tag":"","texture":"sheet","tris":[128,128,128],"wind":true},{"foliage":{"mip":0.05,"shadow":1.0,"wrap":0.0},"key":"grille","kind":"cutout","nodes":["kit_gate_a_GRILLE_LOD0","kit_gate_a_GRILLE_LOD1","kit_gate_a_GRILLE_LOD2"],"tag":"","texture":"sheet","tris":[2,2,2]}],"shadowLod":1,"sink":0.0,"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.03,"wear":[0.2,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86},"wind":{"strength":1.6}},"kit_housewalls_a":{"bounds":{"max":[7.466,4.436,6.481],"min":[-7.449,-0.313,-6.519],"radius":9.911},"bytes":532700,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_housewalls_a.glb","lods":[{"tris":5098,"zoom":0},{"tris":2150,"zoom":17.5},{"tris":690,"zoom":26.0}],"owner":"next","parts":[{"key":"base","kind":"opaque","nodes":["kit_housewalls_a_LOD0","kit_housewalls_a_LOD1","kit_housewalls_a_LOD2"],"tag":"","texture":"albedo","tris":[760,380,146]},{"cover":[{"c":[0.0,2.2,-6.4449999999999985],"r":2.0}],"fadeTo":0.0,"key":"wallN","kind":"opaque","nodes":["kit_housewalls_a_ROOF_LOD0","kit_housewalls_a_ROOF_LOD1","kit_housewalls_a_ROOF_LOD2"],"opening":2.5,"rim":1.0,"tag":"ROOF","texture":"albedo","tris":[1080,408,118]},{"cover":[{"c":[0.0,2.2,6.4449999999999985],"r":2.0}],"fadeTo":0.0,"key":"wallS","kind":"opaque","nodes":["kit_housewalls_a_ROOF_WALLS_LOD0","kit_housewalls_a_ROOF_WALLS_LOD1","kit_housewalls_a_ROOF_WALLS_LOD2"],"opening":2.5,"rim":1.0,"tag":"ROOF","texture":"albedo","tris":[1179,495,147]},{"cover":[{"c":[7.390000000000001,2.2,0.0],"r":2.0}],"fadeTo":0.0,"key":"wallE","kind":"opaque","nodes":["kit_housewalls_a_ROOF_WALLE_LOD0","kit_housewalls_a_ROOF_WALLE_LOD1","kit_housewalls_a_ROOF_WALLE_LOD2"],"opening":2.5,"rim":1.0,"tag":"ROOF","texture":"albedo","tris":[1039,445,135]},{"cover":[{"c":[-7.390000000000001,2.2,0.0],"r":2.0}],"fadeTo":0.0,"key":"wallW","kind":"opaque","nodes":["kit_housewalls_a_ROOF_WALLW_LOD0","kit_housewalls_a_ROOF_WALLW_LOD1","kit_housewalls_a_ROOF_WALLW_LOD2"],"opening":2.5,"rim":1.0,"tag":"ROOF","texture":"albedo","tris":[1040,422,144]}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.0,"layer":"earth","r":0.5,"x":0.0,"z":0.0}],"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.04,"warm":0.03,"wear":[0.3,0.8]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_housewalls_b":{"bounds":{"max":[6.903,3.801,6.335],"min":[-6.898,-0.294,-6.283],"radius":9.369},"bytes":537780,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_housewalls_b.glb","lods":[{"tris":5099,"zoom":0},{"tris":2149,"zoom":17.5},{"tris":689,"zoom":26.0}],"owner":"next","parts":[{"key":"base","kind":"opaque","nodes":["kit_housewalls_b_LOD0","kit_housewalls_b_LOD1","kit_housewalls_b_LOD2"],"tag":"","texture":"albedo","tris":[760,496,174]},{"cover":[{"c":[0.0,2.2,-6.174999999999997],"r":2.0}],"fadeTo":0.0,"key":"wallN","kind":"opaque","nodes":["kit_housewalls_b_ROOF_LOD0","kit_housewalls_b_ROOF_LOD1","kit_housewalls_b_ROOF_LOD2"],"opening":2.5,"rim":1.0,"tag":"ROOF","texture":"albedo","tris":[1080,456,148]},{"cover":[{"c":[0.0,2.2,6.174999999999997],"r":2.0}],"fadeTo":0.0,"key":"wallS","kind":"opaque","nodes":["kit_housewalls_b_ROOF_WALLS_LOD0","kit_housewalls_b_ROOF_WALLS_LOD1","kit_housewalls_b_ROOF_WALLS_LOD2"],"opening":2.5,"rim":1.0,"tag":"ROOF","texture":"albedo","tris":[1180,418,124]},{"cover":[{"c":[6.769999999999996,2.2,0.0],"r":2.0}],"fadeTo":0.0,"key":"wallE","kind":"opaque","nodes":["kit_housewalls_b_ROOF_WALLE_LOD0","kit_housewalls_b_ROOF_WALLE_LOD1","kit_housewalls_b_ROOF_WALLE_LOD2"],"opening":2.5,"rim":1.0,"tag":"ROOF","texture":"albedo","tris":[1040,394,122]},{"cover":[{"c":[-6.769999999999996,2.2,0.0],"r":2.0}],"fadeTo":0.0,"key":"wallW","kind":"opaque","nodes":["kit_housewalls_b_ROOF_WALLW_LOD0","kit_housewalls_b_ROOF_WALLW_LOD1","kit_housewalls_b_ROOF_WALLW_LOD2"],"opening":2.5,"rim":1.0,"tag":"ROOF","texture":"albedo","tris":[1039,385,121]}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.0,"layer":"earth","r":0.5,"x":0.0,"z":0.0}],"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.04,"warm":0.03,"wear":[0.3,0.8]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_roof_a":{"bounds":{"max":[7.759,5.364,6.862],"min":[-7.757,-0.359,-6.856],"radius":10.358},"bytes":611772,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_roof_a.glb","lods":[{"tris":5165,"zoom":0},{"tris":2100,"zoom":17.5},{"tris":679,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-2.2199999999999998,2.4,0.0],"r":7.0},{"c":[0.0,2.4,0.0],"r":7.0},{"c":[2.2199999999999998,2.4,0.0],"r":7.0}],"fadeTo":0.0,"key":"roof","kind":"opaque","nodes":["kit_roof_a_ROOF_LOD0","kit_roof_a_ROOF_LOD1","kit_roof_a_ROOF_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2300,884,264]},{"cover":[{"c":[-2.2199999999999998,2.4,0.0],"r":7.0},{"c":[0.0,2.4,0.0],"r":7.0},{"c":[2.2199999999999998,2.4,0.0],"r":7.0}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_roof_a_ROOF_WALL_LOD0","kit_roof_a_ROOF_WALL_LOD1","kit_roof_a_ROOF_WALL_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2865,1216,415]}],"shadowLod":1,"sink":0.0,"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.04,"wear":[0.35,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_roof_b":{"bounds":{"max":[7.118,5.998,6.516],"min":[-7.12,-0.355,-6.515],"radius":9.651},"bytes":587920,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_roof_b.glb","lods":[{"tris":5145,"zoom":0},{"tris":2099,"zoom":17.5},{"tris":678,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-1.9800000000000004,2.4,0.0],"r":6.699999999999999},{"c":[0.0,2.4,0.0],"r":6.699999999999999},{"c":[1.9800000000000004,2.4,0.0],"r":6.699999999999999}],"fadeTo":0.0,"key":"roof","kind":"opaque","nodes":["kit_roof_b_ROOF_LOD0","kit_roof_b_ROOF_LOD1","kit_roof_b_ROOF_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2299,849,275]},{"cover":[{"c":[-1.9800000000000004,2.4,0.0],"r":6.699999999999999},{"c":[0.0,2.4,0.0],"r":6.699999999999999},{"c":[1.9800000000000004,2.4,0.0],"r":6.699999999999999}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_roof_b_ROOF_WALL_LOD0","kit_roof_b_ROOF_WALL_LOD1","kit_roof_b_ROOF_WALL_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2846,1250,403]}],"shadowLod":1,"sink":0.0,"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.04,"wear":[0.35,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_roof_c":{"bounds":{"max":[9.256,5.89,7.721],"min":[-9.253,-0.363,-7.718],"radius":12.054},"bytes":589820,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_roof_c.glb","lods":[{"tris":5145,"zoom":0},{"tris":2100,"zoom":17.5},{"tris":679,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-2.724000000000001,2.4,0.0],"r":7.869999999999999},{"c":[0.0,2.4,0.0],"r":7.869999999999999},{"c":[2.724000000000001,2.4,0.0],"r":7.869999999999999}],"fadeTo":0.0,"key":"roof","kind":"opaque","nodes":["kit_roof_c_ROOF_LOD0","kit_roof_c_ROOF_LOD1","kit_roof_c_ROOF_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2300,776,192]},{"cover":[{"c":[-2.724000000000001,2.4,0.0],"r":7.869999999999999},{"c":[0.0,2.4,0.0],"r":7.869999999999999},{"c":[2.724000000000001,2.4,0.0],"r":7.869999999999999}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_roof_c_ROOF_WALL_LOD0","kit_roof_c_ROOF_WALL_LOD1","kit_roof_c_ROOF_WALL_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2845,1324,487]}],"shadowLod":1,"sink":0.0,"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.04,"wear":[0.35,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_roof_d":{"bounds":{"max":[9.693,5.368,4.468],"min":[-9.696,-0.38,-4.475],"radius":10.678},"bytes":580216,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_roof_d.glb","lods":[{"tris":5081,"zoom":0},{"tris":2100,"zoom":17.5},{"tris":679,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-5.684,2.4,0.0],"r":4.609999999999999},{"c":[0.0,2.4,0.0],"r":4.609999999999999},{"c":[5.684,2.4,0.0],"r":4.609999999999999}],"fadeTo":0.0,"key":"roof","kind":"opaque","nodes":["kit_roof_d_ROOF_LOD0","kit_roof_d_ROOF_LOD1","kit_roof_d_ROOF_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2299,891,299]},{"cover":[{"c":[-5.684,2.4,0.0],"r":4.609999999999999},{"c":[0.0,2.4,0.0],"r":4.609999999999999},{"c":[5.684,2.4,0.0],"r":4.609999999999999}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_roof_d_ROOF_WALL_LOD0","kit_roof_d_ROOF_WALL_LOD1","kit_roof_d_ROOF_WALL_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2782,1209,380]}],"shadowLod":1,"sink":0.0,"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.04,"wear":[0.35,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_roof_e":{"bounds":{"max":[5.769,3.733,6.11],"min":[-5.763,-0.347,-6.115],"radius":8.407},"bytes":518780,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_roof_e.glb","lods":[{"tris":5021,"zoom":0},{"tris":2099,"zoom":17.5},{"tris":680,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-1.2160000000000004,2.4,0.0],"r":6.319999999999999},{"c":[0.0,2.4,0.0],"r":6.319999999999999},{"c":[1.2160000000000004,2.4,0.0],"r":6.319999999999999}],"fadeTo":0.0,"key":"roof","kind":"opaque","nodes":["kit_roof_e_ROOF_LOD0","kit_roof_e_ROOF_LOD1","kit_roof_e_ROOF_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2300,1180,360]},{"cover":[{"c":[-1.2160000000000004,2.4,0.0],"r":6.319999999999999},{"c":[0.0,2.4,0.0],"r":6.319999999999999},{"c":[1.2160000000000004,2.4,0.0],"r":6.319999999999999}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_roof_e_ROOF_WALL_LOD0","kit_roof_e_ROOF_WALL_LOD1","kit_roof_e_ROOF_WALL_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2721,919,320]}],"shadowLod":1,"sink":0.0,"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.04,"wear":[0.35,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_roof_f":{"bounds":{"max":[9.252,5.651,7.926],"min":[-9.251,-0.364,-7.928],"radius":12.184},"bytes":592144,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_roof_f.glb","lods":[{"tris":5106,"zoom":0},{"tris":2099,"zoom":17.5},{"tris":680,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-2.560000000000001,2.4,0.0],"r":8.075},{"c":[0.0,2.4,0.0],"r":8.075},{"c":[2.560000000000001,2.4,0.0],"r":8.075}],"fadeTo":0.0,"key":"roof","kind":"opaque","nodes":["kit_roof_f_ROOF_LOD0","kit_roof_f_ROOF_LOD1","kit_roof_f_ROOF_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2300,842,238]},{"cover":[{"c":[-2.560000000000001,2.4,0.0],"r":8.075},{"c":[0.0,2.4,0.0],"r":8.075},{"c":[2.560000000000001,2.4,0.0],"r":8.075}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_roof_f_ROOF_WALL_LOD0","kit_roof_f_ROOF_WALL_LOD1","kit_roof_f_ROOF_WALL_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2806,1257,442]}],"shadowLod":1,"sink":0.0,"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.04,"wear":[0.35,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_roof_g":{"bounds":{"max":[9.05,5.742,8.035],"min":[-9.05,-0.372,-8.035],"radius":12.102},"bytes":582856,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_roof_g.glb","lods":[{"tris":5091,"zoom":0},{"tris":2100,"zoom":17.5},{"tris":679,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-2.316,2.4,0.0],"r":8.18},{"c":[0.0,2.4,0.0],"r":8.18},{"c":[2.316,2.4,0.0],"r":8.18}],"fadeTo":0.0,"key":"roof","kind":"opaque","nodes":["kit_roof_g_ROOF_LOD0","kit_roof_g_ROOF_LOD1","kit_roof_g_ROOF_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2299,819,241]},{"cover":[{"c":[-2.316,2.4,0.0],"r":8.18},{"c":[0.0,2.4,0.0],"r":8.18},{"c":[2.316,2.4,0.0],"r":8.18}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_roof_g_ROOF_WALL_LOD0","kit_roof_g_ROOF_WALL_LOD1","kit_roof_g_ROOF_WALL_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2792,1281,438]}],"shadowLod":1,"sink":0.0,"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.04,"wear":[0.35,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_roof_h":{"bounds":{"max":[9.409,6.079,7.864],"min":[-9.408,-0.378,-7.865],"radius":12.263},"bytes":619704,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_roof_h.glb","lods":[{"tris":5120,"zoom":0},{"tris":2099,"zoom":17.5},{"tris":679,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-2.7360000000000007,2.4,0.0],"r":8.015},{"c":[0.0,2.4,0.0],"r":8.015},{"c":[2.7360000000000007,2.4,0.0],"r":8.015}],"fadeTo":0.0,"key":"roof","kind":"opaque","nodes":["kit_roof_h_ROOF_LOD0","kit_roof_h_ROOF_LOD1","kit_roof_h_ROOF_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2300,770,188]},{"cover":[{"c":[-2.7360000000000007,2.4,0.0],"r":8.015},{"c":[0.0,2.4,0.0],"r":8.015},{"c":[2.7360000000000007,2.4,0.0],"r":8.015}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_roof_h_ROOF_WALL_LOD0","kit_roof_h_ROOF_WALL_LOD1","kit_roof_h_ROOF_WALL_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2820,1329,491]}],"shadowLod":1,"sink":0.0,"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.04,"wear":[0.35,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_roof_i":{"bounds":{"max":[9.301,6.178,7.976],"min":[-9.301,-0.361,-7.976],"radius":12.253},"bytes":596540,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_roof_i.glb","lods":[{"tris":5096,"zoom":0},{"tris":2099,"zoom":17.5},{"tris":680,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-2.560000000000001,2.4,0.0],"r":8.12},{"c":[0.0,2.4,0.0],"r":8.12},{"c":[2.560000000000001,2.4,0.0],"r":8.12}],"fadeTo":0.0,"key":"roof","kind":"opaque","nodes":["kit_roof_i_ROOF_LOD0","kit_roof_i_ROOF_LOD1","kit_roof_i_ROOF_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2299,781,191]},{"cover":[{"c":[-2.560000000000001,2.4,0.0],"r":8.12},{"c":[0.0,2.4,0.0],"r":8.12},{"c":[2.560000000000001,2.4,0.0],"r":8.12}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_roof_i_ROOF_WALL_LOD0","kit_roof_i_ROOF_WALL_LOD1","kit_roof_i_ROOF_WALL_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2797,1318,489]}],"shadowLod":1,"sink":0.0,"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.04,"wear":[0.35,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_roof_j":{"bounds":{"max":[8.701,5.06,6.131],"min":[-8.703,-0.354,-6.127],"radius":10.646},"bytes":567112,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_roof_j.glb","lods":[{"tris":5071,"zoom":0},{"tris":2099,"zoom":17.5},{"tris":679,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-3.56,2.4,0.0],"r":6.2749999999999995},{"c":[0.0,2.4,0.0],"r":6.2749999999999995},{"c":[3.56,2.4,0.0],"r":6.2749999999999995}],"fadeTo":0.0,"key":"roof","kind":"opaque","nodes":["kit_roof_j_ROOF_LOD0","kit_roof_j_ROOF_LOD1","kit_roof_j_ROOF_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2300,878,260]},{"cover":[{"c":[-3.56,2.4,0.0],"r":6.2749999999999995},{"c":[0.0,2.4,0.0],"r":6.2749999999999995},{"c":[3.56,2.4,0.0],"r":6.2749999999999995}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_roof_j_ROOF_WALL_LOD0","kit_roof_j_ROOF_WALL_LOD1","kit_roof_j_ROOF_WALL_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2771,1221,419]}],"shadowLod":1,"sink":0.0,"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.04,"wear":[0.35,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_roof_k":{"bounds":{"max":[5.753,1.841,3.525],"min":[-5.756,-0.347,-3.515],"radius":6.75},"bytes":485468,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_roof_k.glb","lods":[{"tris":5019,"zoom":0},{"tris":2100,"zoom":17.5},{"tris":680,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-3.2920000000000003,2.4,0.0],"r":4.6},{"c":[0.0,2.4,0.0],"r":4.6},{"c":[3.2920000000000003,2.4,0.0],"r":4.6}],"fadeTo":0.0,"key":"roof","kind":"opaque","nodes":["kit_roof_k_ROOF_LOD0","kit_roof_k_ROOF_LOD1","kit_roof_k_ROOF_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2300,1336,418]},{"cover":[{"c":[-3.2920000000000003,2.4,0.0],"r":4.6},{"c":[0.0,2.4,0.0],"r":4.6},{"c":[3.2920000000000003,2.4,0.0],"r":4.6}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_roof_k_ROOF_WALL_LOD0","kit_roof_k_ROOF_WALL_LOD1","kit_roof_k_ROOF_WALL_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2719,764,262]}],"shadowLod":1,"sink":0.0,"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.04,"wear":[0.35,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_roof_l":{"bounds":{"max":[8.918,5.53,7.815],"min":[-8.918,-0.367,-7.814],"radius":11.857},"bytes":619172,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_roof_l.glb","lods":[{"tris":5102,"zoom":0},{"tris":2099,"zoom":17.5},{"tris":679,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-2.3880000000000003,2.4,0.0],"r":7.96},{"c":[0.0,2.4,0.0],"r":7.96},{"c":[2.3880000000000003,2.4,0.0],"r":7.96}],"fadeTo":0.0,"key":"roof","kind":"opaque","nodes":["kit_roof_l_ROOF_LOD0","kit_roof_l_ROOF_LOD1","kit_roof_l_ROOF_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2299,825,225]},{"cover":[{"c":[-2.3880000000000003,2.4,0.0],"r":7.96},{"c":[0.0,2.4,0.0],"r":7.96},{"c":[2.3880000000000003,2.4,0.0],"r":7.96}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_roof_l_ROOF_WALL_LOD0","kit_roof_l_ROOF_WALL_LOD1","kit_roof_l_ROOF_WALL_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2803,1274,454]}],"shadowLod":1,"sink":0.0,"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.04,"wear":[0.35,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_roof_m":{"bounds":{"max":[9.72,6.278,8.187],"min":[-9.718,-0.369,-8.195],"radius":12.714},"bytes":597640,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_roof_m.glb","lods":[{"tris":5078,"zoom":0},{"tris":2099,"zoom":17.5},{"tris":679,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-2.724,2.4,0.0],"r":8.335},{"c":[0.0,2.4,0.0],"r":8.335},{"c":[2.724,2.4,0.0],"r":8.335}],"fadeTo":0.0,"key":"roof","kind":"opaque","nodes":["kit_roof_m_ROOF_LOD0","kit_roof_m_ROOF_LOD1","kit_roof_m_ROOF_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2300,780,198]},{"cover":[{"c":[-2.724,2.4,0.0],"r":8.335},{"c":[0.0,2.4,0.0],"r":8.335},{"c":[2.724,2.4,0.0],"r":8.335}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_roof_m_ROOF_WALL_LOD0","kit_roof_m_ROOF_WALL_LOD1","kit_roof_m_ROOF_WALL_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2778,1319,481]}],"shadowLod":1,"sink":0.0,"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.04,"wear":[0.35,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_roof_n":{"bounds":{"max":[12.581,6.294,8.699],"min":[-12.566,-0.36,-8.701],"radius":15.297},"bytes":626768,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_roof_n.glb","lods":[{"tris":5095,"zoom":0},{"tris":2100,"zoom":17.5},{"tris":679,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-4.596,2.4,0.0],"r":8.85},{"c":[0.0,2.4,0.0],"r":8.85},{"c":[4.596,2.4,0.0],"r":8.85}],"fadeTo":0.0,"key":"roof","kind":"opaque","nodes":["kit_roof_n_ROOF_LOD0","kit_roof_n_ROOF_LOD1","kit_roof_n_ROOF_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2300,754,172]},{"cover":[{"c":[-4.596,2.4,0.0],"r":8.85},{"c":[0.0,2.4,0.0],"r":8.85},{"c":[4.596,2.4,0.0],"r":8.85}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_roof_n_ROOF_WALL_LOD0","kit_roof_n_ROOF_WALL_LOD1","kit_roof_n_ROOF_WALL_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2795,1346,507]}],"shadowLod":1,"sink":0.0,"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.04,"wear":[0.35,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_roof_o":{"bounds":{"max":[8.409,5.352,7.847],"min":[-8.4,-0.39,-7.849],"radius":11.503},"bytes":583224,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_roof_o.glb","lods":[{"tris":5100,"zoom":0},{"tris":2099,"zoom":17.5},{"tris":680,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-1.9440000000000004,2.4,0.0],"r":7.994999999999999},{"c":[0.0,2.4,0.0],"r":7.994999999999999},{"c":[1.9440000000000004,2.4,0.0],"r":7.994999999999999}],"fadeTo":0.0,"key":"roof","kind":"opaque","nodes":["kit_roof_o_ROOF_LOD0","kit_roof_o_ROOF_LOD1","kit_roof_o_ROOF_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2300,868,276]},{"cover":[{"c":[-1.9440000000000004,2.4,0.0],"r":7.994999999999999},{"c":[0.0,2.4,0.0],"r":7.994999999999999},{"c":[1.9440000000000004,2.4,0.0],"r":7.994999999999999}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_roof_o_ROOF_WALL_LOD0","kit_roof_o_ROOF_WALL_LOD1","kit_roof_o_ROOF_WALL_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2800,1231,404]}],"shadowLod":1,"sink":0.0,"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.04,"wear":[0.35,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_roof_p":{"bounds":{"max":[13.179,5.984,8.131],"min":[-13.152,-0.435,-8.123],"radius":15.486},"bytes":638792,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_roof_p.glb","lods":[{"tris":5180,"zoom":0},{"tris":2100,"zoom":17.5},{"tris":679,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-5.524,2.4,0.0],"r":8.27},{"c":[0.0,2.4,0.0],"r":8.27},{"c":[5.524,2.4,0.0],"r":8.27}],"fadeTo":0.0,"key":"roof","kind":"opaque","nodes":["kit_roof_p_ROOF_LOD0","kit_roof_p_ROOF_LOD1","kit_roof_p_ROOF_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2300,736,170]},{"cover":[{"c":[-5.524,2.4,0.0],"r":8.27},{"c":[0.0,2.4,0.0],"r":8.27},{"c":[5.524,2.4,0.0],"r":8.27}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_roof_p_ROOF_WALL_LOD0","kit_roof_p_ROOF_WALL_LOD1","kit_roof_p_ROOF_WALL_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2880,1364,509]}],"shadowLod":1,"sink":0.0,"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.04,"wear":[0.35,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_roof_q":{"bounds":{"max":[7.362,5.062,6.646],"min":[-7.365,-0.367,-6.644],"radius":9.921},"bytes":582628,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_roof_q.glb","lods":[{"tris":5066,"zoom":0},{"tris":2099,"zoom":17.5},{"tris":680,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-2.0800000000000005,2.4,0.0],"r":6.784999999999999},{"c":[0.0,2.4,0.0],"r":6.784999999999999},{"c":[2.0800000000000005,2.4,0.0],"r":6.784999999999999}],"fadeTo":0.0,"key":"roof","kind":"opaque","nodes":["kit_roof_q_ROOF_LOD0","kit_roof_q_ROOF_LOD1","kit_roof_q_ROOF_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2299,889,297]},{"cover":[{"c":[-2.0800000000000005,2.4,0.0],"r":6.784999999999999},{"c":[0.0,2.4,0.0],"r":6.784999999999999},{"c":[2.0800000000000005,2.4,0.0],"r":6.784999999999999}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_roof_q_ROOF_WALL_LOD0","kit_roof_q_ROOF_WALL_LOD1","kit_roof_q_ROOF_WALL_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2767,1210,383]}],"shadowLod":1,"sink":0.0,"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.04,"wear":[0.35,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_roof_r":{"bounds":{"max":[7.362,4.793,6.436],"min":[-7.376,-0.374,-6.446],"radius":9.796},"bytes":586644,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/kit_roof_r.glb","lods":[{"tris":5062,"zoom":0},{"tris":2100,"zoom":17.5},{"tris":680,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-2.2399999999999998,2.4,0.0],"r":6.585},{"c":[0.0,2.4,0.0],"r":6.585},{"c":[2.2399999999999998,2.4,0.0],"r":6.585}],"fadeTo":0.0,"key":"roof","kind":"opaque","nodes":["kit_roof_r_ROOF_LOD0","kit_roof_r_ROOF_LOD1","kit_roof_r_ROOF_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2299,919,287]},{"cover":[{"c":[-2.2399999999999998,2.4,0.0],"r":6.585},{"c":[0.0,2.4,0.0],"r":6.585},{"c":[2.2399999999999998,2.4,0.0],"r":6.585}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_roof_r_ROOF_WALL_LOD0","kit_roof_r_ROOF_WALL_LOD1","kit_roof_r_ROOF_WALL_LOD2"],"opening":3.0,"rim":1.1,"tag":"ROOF","texture":"albedo","tris":[2763,1181,393]}],"shadowLod":1,"sink":0.0,"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.04,"wear":[0.35,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86}},"kit_tower_a":{"bounds":{"max":[2.2,12.516,3.33],"min":[-3.474,-0.354,-2.658],"radius":4.812},"bytes":471824,"collision":[{"angle":0.0,"d":2.4,"h":9.62,"w":1.82,"x":0.0,"z":0.0}],"contact":[{"alpha":0.36,"rx":2.8200000000000003,"rz":3.4,"x":0.0,"z":0.0}],"footprint":{"d":2.4,"w":1.974,"x":0.0,"z":0.0},"glb":"assets/models/kit_tower_a.glb","lods":[{"tris":3353,"zoom":0},{"tris":1476,"zoom":17.5},{"tris":476,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[0.0,3.4,0.0],"r":3.3},{"c":[0.0,6.8,0.0],"r":3.4}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_tower_a_ROOF_LOD0","kit_tower_a_ROOF_LOD1","kit_tower_a_ROOF_LOD2"],"opening":2.4,"rim":0.9,"tag":"ROOF","texture":"albedo","tris":[1800,646,140]},{"cover":[{"c":[0.0,3.4,0.0],"r":3.3},{"c":[0.0,6.8,0.0],"r":3.4}],"fadeTo":0.0,"key":"top","kind":"opaque","nodes":["kit_tower_a_ROOF_TOP_LOD0","kit_tower_a_ROOF_TOP_LOD1","kit_tower_a_ROOF_TOP_LOD2"],"opening":2.4,"rim":0.9,"tag":"ROOF","texture":"albedo","tris":[929,525,179]},{"key":"base","kind":"opaque","nodes":["kit_tower_a_LOD0","kit_tower_a_LOD1","kit_tower_a_LOD2"],"tag":"","texture":"albedo","tris":[518,199,51]},{"foliage":{"mip":0.1,"shadow":1.0,"wrap":0.0},"key":"cloth","kind":"cutout","nodes":["kit_tower_a_CLOTH_LOD0","kit_tower_a_CLOTH_LOD1","kit_tower_a_CLOTH_LOD2"],"tag":"","texture":"sheet","tris":[106,106,106],"wind":true}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.7,"layer":"earth","r":3.5,"x":0.0,"z":0.0}],"type":"building-piece","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.03,"wear":[0.2,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86},"wind":{"strength":1.6}},"kit_tower_b":{"bounds":{"max":[2.239,12.269,2.813],"min":[-2.237,-0.355,-2.818],"radius":3.599},"bytes":443620,"collision":[{"angle":0.0,"d":2.4,"h":12.0,"w":1.82,"x":0.0,"z":0.0}],"contact":[{"alpha":0.36,"rx":2.8200000000000003,"rz":3.4,"x":0.0,"z":0.0}],"footprint":{"d":2.4,"w":1.974,"x":0.0,"z":0.0},"glb":"assets/models/kit_tower_b.glb","lods":[{"tris":3362,"zoom":0},{"tris":1497,"zoom":17.5},{"tris":498,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[0.0,3.4,0.0],"r":3.3},{"c":[0.0,6.8,0.0],"r":3.4}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_tower_b_ROOF_LOD0","kit_tower_b_ROOF_LOD1","kit_tower_b_ROOF_LOD2"],"opening":2.4,"rim":0.9,"tag":"ROOF","texture":"albedo","tris":[2719,1139,315]},{"key":"base","kind":"opaque","nodes":["kit_tower_b_LOD0","kit_tower_b_LOD1","kit_tower_b_LOD2"],"tag":"","texture":"albedo","tris":[515,230,55]},{"foliage":{"mip":0.1,"shadow":1.0,"wrap":0.0},"key":"cloth","kind":"cutout","nodes":["kit_tower_b_CLOTH_LOD0","kit_tower_b_CLOTH_LOD1","kit_tower_b_CLOTH_LOD2"],"tag":"","texture":"sheet","tris":[128,128,128],"wind":true}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.7,"layer":"earth","r":3.5,"x":0.0,"z":0.0}],"type":"building-piece","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.03,"wear":[0.2,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86},"wind":{"strength":1.6}},"kit_wall_a":{"bounds":{"max":[4.093,4.929,0.989],"min":[-3.988,-0.348,-0.721],"radius":4.211},"bytes":359772,"collision":[{"angle":0.0,"d":0.62,"h":4.8,"w":4.0,"x":0.0,"z":0.0}],"contact":[{"alpha":0.32,"rx":4.3,"rz":1.35,"x":0.0,"z":0.0}],"footprint":{"d":0.945,"w":4.0,"x":0.0,"z":0.0},"glb":"assets/models/kit_wall_a.glb","lods":[{"tris":2555,"zoom":0},{"tris":1049,"zoom":17.5},{"tris":379,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-3.0,2.7,0.0],"r":2.7},{"c":[-1.0,2.7,0.0],"r":2.7},{"c":[1.0,2.7,0.0],"r":2.7},{"c":[3.0,2.7,0.0],"r":2.7}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_wall_a_ROOF_LOD0","kit_wall_a_ROOF_LOD1","kit_wall_a_ROOF_LOD2"],"opening":2.2,"rim":0.8,"tag":"ROOF","texture":"albedo","tris":[2049,829,307]},{"key":"base","kind":"opaque","nodes":["kit_wall_a_LOD0","kit_wall_a_LOD1","kit_wall_a_LOD2"],"tag":"","texture":"albedo","tris":[506,220,72]}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.5,"layer":"scree","r":1.5,"x":0.0,"z":0.9}],"type":"building-piece","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.03,"wear":[0.2,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86},"wind":{"strength":1.0}},"kit_wall_b":{"bounds":{"max":[4.056,4.921,1.853],"min":[-4.309,-0.595,-1.454],"radius":4.69},"bytes":418268,"collision":[{"angle":0.0,"d":0.62,"h":4.8,"w":4.0,"x":0.0,"z":0.0}],"contact":[{"alpha":0.32,"rx":4.3,"rz":1.35,"x":0.0,"z":0.0}],"footprint":{"d":0.945,"w":4.0,"x":0.0,"z":0.0},"glb":"assets/models/kit_wall_b.glb","lods":[{"tris":2652,"zoom":0},{"tris":1102,"zoom":17.5},{"tris":403,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-3.0,2.7,0.0],"r":2.7},{"c":[-1.0,2.7,0.0],"r":2.7},{"c":[1.0,2.7,0.0],"r":2.7},{"c":[3.0,2.7,0.0],"r":2.7}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["kit_wall_b_ROOF_LOD0","kit_wall_b_ROOF_LOD1","kit_wall_b_ROOF_LOD2"],"opening":2.2,"rim":0.8,"tag":"ROOF","texture":"albedo","tris":[2050,826,304]},{"key":"base","kind":"opaque","nodes":["kit_wall_b_LOD0","kit_wall_b_LOD1","kit_wall_b_LOD2"],"tag":"","texture":"albedo","tris":[510,224,75]},{"castShadow":false,"foliage":{"mip":0.26,"shadow":0.8,"wrap":0.35},"key":"ivy","kind":"cutout","nodes":["kit_wall_b_IVY_LOD0","kit_wall_b_IVY_LOD1","kit_wall_b_IVY_LOD2"],"sprite":true,"tag":"","texture":"sheet","tris":[92,52,24],"wind":true}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.5,"layer":"scree","r":1.5,"x":0.0,"z":0.9}],"type":"building-piece","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.05,"warm":0.03,"wear":[0.2,0.85]},"wear":{"color":[0.25,0.3,0.15],"strength":0.86},"wind":{"strength":1.0}},"lantern_post_a":{"bounds":{"max":[1.004,3.352,0.426],"min":[-0.343,-0.341,-0.329],"radius":1.09},"bytes":61128,"collision":[{"angle":0.0,"d":0.17,"h":3.2,"w":0.17,"x":0.0,"z":0.0}],"contact":[{"alpha":0.34,"rx":0.75,"rz":0.62,"x":0.05,"z":0.0}],"footprint":{"d":0.434,"w":0.525,"x":0.05,"z":0.0},"glb":"assets/models/lantern_post_a.glb","lights":[{"color":[1.0,0.66,0.32],"flicker":0.3,"halo":0.85,"k":0.66,"r":6.6,"x":0.85,"y":2.63,"z":-0.03}],"lods":[{"tris":657,"zoom":0},{"tris":308,"zoom":17.5},{"tris":111,"zoom":26.0}],"owner":"next","parts":[{"key":"post","kind":"opaque","nodes":["lantern_post_a_LOD0","lantern_post_a_LOD1","lantern_post_a_LOD2"],"tag":"","texture":"albedo","tris":[645,296,99]},{"castShadow":false,"emissive":true,"key":"glow","kind":"opaque","nodes":["lantern_post_a_GLOW_LOD0","lantern_post_a_GLOW_LOD1","lantern_post_a_GLOW_LOD2"],"tag":"","texture":"glow","tris":[12,12,12]}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.9,"layer":"earth","r":0.85,"x":0.0,"z":0.0}],"type":"prop","vary":{"lean":2.5,"scale":[0.95,1.06],"spin":0.5,"squash":0.02,"tint":0.06,"warm":0.04,"wear":[0.2,0.8]},"wear":{"color":[0.25,0.3,0.15],"strength":0.6}},"lantern_town_a":{"bounds":{"max":[0.276,3.144,0.355],"min":[-0.306,-0.239,-0.331],"radius":0.469},"bytes":66704,"collision":[{"angle":0.0,"d":0.22,"h":3.0,"w":0.22,"x":0.0,"z":0.0}],"contact":[{"alpha":0.3,"rx":0.55,"rz":0.5,"x":0.0,"z":0.0}],"footprint":{"d":0.35,"w":0.385,"x":0.0,"z":0.0},"glb":"assets/models/lantern_town_a.glb","lights":[{"color":[1.0,0.66,0.32],"flicker":0.22,"halo":0.89,"k":0.64,"r":6.4,"x":0.0,"y":2.52,"z":0.0}],"lods":[{"tris":631,"zoom":0},{"tris":301,"zoom":17.5},{"tris":111,"zoom":26.0}],"owner":"next","parts":[{"key":"p","kind":"opaque","nodes":["lantern_town_a_LOD0","lantern_town_a_LOD1","lantern_town_a_LOD2"],"tag":"","texture":"albedo","tris":[619,289,99]},{"castShadow":false,"emissive":true,"key":"glow","kind":"opaque","nodes":["lantern_town_a_GLOW_LOD0","lantern_town_a_GLOW_LOD1","lantern_town_a_GLOW_LOD2"],"tag":"","texture":"glow","tris":[12,12,12]}],"shadowLod":1,"sink":0.0,"type":"prop","vary":{"lean":0.6,"scale":[0.98,1.02],"spin":0.6,"squash":0.0,"tint":0.05,"warm":0.03,"wear":[0.2,0.7]},"wear":{"color":[0.25,0.3,0.15],"strength":0.8}},"laundry_line_a":{"bounds":{"max":[1.807,0.1,0.072],"min":[-1.804,-1.559,-0.071],"radius":1.808},"bytes":36876,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/laundry_line_a.glb","lods":[{"tris":368,"zoom":0},{"tris":180,"zoom":17.5},{"tris":72,"zoom":26.0}],"owner":"next","parts":[{"key":"h","kind":"opaque","nodes":["laundry_line_a_LOD0","laundry_line_a_LOD1","laundry_line_a_LOD2"],"tag":"","texture":"albedo","tris":[120,60,24]},{"castShadow":false,"key":"line","kind":"opaque","nodes":["laundry_line_a_LINE_LOD0","laundry_line_a_LINE_LOD1","laundry_line_a_LINE_LOD2"],"tag":"","texture":"rope","tris":[80,48,24]},{"castShadow":true,"foliage":{"mip":0.12,"shadow":1.0,"wrap":0.25},"key":"washing","kind":"cutout","nodes":["laundry_line_a_WASHING_LOD0","laundry_line_a_WASHING_LOD1","laundry_line_a_WASHING_LOD2"],"texture":"sheet","tris":[168,72,24],"wind":true}],"shadowLod":1,"sink":0.0,"type":"prop","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.06,"warm":0.05,"wear":[0.0,0.0]},"wear":{"color":[0.25,0.3,0.15],"strength":0.8}},"laundry_line_b":{"bounds":{"max":[2.703,0.104,0.075],"min":[-2.709,-1.794,-0.071],"radius":2.71},"bytes":38772,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/laundry_line_b.glb","lods":[{"tris":424,"zoom":0},{"tris":204,"zoom":17.5},{"tris":80,"zoom":26.0}],"owner":"next","parts":[{"key":"h","kind":"opaque","nodes":["laundry_line_b_LOD0","laundry_line_b_LOD1","laundry_line_b_LOD2"],"tag":"","texture":"albedo","tris":[120,60,24]},{"castShadow":false,"key":"line","kind":"opaque","nodes":["laundry_line_b_LINE_LOD0","laundry_line_b_LINE_LOD1","laundry_line_b_LINE_LOD2"],"tag":"","texture":"rope","tris":[80,48,24]},{"castShadow":true,"foliage":{"mip":0.12,"shadow":1.0,"wrap":0.25},"key":"washing","kind":"cutout","nodes":["laundry_line_b_WASHING_LOD0","laundry_line_b_WASHING_LOD1","laundry_line_b_WASHING_LOD2"],"texture":"sheet","tris":[224,96,32],"wind":true}],"shadowLod":1,"sink":0.0,"type":"prop","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.06,"warm":0.05,"wear":[0.0,0.0]},"wear":{"color":[0.25,0.3,0.15],"strength":0.8}},"lavender_a":{"bounds":{"max":[1.093,1.053,1.327],"min":[-1.208,-1.133,-1.093],"radius":1.795},"bytes":28340,"castShadow":false,"collision":[],"contact":[],"detail":true,"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/lavender_a.glb","lods":[{"tris":14,"zoom":0},{"tris":8,"zoom":17.5},{"tris":4,"zoom":26.0}],"owner":"next","parts":[{"castShadow":false,"foliage":{"mip":0.3,"shadow":0.9,"wrap":0.25},"key":"leaves","kind":"cutout","nodes":["lavender_a_LOD0","lavender_a_LOD1","lavender_a_LOD2"],"sprite":true,"tag":"","texture":"leaf","tris":[14,8,4],"wind":true}],"sink":0.0,"type":"ground-cover","vary":{"lean":0.0,"scale":[0.75,1.25],"spin":"any","squash":0.2,"tint":0.12,"warm":0.08,"wear":[0,0]},"wind":{"strength":0.6}},"log_plains_a":{"bounds":{"max":[1.624,0.584,0.289],"min":[-1.647,-0.202,-0.564],"radius":1.741},"bytes":62408,"collision":[],"contact":[{"alpha":0.28,"rx":1.6,"rz":0.96,"x":0.0,"z":0.0}],"footprint":{"d":0.672,"w":1.12,"x":0.0,"z":0.0},"glb":"assets/models/log_plains_a.glb","lods":[{"tris":760,"zoom":0},{"tris":330,"zoom":17.5},{"tris":110,"zoom":26.0}],"owner":"next","parts":[{"key":"wood","kind":"opaque","nodes":["log_plains_a_LOD0","log_plains_a_LOD1","log_plains_a_LOD2"],"tag":"","texture":"bark","tris":[760,330,110]}],"sink":0.08,"type":"prop","vary":{"lean":2.0,"scale":[0.85,1.15],"spin":"any","squash":0.08,"tint":0.08,"warm":0.05,"wear":[0.2,0.75]},"wear":{"color":[0.25,0.3,0.14],"strength":0.7}},"nettle_a":{"bounds":{"max":[1.518,0.942,1.075],"min":[-1.507,-1.022,-1.111],"radius":1.881},"bytes":25816,"castShadow":false,"collision":[],"contact":[],"detail":true,"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/nettle_a.glb","lods":[{"tris":18,"zoom":0},{"tris":10,"zoom":17.5},{"tris":4,"zoom":26.0}],"owner":"next","parts":[{"castShadow":false,"foliage":{"mip":0.3,"shadow":0.9,"wrap":0.3},"key":"leaves","kind":"cutout","nodes":["nettle_a_LOD0","nettle_a_LOD1","nettle_a_LOD2"],"sprite":true,"tag":"","texture":"leaf","tris":[18,10,4],"wind":true}],"sink":0.0,"type":"ground-cover","vary":{"lean":0.0,"scale":[0.75,1.25],"spin":"any","squash":0.18,"tint":0.12,"warm":0.06,"wear":[0,0]},"wind":{"strength":0.4}},"oak_plains_a":{"bounds":{"max":[8.227,13.112,9.744],"min":[-6.537,-0.374,-7.605],"radius":12.753},"bytes":390216,"collision":[{"angle":0.0,"d":0.46,"h":4.0,"w":0.46,"x":0.09,"z":-0.02}],"contact":[{"alpha":0.3,"rx":2.3,"rz":1.9089999999999998,"x":0.1,"z":0.0}],"footprint":{"d":1.336,"w":1.61,"x":0.1,"z":0.0},"glb":"assets/models/oak_plains_a.glb","lods":[{"tris":2780,"zoom":0},{"tris":1176,"zoom":17.5},{"tris":437,"zoom":26.0}],"owner":"next","parts":[{"crown":{"drop":0.12,"flag":0.0,"height":9.4,"hue":0.07,"push":0.14,"stem":3.0,"stemW":0.9,"warp":0.16},"key":"wood","kind":"opaque","nodes":["oak_plains_a_LOD0","oak_plains_a_LOD1","oak_plains_a_LOD2"],"tag":"","texture":"bark","tris":[1856,760,239],"wind":true},{"cover":[{"c":[0.75,6.96,-0.96],"r":1.8},{"c":[3.38,4.07,-2.16],"r":1.8},{"c":[-2.19,6.24,1.12],"r":1.8},{"c":[1.81,5.39,2.08],"r":1.8},{"c":[0.58,6.19,0.88],"r":1.8},{"c":[-0.33,6.31,-1.16],"r":1.8}],"crown":{"drop":0.12,"flag":0.0,"height":9.4,"hue":0.07,"push":0.14,"stem":3.0,"stemW":0.9,"warp":0.16},"fadeTo":0.0,"foliage":{"mip":0.26,"shadow":0.8,"wrap":0.45},"key":"crown","kind":"cutout","nodes":["oak_plains_a_CANOPY_LOD0","oak_plains_a_CANOPY_LOD1","oak_plains_a_CANOPY_LOD2"],"opening":3.0,"rim":1.3,"sprite":true,"tag":"CANOPY","texture":"leaf","tris":[924,416,198],"wind":true}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.6,"layer":"earth","r":1.4,"x":0.0,"z":0.0}],"type":"tree","vary":{"lean":3.0,"scale":[0.86,1.14],"spin":"any","squash":0.06,"tint":0.1,"warm":0.06,"wear":[0.1,0.9]},"wear":{"color":[0.2,0.255,0.13],"strength":0.55},"wind":{"strength":1.0}},"oak_plains_b":{"bounds":{"max":[6.885,15.809,7.364],"min":[-7.235,-0.366,-9.423],"radius":11.881},"bytes":369220,"collision":[{"angle":0.0,"d":0.46,"h":4.0,"w":0.46,"x":0.07,"z":-0.04}],"contact":[{"alpha":0.3,"rx":2.3,"rz":1.9089999999999998,"x":0.1,"z":0.0}],"footprint":{"d":1.336,"w":1.61,"x":0.1,"z":0.0},"glb":"assets/models/oak_plains_b.glb","lods":[{"tris":2657,"zoom":0},{"tris":1120,"zoom":17.5},{"tris":411,"zoom":26.0}],"owner":"next","parts":[{"crown":{"drop":0.12,"flag":0.0,"height":10.8,"hue":0.07,"push":0.14,"stem":3.4,"stemW":0.9,"warp":0.16},"key":"wood","kind":"opaque","nodes":["oak_plains_b_LOD0","oak_plains_b_LOD1","oak_plains_b_LOD2"],"tag":"","texture":"bark","tris":[1869,760,239],"wind":true},{"cover":[{"c":[-0.21,8.11,0.07],"r":1.8},{"c":[1.54,6.67,-1.77],"r":1.8},{"c":[0.46,5.92,1.83],"r":1.8},{"c":[-0.96,7.26,-1.52],"r":1.8},{"c":[0.27,6.11,-1.46],"r":1.8},{"c":[0.88,7.21,-1.06],"r":1.8}],"crown":{"drop":0.12,"flag":0.0,"height":10.8,"hue":0.07,"push":0.14,"stem":3.4,"stemW":0.9,"warp":0.16},"fadeTo":0.0,"foliage":{"mip":0.26,"shadow":0.8,"wrap":0.45},"key":"crown","kind":"cutout","nodes":["oak_plains_b_CANOPY_LOD0","oak_plains_b_CANOPY_LOD1","oak_plains_b_CANOPY_LOD2"],"opening":3.0,"rim":1.3,"sprite":true,"tag":"CANOPY","texture":"leaf","tris":[788,360,172],"wind":true}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.6,"layer":"earth","r":1.4,"x":0.0,"z":0.0}],"type":"tree","vary":{"lean":3.0,"scale":[0.86,1.14],"spin":"any","squash":0.06,"tint":0.1,"warm":0.06,"wear":[0.1,0.9]},"wear":{"color":[0.2,0.255,0.13],"strength":0.55},"wind":{"strength":1.0}},"oak_wildwood_a":{"bounds":{"max":[12.315,13.896,8.195],"min":[-8.34,-0.37,-9.183],"radius":15.362},"bytes":418972,"collision":[{"angle":0.0,"d":0.46,"h":4.0,"w":0.46,"x":0.12,"z":-0.03}],"contact":[{"alpha":0.3,"rx":2.3,"rz":1.9089999999999998,"x":0.1,"z":0.0}],"footprint":{"d":1.336,"w":1.61,"x":0.1,"z":0.0},"glb":"assets/models/oak_wildwood_a.glb","lods":[{"tris":2932,"zoom":0},{"tris":1253,"zoom":17.5},{"tris":498,"zoom":26.0}],"owner":"next","parts":[{"crown":{"drop":0.12,"flag":0.0,"height":10.2,"hue":0.05,"push":0.14,"stem":3.0,"stemW":0.9,"warp":0.16},"key":"wood","kind":"opaque","nodes":["oak_wildwood_a_LOD0","oak_wildwood_a_LOD1","oak_wildwood_a_LOD2"],"tag":"","texture":"bark","tris":[1886,759,240],"wind":true},{"cover":[{"c":[-0.25,8.06,1.27],"r":1.8},{"c":[3.9,5.92,-1.43],"r":1.8},{"c":[-0.48,6.72,-2.73],"r":1.8},{"c":[-1.96,6.71,1.41],"r":1.8},{"c":[0.92,7.16,1.56],"r":1.8},{"c":[-0.39,7.6,-1.73],"r":1.8}],"crown":{"drop":0.12,"flag":0.0,"height":10.2,"hue":0.05,"push":0.14,"stem":3.0,"stemW":0.9,"warp":0.16},"fadeTo":0.0,"foliage":{"mip":0.26,"shadow":0.95,"wrap":0.34},"key":"crown","kind":"cutout","nodes":["oak_wildwood_a_CANOPY_LOD0","oak_wildwood_a_CANOPY_LOD1","oak_wildwood_a_CANOPY_LOD2"],"opening":3.0,"rim":1.3,"sprite":true,"tag":"CANOPY","texture":"leaf","tris":[1046,494,258],"wind":true}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.6,"layer":"earth","r":1.4,"x":0.0,"z":0.0}],"type":"tree","vary":{"lean":3.0,"scale":[0.86,1.14],"spin":"any","squash":0.06,"tint":0.1,"warm":0.04,"wear":[0.1,0.9]},"wear":{"color":[0.215,0.275,0.13],"strength":0.85},"wind":{"strength":1.0}},"planter_town_a":{"bounds":{"max":[1.259,0.561,0.682],"min":[-1.203,-0.24,-0.667],"radius":1.432},"bytes":115660,"collision":[{"angle":0.0,"d":0.67,"h":0.55,"w":1.2,"x":0.0,"z":0.0}],"contact":[{"alpha":0.26,"rx":1.5,"rz":0.97,"x":0.0,"z":0.0}],"footprint":{"d":0.679,"w":1.2,"x":0.0,"z":0.0},"glb":"assets/models/planter_town_a.glb","lods":[{"tris":779,"zoom":0},{"tris":339,"zoom":17.5},{"tris":117,"zoom":26.0}],"owner":"next","parts":[{"key":"t","kind":"opaque","nodes":["planter_town_a_LOD0","planter_town_a_LOD1","planter_town_a_LOD2"],"tag":"","texture":"albedo","tris":[779,339,117]}],"shadowLod":1,"sink":0.0,"type":"prop","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.06,"warm":0.04,"wear":[0.4,0.9]},"wear":{"color":[0.25,0.3,0.15],"strength":0.8}},"rock_plains_a":{"bounds":{"max":[1.978,1.292,1.664],"min":[-1.998,-0.356,-1.045],"radius":2.6},"bytes":198768,"collision":[{"angle":0.0,"d":0.9,"h":1.6,"w":1.26,"x":0.05,"z":-0.02},{"angle":0.0,"d":0.52,"h":0.7,"w":0.64,"x":1.33,"z":0.66}],"contact":[{"alpha":0.34,"rx":2.25,"rz":1.7,"x":0.2,"z":0.08}],"footprint":{"d":1.19,"w":1.672,"x":0.298,"z":0.08},"glb":"assets/models/rock_plains_a.glb","lods":[{"tris":879,"zoom":0},{"tris":379,"zoom":17.5},{"tris":130,"zoom":26.0}],"owner":"next","parts":[{"key":"body","kind":"opaque","nodes":["rock_plains_a_LOD0","rock_plains_a_LOD1","rock_plains_a_LOD2"],"tag":"","texture":"albedo","tris":[879,379,130]}],"shadowLod":1,"sink":0.0,"type":"rock","vary":{"lean":5.0,"scale":[0.8,1.22],"spin":"any","squash":0.1,"tint":0.07,"warm":0.05,"wear":[0.1,0.95]},"wear":{"color":[0.345,0.385,0.185],"strength":0.86}},"rock_plains_b":{"bounds":{"max":[1.797,1.093,1.414],"min":[-2.248,-0.263,-1.263],"radius":2.656},"bytes":122556,"collision":[{"angle":0.0,"d":0.92,"h":1.1,"w":1.62,"x":-0.1,"z":-0.2},{"angle":0.0,"d":0.46,"h":0.7,"w":0.52,"x":-1.75,"z":0.75}],"contact":[{"alpha":0.32,"rx":2.6,"rz":1.75,"x":-0.2,"z":0.0}],"footprint":{"d":1.225,"w":1.945,"x":-0.325,"z":0.0},"glb":"assets/models/rock_plains_b.glb","lods":[{"tris":860,"zoom":0},{"tris":380,"zoom":17.5},{"tris":130,"zoom":26.0}],"owner":"next","parts":[{"key":"body","kind":"opaque","nodes":["rock_plains_b_LOD0","rock_plains_b_LOD1","rock_plains_b_LOD2"],"tag":"","texture":"albedo","tris":[860,380,130]}],"shadowLod":1,"sink":0.0,"type":"rock","vary":{"lean":4.0,"scale":[0.78,1.2],"spin":"any","squash":0.1,"tint":0.07,"warm":0.05,"wear":[0.15,0.95]},"wear":{"color":[0.33,0.38,0.18],"strength":0.86}},"rock_plains_c":{"bounds":{"max":[1.994,1.31,1.609],"min":[-2.012,-0.358,-1.095],"radius":2.576},"bytes":123812,"collision":[{"angle":0.0,"d":0.9,"h":1.6,"w":1.26,"x":0.05,"z":-0.02},{"angle":0.0,"d":0.52,"h":0.7,"w":0.64,"x":1.33,"z":0.66}],"contact":[{"alpha":0.34,"rx":2.25,"rz":1.7,"x":0.2,"z":0.08}],"footprint":{"d":1.19,"w":1.672,"x":0.298,"z":0.08},"glb":"assets/models/rock_plains_c.glb","lods":[{"tris":878,"zoom":0},{"tris":379,"zoom":17.5},{"tris":129,"zoom":26.0}],"owner":"next","parts":[{"key":"body","kind":"opaque","nodes":["rock_plains_c_LOD0","rock_plains_c_LOD1","rock_plains_c_LOD2"],"tag":"","texture":"albedo","tris":[878,379,129]}],"shadowLod":1,"sink":0.0,"type":"rock","vary":{"lean":5.0,"scale":[0.8,1.22],"spin":"any","squash":0.1,"tint":0.07,"warm":0.05,"wear":[0.1,0.95]},"wear":{"color":[0.345,0.385,0.185],"strength":0.86}},"rose_a":{"bounds":{"max":[1.518,0.967,1.181],"min":[-1.154,-1.047,-1.157],"radius":1.923},"bytes":21180,"castShadow":false,"collision":[],"contact":[],"detail":true,"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/rose_a.glb","lods":[{"tris":12,"zoom":0},{"tris":6,"zoom":17.5},{"tris":4,"zoom":26.0}],"owner":"next","parts":[{"castShadow":false,"foliage":{"mip":0.3,"shadow":0.9,"wrap":0.25},"key":"leaves","kind":"cutout","nodes":["rose_a_LOD0","rose_a_LOD1","rose_a_LOD2"],"sprite":true,"tag":"","texture":"leaf","tris":[12,6,4],"wind":true}],"sink":0.0,"type":"ground-cover","vary":{"lean":0.0,"scale":[0.75,1.25],"spin":"any","squash":0.2,"tint":0.12,"warm":0.08,"wear":[0,0]},"wind":{"strength":0.5}},"signpost_a":{"bounds":{"max":[1.122,2.809,0.705],"min":[-0.657,-0.34,-0.989],"radius":1.495},"bytes":74456,"collision":[{"angle":0.0,"d":0.5,"h":2.8,"w":0.5,"x":0.0,"z":0.0}],"contact":[{"alpha":0.36,"rx":0.85,"rz":0.8,"x":0.0,"z":0.0}],"footprint":{"d":0.56,"w":0.595,"x":0.0,"z":0.0},"glb":"assets/models/signpost_a.glb","lods":[{"tris":701,"zoom":0},{"tris":300,"zoom":17.5},{"tris":98,"zoom":26.0}],"owner":"next","parts":[{"key":"post","kind":"opaque","nodes":["signpost_a_LOD0","signpost_a_LOD1","signpost_a_LOD2"],"tag":"","texture":"albedo","tris":[701,300,98]}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.8,"layer":"scree","r":1.0,"x":0.0,"z":0.0}],"type":"prop","vary":{"lean":1.5,"scale":[0.97,1.04],"spin":0.0,"squash":0.02,"tint":0.05,"warm":0.04,"wear":[0.3,0.8]},"wear":{"color":[0.25,0.3,0.15],"strength":0.6}},"sorrel_a":{"bounds":{"max":[1.223,1.183,1.223],"min":[-1.381,-1.263,-1.498],"radius":2.038},"bytes":28308,"castShadow":false,"collision":[],"contact":[],"detail":true,"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/sorrel_a.glb","lods":[{"tris":12,"zoom":0},{"tris":6,"zoom":17.5},{"tris":4,"zoom":26.0}],"owner":"next","parts":[{"castShadow":false,"foliage":{"mip":0.3,"shadow":0.9,"wrap":0.25},"key":"leaves","kind":"cutout","nodes":["sorrel_a_LOD0","sorrel_a_LOD1","sorrel_a_LOD2"],"sprite":true,"tag":"","texture":"leaf","tris":[12,6,4],"wind":true}],"sink":0.0,"type":"ground-cover","vary":{"lean":0.0,"scale":[0.75,1.25],"spin":"any","squash":0.2,"tint":0.12,"warm":0.08,"wear":[0,0]},"wind":{"strength":0.8}},"stump_plains_a":{"bounds":{"max":[0.793,0.832,0.688],"min":[-0.893,-0.303,-0.654],"radius":1.127},"bytes":72948,"collision":[],"contact":[{"alpha":0.28,"rx":1.1,"rz":0.66,"x":0.0,"z":0.0}],"footprint":{"d":0.462,"w":0.77,"x":0.0,"z":0.0},"glb":"assets/models/stump_plains_a.glb","lods":[{"tris":742,"zoom":0},{"tris":330,"zoom":17.5},{"tris":109,"zoom":26.0}],"owner":"next","parts":[{"key":"wood","kind":"opaque","nodes":["stump_plains_a_LOD0","stump_plains_a_LOD1","stump_plains_a_LOD2"],"tag":"","texture":"bark","tris":[742,330,109]}],"sink":0.04,"type":"prop","vary":{"lean":2.0,"scale":[0.85,1.15],"spin":"any","squash":0.08,"tint":0.08,"warm":0.05,"wear":[0.2,0.75]},"wear":{"color":[0.24,0.3,0.14],"strength":0.7}},"tor_downs_a":{"bounds":{"max":[2.759,4.793,2.215],"min":[-2.684,-0.227,-1.842],"radius":3.538},"bytes":251568,"collision":[{"angle":0.0,"d":1.6,"h":4.6,"w":2.1,"x":0.0,"z":0.0},{"angle":0.0,"d":0.42,"h":0.7,"w":0.55,"x":2.45,"z":-1.25}],"contact":[{"alpha":0.34,"rx":3.0,"rz":2.4,"x":0.0,"z":0.0}],"footprint":{"d":1.68,"w":2.55,"x":0.45,"z":0.0},"glb":"assets/models/tor_downs_a.glb","lods":[{"tris":1750,"zoom":0},{"tris":780,"zoom":17.5},{"tris":290,"zoom":26.0}],"owner":"next","parts":[{"key":"body","kind":"opaque","nodes":["tor_downs_a_LOD0","tor_downs_a_LOD1","tor_downs_a_LOD2"],"tag":"","texture":"albedo","tris":[1750,780,290]}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.7,"layer":"scree","r":3.4,"x":0.0,"z":0.0}],"type":"cliff","vary":{"lean":2.0,"scale":[0.85,1.12],"spin":"any","squash":0.06,"tint":0.06,"warm":0.04,"wear":[0.3,0.9]},"wear":{"color":[0.3,0.35,0.17],"strength":0.8}},"tor_downs_b":{"bounds":{"max":[3.798,2.857,2.126],"min":[-3.306,-0.261,-2.383],"radius":4.484},"bytes":233216,"collision":[{"angle":0.0,"d":1.7,"h":2.9,"w":2.6,"x":0.0,"z":0.0},{"angle":0.0,"d":0.8,"h":1.8,"w":1.0,"x":2.75,"z":-1.1}],"contact":[{"alpha":0.34,"rx":3.6,"rz":2.5,"x":0.3,"z":0.0}],"footprint":{"d":1.825,"w":3.175,"x":0.575,"z":-0.075},"glb":"assets/models/tor_downs_b.glb","lods":[{"tris":1700,"zoom":0},{"tris":760,"zoom":17.5},{"tris":280,"zoom":26.0}],"owner":"next","parts":[{"key":"body","kind":"opaque","nodes":["tor_downs_b_LOD0","tor_downs_b_LOD1","tor_downs_b_LOD2"],"tag":"","texture":"albedo","tris":[1700,760,280]}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.7,"layer":"scree","r":3.8,"x":0.3,"z":0.0}],"type":"cliff","vary":{"lean":2.0,"scale":[0.85,1.12],"spin":"any","squash":0.06,"tint":0.06,"warm":0.04,"wear":[0.3,0.9]},"wear":{"color":[0.3,0.35,0.17],"strength":0.85}},"torch_wall_a":{"bounds":{"max":[1.115,1.004,0.573],"min":[-0.045,-0.239,-0.61],"radius":1.271},"bytes":55004,"castShadow":false,"collision":[],"contact":[],"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/torch_wall_a.glb","lights":[{"color":[1.0,0.6,0.26],"flicker":0.55,"halo":0.95,"k":0.85,"r":6.8,"x":0.52,"y":0.62,"z":0.0}],"lods":[{"tris":426,"zoom":0},{"tris":196,"zoom":17.5},{"tris":76,"zoom":26.0}],"owner":"next","parts":[{"key":"iron","kind":"opaque","nodes":["torch_wall_a_LOD0","torch_wall_a_LOD1","torch_wall_a_LOD2"],"tag":"","texture":"albedo","tris":[420,190,70]},{"castShadow":false,"emissive":true,"key":"flame","kind":"cutout","nodes":["torch_wall_a_FLAME_LOD0","torch_wall_a_FLAME_LOD1","torch_wall_a_FLAME_LOD2"],"sprite":true,"tag":"","texture":"flame","tris":[6,6,6],"wind":true}],"sink":0.0,"type":"prop","vary":{"lean":0.0,"scale":[0.96,1.05],"spin":0.0,"squash":0.02,"tint":0.05,"warm":0.03,"wear":[0.2,0.7]},"wear":{"color":[0.3,0.2,0.12],"strength":0.4},"wind":{"strength":2.2}},"trough_town_a":{"bounds":{"max":[1.701,1.121,0.553],"min":[-1.284,-0.238,-0.502],"radius":1.789},"bytes":121684,"collision":[{"angle":0.0,"d":0.525,"h":0.62,"w":1.35,"x":0.0,"z":0.0}],"contact":[{"alpha":0.35,"rx":1.6,"rz":0.7749999999999999,"x":0.0,"z":0.0}],"footprint":{"d":0.542,"w":1.35,"x":0.0,"z":0.0},"glb":"assets/models/trough_town_a.glb","lods":[{"tris":762,"zoom":0},{"tris":332,"zoom":17.5},{"tris":108,"zoom":26.0}],"owner":"next","parts":[{"key":"t","kind":"opaque","nodes":["trough_town_a_LOD0","trough_town_a_LOD1","trough_town_a_LOD2"],"tag":"","texture":"albedo","tris":[760,330,106]},{"castShadow":false,"key":"water","kind":"opaque","nodes":["trough_town_a_WATER_LOD0","trough_town_a_WATER_LOD1","trough_town_a_WATER_LOD2"],"tag":"","texture":"water","tris":[2,2,2]}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.3,"layer":"mud","r":1.6,"x":0.0,"z":0.0}],"type":"prop","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.04,"warm":0.03,"wear":[0.12,0.25]},"wear":{"color":[0.25,0.3,0.15],"strength":0.8}},"tuft_wild_a":{"bounds":{"max":[0.861,0.748,0.838],"min":[-0.9,-0.808,-0.778],"radius":1.23},"bytes":34116,"castShadow":false,"collision":[],"contact":[],"detail":true,"footprint":{"d":0.3,"w":0.3,"x":0.0,"z":0.0},"glb":"assets/models/tuft_wild_a.glb","lods":[{"tris":16,"zoom":0},{"tris":8,"zoom":17.5},{"tris":4,"zoom":26.0}],"owner":"next","parts":[{"castShadow":false,"foliage":{"mip":0.3,"shadow":0.85,"wrap":0.2},"key":"blades","kind":"cutout","nodes":["tuft_wild_a_LOD0","tuft_wild_a_LOD1","tuft_wild_a_LOD2"],"sprite":true,"tag":"","texture":"leaf","tris":[16,8,4],"wind":true}],"sink":0.0,"type":"ground-cover","vary":{"lean":0.0,"scale":[0.72,1.3],"spin":"any","squash":0.18,"tint":0.12,"warm":0.07,"wear":[0,0]},"wind":{"strength":0.55}},"wall_outwork_a":{"bounds":{"max":[6.739,5.38,2.071],"min":[-5.19,-0.389,-1.979],"radius":7.05},"bytes":704832,"collision":[{"angle":0.0,"d":0.83,"h":4.96,"w":1.95,"x":-3.01,"z":0.0},{"angle":0.0,"d":0.83,"h":3.07,"w":1.45,"x":0.38,"z":0.0},{"angle":0.0,"d":0.83,"h":1.77,"w":0.8,"x":2.63,"z":0.0},{"angle":0.0,"d":0.59,"h":2.8,"w":0.65,"x":-3.16,"z":-1.3},{"angle":0.0,"d":0.94,"h":0.9,"w":1.1,"x":4.42,"z":-0.06}],"contact":[{"alpha":0.36,"rx":4.9,"rz":1.75,"x":-1.1,"z":0.0},{"alpha":0.3,"rx":2.4,"rz":2.0,"x":4.4,"z":0.0}],"footprint":{"d":1.645,"w":5.52,"x":0.56,"z":-0.245},"glb":"assets/models/wall_outwork_a.glb","lods":[{"tris":3453,"zoom":0},{"tris":1450,"zoom":17.5},{"tris":478,"zoom":26.0}],"owner":"next","parts":[{"cover":[{"c":[-3.78,2.4,0.0],"r":2.7},{"c":[-1.65,2.4,0.0],"r":2.7},{"c":[0.47,2.4,0.0],"r":2.7},{"c":[2.36,2.4,0.0],"r":2.7}],"fadeTo":0.0,"key":"wall","kind":"opaque","nodes":["wall_outwork_a_ROOF_LOD0","wall_outwork_a_ROOF_LOD1","wall_outwork_a_ROOF_LOD2"],"opening":2.2,"rim":0.8,"tag":"ROOF","texture":"albedo","tris":[2498,1137,368]},{"key":"rubble","kind":"opaque","nodes":["wall_outwork_a_LOD0","wall_outwork_a_LOD1","wall_outwork_a_LOD2"],"tag":"","texture":"albedo","tris":[955,313,110]}],"shadowLod":1,"sink":0.0,"type":"building-piece","vary":{"lean":0.8,"scale":[0.97,1.04],"spin":0.04,"squash":0.015,"tint":0.05,"warm":0.035,"wear":[0.15,0.85]},"wear":{"color":[0.25,0.295,0.15],"strength":0.86}},"waystone_a":{"bounds":{"max":[0.447,1.005,0.302],"min":[-0.391,-0.288,-0.185],"radius":0.539},"bytes":38108,"collision":[{"angle":0.0,"d":0.22,"h":1.5,"w":0.3,"x":0.0,"z":0.0}],"contact":[{"alpha":0.34,"rx":0.75,"rz":0.62,"x":0.02,"z":0.02}],"footprint":{"d":0.434,"w":0.525,"x":0.02,"z":0.02},"glb":"assets/models/waystone_a.glb","lods":[{"tris":420,"zoom":0},{"tris":190,"zoom":17.5},{"tris":80,"zoom":26.0}],"owner":"next","parts":[{"key":"body","kind":"opaque","nodes":["waystone_a_LOD0","waystone_a_LOD1","waystone_a_LOD2"],"tag":"","texture":"albedo","tris":[420,190,80]}],"shadowLod":1,"sink":0.0,"type":"rock","vary":{"lean":6.0,"scale":[0.9,1.15],"spin":"any","squash":0.06,"tint":0.06,"warm":0.04,"wear":[0.3,0.95]},"wear":{"color":[0.33,0.38,0.18],"strength":0.86}},"windmill_downs_a":{"bounds":{"max":[6.698,13.953,3.596],"min":[-6.691,-0.249,-7.928],"radius":10.379},"bytes":584628,"collision":[{"angle":0.0,"d":2.6,"h":8.0,"w":2.6,"x":0.0,"z":0.0}],"contact":[{"alpha":0.3,"rx":3.2,"rz":3.2,"x":0.0,"z":0.0}],"footprint":{"d":2.6,"w":2.6,"x":0.0,"z":0.0},"glb":"assets/models/windmill_downs_a.glb","lods":[{"tris":5000,"zoom":0},{"tris":2063,"zoom":17.5},{"tris":636,"zoom":26.0}],"owner":"next","parts":[{"key":"mill","kind":"opaque","nodes":["windmill_downs_a_LOD0","windmill_downs_a_LOD1","windmill_downs_a_LOD2"],"tag":"","texture":"albedo","tris":[5000,2063,636]}],"shadowLod":1,"sink":0.0,"skirt":[{"k":0.35,"layer":"scree","r":3.6,"x":0.0,"z":0.0}],"type":"building-large","vary":{"lean":0.0,"scale":[1.0,1.0],"spin":0.0,"squash":0.0,"tint":0.03,"warm":0.03,"wear":[0.25,0.5]},"wear":{"color":[0.25,0.3,0.15],"strength":0.55}}};                    // build.py: { name: sidecar + { glb: data URI } }
  const CELL = 32;                                  // metres; 2 x 2 of the game's 16 m chunks
  const CELL_WIDE = 64, WIDE = new Set(['ground-cover', 'rock', 'prop']);   // M029: small things in wider cells (fewer draw calls)
  const MARGIN = 0.12;                              // collision boxes are a little larger than the art, as in the game's box()
  const LOD_ZOOM = [17.5, 26.0];                    // camera zoom where LOD1 / LOD2 start (default zoom is 13.4)
  const TAU = Math.PI * 2;

  const A = {
    table: TABLE && typeof TABLE === 'object' ? TABLE : {},
    instances: [], byAsset: new Map(), cells: new Map(), loaded: {}, specs: [],
    ready: false, pending: 0, errors: [], lod: 0, zoomLod: 0, cellSize: CELL,
    undo: { added: [], removed: [], blobs: [] }, extensions: [],
    stats: { instances: 0, visibleInstances: 0, calls: 0, triangles: 0, shadowCalls: 0, shadowInstances: 0, fading: 0,
             retiredTriangles: 0, retiredGroups: 0, retiredBlobs: 0, retiredSolids: 0, retiredLamps: 0, solids: 0, blobs: 0 },
  };
  A.names = Object.keys(A.table);

  // --- small tools ------------------------------------------------------------------------
  function hashString(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  // A seeded random stream (mulberry32). Every placement derives its own from name + position + seed.
  function random(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const sceneOf = x => Number(x > KEEP.x - 200);    // 0 = outdoors, 1 = keep interior (same rule as the world chunks)

  let state = null;
  function enabled() {
    if (state === null) {
      state = false;
      if (N.wanted && A.names.length && N.flag('assets') !== '0') {
        try { const probe = document.createElement('canvas').getContext('webgl2'); state = !!probe; if (probe) { const lose = probe.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); } } catch (_) { state = false; }
      }
    }
    return state;
  }

  // --- whose ground is it? (M019) -----------------------------------------------------------
  // A zone builds inside its own region; c.heightAt() throws outside it, and that stays the rule.
  // Two things in the world do not fit it, and each gets ONE narrow, opt-in allowance:
  //   border   a zone's own structure that stands ON its border (Haven's town wall and East Gate are
  //            centred on x = 122, the line between Haven and the Plains; the M015 gate reaches x = 124.6).
  //            { border: m } lets the FOOTPRINT of such a piece reach up to m metres (at most 4) into the
  //            neighbouring zone. The anchor stays inside, and such a copy adds no collision over there
  //            unless the zone that owns that ground places it.
  //   outline  land that belongs to no zone: the mountain feet north of the Plains (z < 8) and the valley
  //            edges. { outline: m } lets a footprint (cliff pieces) or a terrain section reach up to m
  //            metres (at most 24) into unowned land — never into another zone.
  // Without either option the check is exactly M018's.
  const BORDER_MAX = 4, OUTLINE_MAX = 24;
  let zoneBounds = null;
  function boundsOfZones() {                         // the same numbers runRuntimeZoneHooks() gives each hook (checked against c.bounds below)
    const C = CASTLE_GROUNDS, gate = EASTERN_LAYOUT.forestGate.x;
    return { haven: { x0: WORLD.minX, x1: 122, z0: WORLD.minZ, z1: WORLD.maxZ }, plains: { x0: 122, x1: gate, z0: 8, z1: EP_LAYOUT.on ? EP_LAYOUT.plainsZ1 : easternSouthEdge(gate - 40) },
             forest: { x0: gate, x1: C.moatWest, z0: 84, z1: EP_LAYOUT.on ? EP_LAYOUT.forestZ1 : easternSouthEdge(C.moatWest - 40) }, castle: { x0: C.moatWest, x1: C.east, z0: C.north, z1: C.south } };
  }
  const outside = (B, x, z) => Math.max(B.x0 - x, x - B.x1, B.z0 - z, z - B.z1, 0);        // 0 = inside
  function allowed(c, x, z, o) {
    const border = Math.min(BORDER_MAX, +(o && o.border) || 0), outline = Math.min(OUTLINE_MAX, +(o && o.outline) || 0);
    if (!border && !outline) return c.heightAt(x, z);                                      // the M018 rule, unchanged
    const d = Math.max(outside(c.bounds, x, z), c.southEdge ? z - c.southEdge(x) : 0);   // (M048) beyond the valley's south edge counts as unowned land too
    if (d <= 1e-6) return c.heightAt(x, z);
    if (!zoneBounds) zoneBounds = boundsOfZones();
    const own = zoneBounds[c.zone];
    if (!own || ['x0', 'x1', 'z0', 'z1'].some(k => Math.abs(own[k] - c.bounds[k]) > 1e-6)) throw Error('Zone bounds changed in the game: update boundsOfZones() in src/next/80-assets.js');
    let other = null;
    for (const k in zoneBounds) if (k !== c.zone) { const B = zoneBounds[k]; if (x > B.x0 + 1e-6 && x < B.x1 - 1e-6 && z > B.z0 + 1e-6 && z < B.z1 - 1e-6) other = k; }
    if (other ? d > border : d > outline) throw Error(c.zone + ' asset point ' + x.toFixed(2) + ', ' + z.toFixed(2) + (other ? ' lies in zone ' + other + ' (border allowance ' + border + ' m)' : ' lies outside every zone (outline allowance ' + outline + ' m)'));
    return groundY(x, z);
  }

  // --- placing ----------------------------------------------------------------------------
  // o: { x, z, rot, scale, seed, y, wear, tint: [r, g, b], lean (degrees), exact: true (no variation),
  //      collide: false, contact: false, vary: { ...overrides of the asset's own ranges },
  //      stretch: [x, y, z] (M019, kit pieces), border: m / outline: m (M019, see allowed()),
  //      follow: 'group id' (M025: the copy's cover parts open when the game hides that old group — a new roof
  //              on an M015 house opens exactly when the house's own cut-away shows its rooms),
  //      followParts: { partKey: 'group id', ... } (M026: the same, per part — the four walls of a house) }
  function place(c, name, o) {
    const def = A.table[name];
    if (!def) throw Error('Unknown asset: ' + name + ' (assets/models has: ' + A.names.join(', ') + ')');
    if (!Number.isFinite(o.x) || !Number.isFinite(o.z)) throw Error('Asset ' + name + ' needs x and z');
    if (o.border && o.collide !== false) throw Error('Asset ' + name + ': a border piece needs collide: false (the old collision of the structure stays, or the neighbouring zone places its own)');
    const V = Object.assign({ scale: [1, 1], squash: 0, lean: 0, tint: 0, warm: 0, wear: [0.5, 0.5], spin: 0 }, def.vary, o.vary);
    // M035: a variant (sidecar `varyAs`: its A model) draws the same turn, size and lean as the A model would have there,
    // so swapping a copy to the variant moves no collision box
    const r = random((o.seed | 0) ^ hashString(def.varyAs || name) ^ Math.imul(Math.round(o.x * 16), 73856093) ^ Math.imul(Math.round(o.z * 16), 19349663));
    const span = (a, b) => a + (b - a) * r(), pm = k => (r() * 2 - 1) * k, exact = !!o.exact;
    const s = (o.scale ?? 1) * (exact ? 1 : span(V.scale[0], V.scale[1]));
    // M019 `stretch: [x, y, z]`: a kit piece may be stretched a little along its own axes to fill a run exactly
    // (a wall of 17.5 m is two 8 m pieces at 1.095). Keep it under 12 % or the stones show it.
    const st = o.stretch || [1, 1, 1];
    if (Math.max(Math.abs(st[0] - 1), Math.abs(st[1] - 1), Math.abs(st[2] - 1)) > 0.1201) throw Error('Asset ' + name + ': stretch beyond 12 % (use another piece or another split of the run)');
    const sx = s * (1 + (exact ? 0 : pm(V.squash))) * st[0], sy = s * (1 + (exact ? 0 : pm(V.squash))) * st[1], sz = s * (1 + (exact ? 0 : pm(V.squash))) * st[2];
    const rot = o.rot === undefined && V.spin === 'any' ? r() * TAU : (o.rot || 0) + (exact || V.spin === 'any' ? 0 : pm(+V.spin || 0));
    const lean = (o.lean ?? (exact ? 0 : V.lean * Math.sqrt(r()))) * Math.PI / 180, leanDir = r() * TAU;
    const v = 1 + (exact ? 0 : pm(V.tint)), w = exact ? 0 : pm(V.warm), t = o.tint || [1, 1, 1];
    const inst = {
      name, def, x: o.x, z: o.z, rot, sx, sy, sz, scale: s, lean, leanDir,
      tint: [v * (1 + w) * t[0], v * t[1], v * (1 - w) * t[2]], wear: o.wear ?? span(V.wear[0], V.wear[1]),
      phase: r(), gust: 0.8 + 0.4 * r(), seed: r(), bias: s < 0.22 ? 2 : s < 0.5 ? 1 : 0, solids: [], blobs: [], zone: c.zone,
      follow: o.follow || null,                     // M025: open exactly when the game hides this M015 group (a new roof on an old house)
      followParts: o.followParts || null,           // M026: the same per part ({ wallN: 'home-2-home-N', ... }: new walls, each side with its own)
    };
    // the same bounds check as c.box: every corner of the footprint must lie in the zone's own region
    // (M019: `border` / `outline` let a footprint reach a little over it — see allowed() below; the anchor never may)
    const f = def.footprint || { w: 0.5, d: 0.5 }, cs = Math.cos(rot), sn = Math.sin(rot);
    const world = (lx, lz) => [o.x + lx * sx * cs + lz * sz * sn, o.z - lx * sx * sn + lz * sz * cs];
    for (const dx of [-f.w, f.w]) for (const dz of [-f.d, f.d]) { const p = world((f.x || 0) + dx, (f.z || 0) + dz); allowed(c, p[0], p[1], o); }
    inst.y = (o.y ?? c.heightAt(o.x, o.z)) - (def.sink || 0) * sy;
    if (o.collide !== false) for (const b of def.collision || []) {
      if (b.w * sx < 0.2 && b.d * sz < 0.2) continue;                    // pebbles are stepped over
      const p = world(b.x, b.z), solid = { x: p[0], z: p[1], w: b.w * sx + MARGIN, d: b.d * sz + MARGIN, angle: rot + (b.angle || 0), dfAsset: name };
      solids.push(solid); inst.solids.push(solid); A.undo.added.push(solid); A.stats.solids++;
    }
    if (o.contact !== false) for (const b of def.contact || []) {
      const rx = Math.hypot(b.rx * sx * cs, b.rz * sz * sn), rz = Math.hypot(b.rx * sx * sn, b.rz * sz * cs);
      if (Math.max(rx, rz) < 0.35) continue;
      const p = world(b.x, b.z), blob = { x: p[0], z: p[1], y: groundY(p[0], p[1]), rx, rz, alpha: b.alpha, dfAsset: name };
      shadows.push(blob); inst.blobs.push(blob); A.undo.blobs.push(blob); A.stats.blobs++;
    }
    inst.index = A.instances.length; A.instances.push(inst);
    let list = A.byAsset.get(name); if (!list) A.byAsset.set(name, list = []); list.push(inst);
    A.stats.instances++;
    return inst;
  }

  // --- retiring old art -----------------------------------------------------------------------
  // A zone-owned list of what its new assets replace. One entry:
  //   { rect: [x0, z0, x1, z1],       region (world metres); needed for everything except `groups` named outright
  //     groups: ['id', ...] | /re/,   cut-away groups (t.roofId) to drop whole: named, or (with rect) matching and centred in the rect
  //     mats: /re/,                   triangles WITHOUT a group, in the rect, whose material matches (trunks, plants, props)
  //     collision: true | { max: m }, remove old collision boxes in the rect (max = only boxes up to this half size)
  //     blobs: true | { max: m },     remove old blob shadows in the rect
  //     lamps: true,                  remove old lanterns in the rect (their light pool and halo)
  //     below: m,                     M045: with rect + mats, only triangles whose middle lies under m above the ground
  //                                   (the flat stone lines of a market's paving, not its stalls' plinths)
  //     spare: { mats: /re/, rect: [x0, z0, x1, z1], below: y },   M044: of the listed groups, keep the triangles whose
  //                                   material matches, whose middle is in the rect and lies below y (each optional
  //                                   but mats) — a porch that M015 built into a roof's group
  //     note: 'what and why' }
  function retire(c, spec) {
    const s = { zone: c.zone, note: spec.note || '', groups: Array.isArray(spec.groups) ? new Set(spec.groups) : null,
      groupMatch: spec.groups instanceof RegExp ? spec.groups : null, mats: spec.mats instanceof RegExp ? spec.mats : null,
      rect: null, lamps: !!spec.lamps, blobs: spec.blobs || false, below: spec.below ?? null, counts: { triangles: 0, groups: 0, blobs: 0, solids: 0, lamps: 0, spared: 0 } };
    if (spec.spare) {
      const q = spec.spare; if (!(q.mats instanceof RegExp)) throw Error('retire(): spare needs mats');
      s.spare = { mats: q.mats, below: q.below ?? Infinity, rect: q.rect ? { x0: Math.min(q.rect[0], q.rect[2]), x1: Math.max(q.rect[0], q.rect[2]), z0: Math.min(q.rect[1], q.rect[3]), z1: Math.max(q.rect[1], q.rect[3]) } : null };
    }
    if (spec.rect) {
      const [x0, z0, x1, z1] = spec.rect;
      for (const p of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) allowed(c, p[0], p[1], spec);    // a zone retires only inside its own region (M019: see allowed())
      s.rect = { x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1) };
    } else if (!s.groups) throw Error('retire() needs a rect or a list of group ids');
    if (s.rect && spec.collision) {
      const max = spec.collision.max ?? Infinity;
      for (let i = solids.length - 1; i >= 0; i--) {
        const q = solids[i];
        if (q.dfAsset || q.campaignGate || Math.max(q.w, q.d) > max || q.x < s.rect.x0 || q.x > s.rect.x1 || q.z < s.rect.z0 || q.z > s.rect.z1) continue;
        A.undo.removed.push(q); solids.splice(i, 1); s.counts.solids++; A.stats.retiredSolids++;
      }
    }
    A.specs.push(s);
    return s;
  }
  const inRect = (q, x, z) => x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1;

  // Called once, after every zone hook has run and before the world is packed.
  let dead = null, rectSpecs = null, finalized = false;
  function finalize() {
    if (finalized) return; finalized = true;
    dead = new Map(); rectSpecs = A.specs.filter(s => s.rect && s.mats);
    for (const s of A.specs) if (s.groups) for (const id of s.groups) dead.set(id, s);
    const matching = A.specs.filter(s => s.groupMatch && s.rect);
    if (matching.length) {                                            // groups by pattern: the middle of the group decides
      const box = new Map();
      for (const t of geometry) {
        const id = t.roofId; if (!id || dead.has(id)) continue;
        let b = box.get(id);
        if (b === undefined) { b = matching.some(s => s.groupMatch.test(id)) ? [Infinity, -Infinity, Infinity, -Infinity] : null; box.set(id, b); }
        if (b) for (const p of t.v) { if (p[0] < b[0]) b[0] = p[0]; if (p[0] > b[1]) b[1] = p[0]; if (p[2] < b[2]) b[2] = p[2]; if (p[2] > b[3]) b[3] = p[2]; }
      }
      for (const [id, b] of box) if (b) for (const s of matching) if (s.groupMatch.test(id) && inRect(s.rect, (b[0] + b[1]) / 2, (b[2] + b[3]) / 2)) { dead.set(id, s); break; }
    }
    for (const s of new Set(dead.values())) { s.counts.groups = [...dead.values()].filter(q => q === s).length; A.stats.retiredGroups += s.counts.groups; }
    for (const b of shadows) {
      if (b.dfAsset) continue;
      for (const s of A.specs) if (s.rect && s.blobs && inRect(s.rect, b.x, b.z) && Math.max(b.rx, b.rz) <= (s.blobs.max ?? Infinity)) { b.dfRetired = true; s.counts.blobs++; A.stats.retiredBlobs++; break; }
    }
    for (const l of SKY_LAMPS) for (const s of A.specs) if (s.rect && s.lamps && inRect(s.rect, l.x, l.z)) { l.dfRetired = true; s.counts.lamps++; A.stats.retiredLamps++; break; }
  }
  // Is this M015 triangle replaced by new art? (20-world-pack.js and 50-light-pools.js ask.)
  function retired(t) {
    if (!finalized) finalize();
    const id = t.roofId;
    if (id) {
      const s = dead.get(id); if (!s) return false;
      if (s.spare && s.spare.mats.test(t.mat)) {                         // M044: a part of the group that stays
        const q = s.spare, x = (t.v[0][0] + t.v[1][0] + t.v[2][0]) / 3, y = (t.v[0][1] + t.v[1][1] + t.v[2][1]) / 3, z = (t.v[0][2] + t.v[1][2] + t.v[2][2]) / 3;
        if (y < q.below && (!q.rect || inRect(q.rect, x, z))) { s.counts.spared++; return false; }
      }
      s.counts.triangles++; A.stats.retiredTriangles++; return true;
    }
    if (!rectSpecs.length || t.mat === 'terrain') return false;
    const x = (t.v[0][0] + t.v[1][0] + t.v[2][0]) / 3, z = (t.v[0][2] + t.v[1][2] + t.v[2][2]) / 3;
    for (const s of rectSpecs) if (inRect(s.rect, x, z) && s.mats.test(t.mat)) {
      if (s.below !== null && (t.v[0][1] + t.v[1][1] + t.v[2][1]) / 3 - groundY(x, z) >= s.below) continue;   // M045: only what lies flat
      s.counts.triangles++; A.stats.retiredTriangles++; return true;
    }
    return false;
  }

  // --- the zone-facing API ----------------------------------------------------------------------
  function api(c) {
    const a = {
      zone: c.zone, bounds: c.bounds, heightAt: c.heightAt, random,
      has: name => !!A.table[name],
      place: (name, o) => place(c, name, o || {}),
      retire: spec => retire(c, spec),
    };
    if (A.helpers) A.helpers(a, c);                     // cluster() and scatter(): src/next/82-asset-scatter.js
    for (const fn of A.extensions) fn(a, c);            // M019: terrain() and decal(): src/next/84-terrain.js
    return a;
  }
  // M026: a chimney that smokes: a.smoke({ x, z, y, k }) — x, z inside the zone; y the chimney top; k strength (1)
  A.extensions.push((a, c) => {
    a.smoke = o => { c.heightAt(o.x, o.z); const r = random(hashString('smoke') ^ Math.imul(Math.round(o.x * 16), 73856093) ^ Math.imul(Math.round(o.z * 16), 19349663));
      N.atmosphere.sources.push({ x: o.x, y: o.y, z: o.z, k: o.k ?? 1, seed: r(), rate: 0.8 + 0.4 * r(), follow: o.follow || null }); };
  });
  // The one entry point for zone code. Returns false (and does nothing) when assets are off.
  A.zone = function (c, fn) {
    if (!c || typeof c.heightAt !== 'function' || typeof fn !== 'function') throw Error('DF_ASSETS.zone(c, fn): pass the runtime hook context and a function');
    if (!enabled()) return false;
    fn(api(c));
    return true;
  };

  // --- loading the models -----------------------------------------------------------------------
  function bytesOf(dataUri) {
    const bin = atob(dataUri.slice(dataUri.indexOf(',') + 1)), out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  // Colour rule of the renderer: textures are used exactly as painted (no colour conversion).
  function prepareTexture(tex, cutout) {
    const T = N.THREE;
    tex.colorSpace = T.NoColorSpace; tex.flipY = false; tex.premultiplyAlpha = false;
    tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping; tex.magFilter = T.LinearFilter; tex.minFilter = T.LinearMipmapLinearFilter; tex.generateMipmaps = true;
    tex.anisotropy = cutout ? 1 : N.quality.aniso;
    tex.needsUpdate = true;
    return tex;
  }
  function prepareGeometry(src, sprite) {
    const T = N.THREE, g = new T.BufferGeometry();
    g.setIndex(src.index); g.setAttribute('position', src.attributes.position); g.setAttribute('uv', src.attributes.uv);
    if (src.attributes.normal) g.setAttribute('normal', src.attributes.normal);
    if (src.attributes.color) g.setAttribute('color', src.attributes.color);
    N.material.prepareGeometry(g);                                   // dfNormal = normal + occlusion (red vertex colour)
    if (src.attributes.color) g.setAttribute('dfWind', src.attributes.color);
    if (sprite) g.setAttribute('dfCorner', src.attributes.uv1);
    if (sprite && src.attributes._dfcrown) g.setAttribute('dfCrown', src.attributes._dfcrown);     // M033: crown data per leaf card (art/_lib/dfcrown.py)
    g.deleteAttribute('normal'); if (g.attributes.color) g.deleteAttribute('color');
    g.boundingSphere = new T.Sphere(new T.Vector3(), Infinity);
    return g;
  }
  function load(name) {
    const def = A.table[name];
    A.pending++;
    const done = error => { A.pending--; if (error) { A.errors.push(name + ': ' + error); console.warn('Asset ' + name + ' not loaded: ' + error); dropAsset(name); } if (!A.pending) { A.ready = true; N.shadow.invalidate(); } };
    const parse = buffer => new N.addons.GLTFLoader().parse(buffer, '', gltf => {
      try { build(name, gltf); done(); } catch (e) { done(e && e.message || e); }
    }, e => done(e && e.message || e));
    try {
      const src = def.glb; def.glb = null;
      // Single-file build: the model is a data: URI inside this script. Folder / app build (step 5.4):
      // build.py may write a plain file path here instead; then it is fetched. Nothing else changes.
      if (src.startsWith('data:')) parse(bytesOf(src).buffer);
      else fetch(src).then(r => { if (!r.ok) throw Error('HTTP ' + r.status); return r.arrayBuffer(); }).then(parse).catch(e => done(e && e.message || e));
    } catch (e) { done(e && e.message || e); }
  }
  function build(name, gltf) {
    const T = N.THREE, def = A.table[name], nodes = new Map();
    gltf.scene.traverse(o => { if (o.isMesh) nodes.set(o.name, o); });
    const parts = [];
    for (const p of def.parts) {
      const first = nodes.get(p.nodes[0]);
      if (!first) throw Error('node ' + p.nodes[0] + ' is missing in the .glb');
      const cutout = p.kind === 'cutout', texture = prepareTexture(first.material.map, cutout);
      // M033: a tree built by dfcrown.py carries `crown` on its wood and its leaf part: the game poses every copy differently
      // (a leaf part needs its per-card crown data for that; without it the part is drawn as before M033)
      const crown = p.crown && (!p.sprite || first.geometry.attributes._dfcrown) ? p.crown : null;
      const material = N.material.custom(texture, { asset: true, cutout, sprite: !!p.sprite, wind: !!p.wind, crown, windKind: p.wind ? (def.type === 'tree' ? 1 : def.type === 'ground-cover' ? 2 : 0) : 0, foliage: p.foliage, emissive: !!p.emissive,
        cover: p.cover ? { radius: p.opening ?? 2.8, rim: p.rim ?? 1.0 } : null,
        side: cutout ? T.DoubleSide : T.FrontSide, wear: def.wear ? [def.wear.color[0], def.wear.color[1], def.wear.color[2], cutout ? 0 : def.wear.strength] : null });
      const geo = p.nodes.map(n => { const m = nodes.get(n); if (!m) throw Error('node ' + n + ' is missing in the .glb'); return prepareGeometry(m.geometry, !!p.sprite); });
      while (geo.length < 3) geo.push(geo[geo.length - 1]);
      parts.push({ def: p, material, texture, cutout, geo, tris: geo.map(g => g.index.count / 3), cover: p.cover || null, fadeTo: p.fadeTo ?? 0, opening: p.opening ?? 2.8, crown });
    }
    A.loaded[name] = { parts };
    makeCells(name);
  }

  // M019: something else that loads after start-up (terrain layer paint, the decal atlas) holds `ready`
  // back until it is in. Returns the function to call when it is done.
  A.wait = function () {
    A.pending++; A.ready = false; let done = false;
    return () => { if (done) return; done = true; A.pending--; if (!A.pending) { A.ready = true; N.shadow.invalidate(); } };
  };
  // World position of a point given in an asset's own coordinates (lights, decals at its foot).
  A.toWorld = function (q, p) {
    const cs = Math.cos(q.rot), sn = Math.sin(q.rot), lx = p[0] * q.sx, lz = p[2] * q.sz;
    return [q.x + lx * cs + lz * sn, q.y + p[1] * q.sy, q.z - lx * sn + lz * cs];
  };

  // --- cells and instanced meshes -----------------------------------------------------------------
  function makeCells(name) {
    const T = N.THREE, def = A.table[name], L = A.loaded[name], list = A.byAsset.get(name) || [];
    const groups = new Map();
    for (const inst of list) {
      // M029: small, cheap things (ground cover, rocks, props) are batched in 64 m cells, and ground cover is one batch per
      // cell whatever the copy's size: a tuft's draw call costs far more than its triangles. Big things (trees, buildings)
      // keep 32 m cells, where finer culling saves real work.
      const size = WIDE.has(def.type) ? CELL_WIDE : CELL, bias = def.type === 'ground-cover' ? 0 : inst.bias;
      const scene = sceneOf(inst.x), cx = Math.floor(inst.x / size), cz = Math.floor(inst.z / size), ck = scene + '|' + cx + '|' + cz + (size === CELL ? '' : '|w');
      let cell = A.cells.get(ck);
      if (!cell) { cell = { key: ck, scene, min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity], center: null, extent: null, buckets: [], visible: false }; A.cells.set(ck, cell); }
      const reach = def.bounds.radius * Math.max(inst.sx, inst.sz) + 0.5;
      cell.min[0] = Math.min(cell.min[0], inst.x - reach); cell.max[0] = Math.max(cell.max[0], inst.x + reach);
      cell.min[2] = Math.min(cell.min[2], inst.z - reach); cell.max[2] = Math.max(cell.max[2], inst.z + reach);
      cell.min[1] = Math.min(cell.min[1], inst.y + def.bounds.min[1] * inst.sy - 0.5); cell.max[1] = Math.max(cell.max[1], inst.y + def.bounds.max[1] * inst.sy + 0.5);
      const bk = ck + '|' + bias;
      let b = groups.get(bk);
      if (!b) { b = { name, def, cell, bias, list: [], parts: [], detail: !!def.detail }; groups.set(bk, b); cell.buckets.push(b); }
      b.list.push(inst);
    }
    const m4 = new T.Matrix4(), pos = new T.Vector3(), quat = new T.Quaternion(), lean = new T.Quaternion(), scl = new T.Vector3(), axis = new T.Vector3(), up = new T.Vector3(0, 1, 0);
    for (const b of groups.values()) {
      const n = b.list.length;
      const matrix = new T.InstancedBufferAttribute(new Float32Array(n * 16), 16), tint = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4);
      for (let i = 0; i < n; i++) {
        const q = b.list[i];
        pos.set(q.x, q.y, q.z); scl.set(q.sx, q.sy, q.sz);
        quat.setFromAxisAngle(up, q.rot); lean.setFromAxisAngle(axis.set(Math.cos(q.leanDir), 0, Math.sin(q.leanDir)), q.lean); quat.premultiply(lean);
        m4.compose(pos, quat, scl); m4.toArray(matrix.array, i * 16);
        tint.array[i * 4] = q.tint[0]; tint.array[i * 4 + 1] = q.tint[1]; tint.array[i * 4 + 2] = q.tint[2]; tint.array[i * 4 + 3] = q.wear;
        q.matrix = m4.clone();
      }
      for (const P of L.parts) {
        const vary = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4);
        const wind = def.wind || {};
        for (let i = 0; i < n; i++) { const q = b.list[i]; vary.array[i * 4] = q.phase; vary.array[i * 4 + 1] = q.gust * (wind.strength ?? 1); vary.array[i * 4 + 2] = 1; vary.array[i * 4 + 3] = q.seed; }
        if (P.cover) vary.setUsage(T.DynamicDrawUsage);
        const byGeo = new Map(), meshes = [];
        const meshFor = gi => {
          let mesh = byGeo.get(gi);
          if (!mesh) {
            const src = P.geo[gi], g = new T.BufferGeometry();
            g.setIndex(src.index); for (const k in src.attributes) g.setAttribute(k, src.attributes[k]);
            g.setAttribute('dfTint', tint); g.setAttribute('dfVary', vary); g.boundingSphere = src.boundingSphere;
            mesh = new T.InstancedMesh(g, P.material, n);
            mesh.instanceMatrix = matrix; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.visible = false; mesh.dfTris = P.tris[gi] * n;
            A.group.add(mesh); byGeo.set(gi, mesh);
          }
          return mesh;
        };
        for (let lod = 0; lod < 3; lod++) meshes.push(meshFor(Math.min(2, lod + b.bias)));
        let caster = null;
        if (def.castShadow !== false && P.def.castShadow !== false) {
          caster = N.castShadow(meshFor(Math.min(2, Math.max(def.shadowLod ?? 1, b.bias))), P.cutout ? P.texture : null, { sprite: !!P.def.sprite, crown: P.crown });
          caster.visible = false; caster.dfCount = n;
        }
        const part = { P, meshes, caster, vary, fade: P.cover ? new Float32Array(n).fill(1) : null, spheres: null };
        if (P.cover) {                                                // cover spheres of every copy, in world space
          part.spheres = b.list.map(q => P.cover.map(s => { const v = new T.Vector3(s.c[0], s.c[1], s.c[2]).applyMatrix4(q.matrix); return [v.x, v.y, v.z, s.r * Math.max(q.sx, q.sy, q.sz)]; }));
        }
        b.parts.push(part);
      }
    }
    for (const cell of A.cells.values()) {
      cell.center = [(cell.min[0] + cell.max[0]) / 2, (cell.min[1] + cell.max[1]) / 2, (cell.min[2] + cell.max[2]) / 2];
      cell.extent = [(cell.max[0] - cell.min[0]) / 2, (cell.max[1] - cell.min[1]) / 2, (cell.max[2] - cell.min[2]) / 2];
    }
  }

  // --- once per frame -----------------------------------------------------------------------------
  let last = 0;
  // scene: 0 outdoors / 1 keep. below: the party is in the crypt (nothing outdoors is drawn).
  function update(scene, below, hidden) {
    const st = A.stats; st.visibleInstances = st.calls = st.triangles = st.fading = 0;
    if (!A.group) return;
    const t = performance.now(), dt = Math.min(0.1, (t - last) / 1000); last = t;
    // level of detail from zoom, with a little hysteresis so it cannot flicker at a threshold
    const z = camera.zoom, up0 = LOD_ZOOM[0] + 0.6, down0 = LOD_ZOOM[0] - 0.6, up1 = LOD_ZOOM[1] + 0.8, down1 = LOD_ZOOM[1] - 0.8;
    let raw = A.zoomLod;
    if (raw === 0) raw = z > up1 ? 2 : z > up0 ? 1 : 0;
    else if (raw === 1) raw = z > up1 ? 2 : z < down0 ? 0 : 1;
    else raw = z < down0 ? 0 : z < down1 ? 1 : 2;
    A.zoomLod = raw;
    const lod = A.lod = Math.min(2, raw + (N.qualityName === 'performance' ? 1 : 0));        // Performance quality: one level coarser
    const skipDetail = skipFineDetail(), ease = 1 - Math.exp(-dt * 9);
    const heroes = !below && !camera.plan ? party.filter(a => a.hp > 0 && !a.level && !a.stair) : [];
    const B = camera.back, U = N.material.uniforms();
    for (let i = 0; i < 3; i++) { const a = heroes[i], h = U['dfHero' + i].value; if (a) h.set(a.x, (a.y || 0) + 1.0, a.z, 1); else h.set(0, 0, 0, 0); }
    U.dfOpen.value.set(camera.plan ? 1 : 0, 0, 0, 0);
    // M038: the perspective camera of the low tilt: each cell takes the level of detail its distance from the eye gives
    // (the zoom a cell at that distance is seen at), and far cells leave their fine ground detail out (as zoom > 24
    // does); a hero's line of sight runs to the eye, not along the view's middle.
    const persp = DF_VIEW.g > 0, eyeD = DF_VIEW.dist, perfLod = N.qualityName === 'performance' ? 1 : 0;
    const sight = heroes.map(a => { if (!persp) return B; const E = DF_VIEW.eye, x = E[0] - a.x, y = E[1] - (a.y || 0) - 1.0, z = E[2] - a.z, l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; });
    for (const cell of A.cells.values()) {
      const show = cell.scene === scene && !below && inViewBox(cell, 1.5);
      cell.visible = show;
      let cellLod = lod, cellSkip = skipDetail;
      if (persp && show && cell.center) {
        const c = cell.center, e = cell.extent, d = Math.max(1, viewEyeDistance(c[0], c[1], c[2]) - Math.hypot(e[0], e[2]) * 0.5);
        const ze = z * d / eyeD; let r = cell.zoomLod ?? raw;
        if (r === 0) r = ze > up1 ? 2 : ze > up0 ? 1 : 0;
        else if (r === 1) r = ze > up1 ? 2 : ze < down0 ? 0 : 1;
        else r = ze < down0 ? 0 : ze < down1 ? 1 : 2;
        cell.zoomLod = r; cellLod = Math.min(2, r + perfLod); cellSkip = skipDetail || ze > 24;
      } else cell.zoomLod = null;
      for (const b of cell.buckets) {
        const on = show && !(b.detail && cellSkip);
        for (const part of b.parts) {
          for (let i = 0; i < 3; i++) part.meshes[i].visible = false;
          if (!on) continue;
          const mesh = part.meshes[cellLod]; mesh.visible = true;
          st.calls++; st.triangles += mesh.dfTris; st.visibleInstances += part === b.parts[0] ? b.list.length : 0;
          if (!part.fade) continue;
          // Cover: does this copy's crown or roof come between the camera and a party member? Then it
          // opens (the material cuts the opening round the hero; here only the copy's amount is eased).
          let changed = false;
          const hole = part.P.opening;
          for (let i = 0; i < part.fade.length; i++) {
            let cover = camera.plan ? 1 : 0;
            const q_ = b.list[i], follow = (q_.followParts && q_.followParts[part.P.key]) || q_.follow;
            if (follow) cover = Math.max(cover, hidden && hidden.has(follow) ? 1 : 0);
            else if (!cover && b.def.type === 'tree') for (const s of part.spheres[i]) for (let hi = 0; hi < heroes.length; hi++) {   // M039: crowns only
              const a = heroes[hi], L = sight[hi], dx = a.x - s[0], dy = (a.y || 0) + 1.0 - s[1], dz = a.z - s[2], along = dx * L[0] + dy * L[1] + dz * L[2];
              if (along > s[3] + 0.4) continue;                        // the hero stands in front of it
              const off = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - along * along));
              const k = 1 - Math.min(1, Math.max(0, (off - s[3] - hole * 0.35) / (hole * 0.65 + 0.5)));
              if (k > cover) cover = k;
            }
            const target = 1 - (1 - part.P.fadeTo) * cover * cover * (3 - 2 * cover);
            let f = part.fade[i];
            if (f !== target) { f += (target - f) * ease; if (Math.abs(target - f) < 0.004) f = target; part.fade[i] = f; part.vary.array[i * 4 + 2] = follow ? f - 2 : f; changed = true; }
            if (f < 0.998) st.fading++;
          }
          if (changed) part.vary.needsUpdate = true;
        }
      }
    }
  }

  // Sun shadow map is about to be redrawn for the light box (r, u = its axes; cx, cy, ex, ey = centre and half size).
  function shadowBox(scene, r, u, cx, cy, ex, ey) {
    const st = A.stats; st.shadowCalls = st.shadowInstances = 0;
    for (const cell of A.cells.values()) {
      let on = cell.scene === scene && !!cell.center;
      if (on) {
        const c = cell.center, e = cell.extent;
        const px = c[0] * r[0] + c[1] * r[1] + c[2] * r[2], py = c[0] * u[0] + c[1] * u[1] + c[2] * u[2];
        const rx = Math.abs(r[0]) * e[0] + Math.abs(r[1]) * e[1] + Math.abs(r[2]) * e[2], ry = Math.abs(u[0]) * e[0] + Math.abs(u[1]) * e[1] + Math.abs(u[2]) * e[2];
        on = Math.abs(px - cx) <= ex + rx && Math.abs(py - cy) <= ey + ry;
      }
      for (const b of cell.buckets) for (const part of b.parts) if (part.caster) { part.caster.visible = on; if (on) { st.shadowCalls++; st.shadowInstances += part.caster.dfCount; } }
    }
  }

  // --- start-up, failure, report --------------------------------------------------------------------
  // Called from 90-renderer.js before the world is packed.
  function setup() {
    finalize();
    if (!enabled() || !A.instances.length) { A.ready = true; return; }
    const T = N.THREE;
    A.group = new T.Group(); A.group.matrixAutoUpdate = false; N.scene.add(A.group);
    N.shadow.onRedraw(shadowBox);
    for (const name of A.byAsset.keys()) load(name);
    if (!A.pending) A.ready = true;
  }
  // A model that cannot be decoded must not leave invisible walls behind.
  function dropAsset(name) {
    const gone = new Set(), blobs = new Set();
    for (const q of A.byAsset.get(name) || []) { for (const s of q.solids) gone.add(s); for (const s of q.blobs) blobs.add(s); }
    if (gone.size) { solids = solids.filter(s => !gone.has(s)); indexSolids(); }
    for (const s of blobs) s.alpha = 0;
  }
  // The painted renderer stopped and the M015 renderer draws again: put the M015 world's collision back
  // and take the new assets' collision out (their art is not drawn any more).
  function undoAll() {
    if (!A.undo.added.length && !A.undo.removed.length) return;
    const gone = new Set(A.undo.added);
    solids = solids.filter(s => !gone.has(s)).concat(A.undo.removed); indexSolids();
    for (const s of A.undo.blobs) s.alpha = 0;
    A.undo.added.length = A.undo.removed.length = 0;
    if (A.group) A.group.visible = false;
  }

  A.report = function () {
    const per = {};
    for (const name of A.names) {
      const def = A.table[name], list = A.byAsset.get(name) || [];
      per[name] = { type: def.type, instances: list.length, bytes: def.bytes, triangles: def.lods.map(l => l.tris), loaded: !!A.loaded[name] };
    }
    return { enabled: enabled(), ready: A.ready, pending: A.pending, errors: A.errors.slice(), lod: A.lod, assets: per, cells: A.cells.size,
      specs: A.specs.map(s => ({ zone: s.zone, note: s.note, rect: s.rect, ...s.counts })), ...A.stats };
  };

  Object.assign(A, { enabled, random, hashString, setup, update, retired, finalize, undoAll, allowed, sceneOf, place: () => { throw Error('Use DF_ASSETS.zone(c, a => a.place(...)) inside a runtime zone hook'); } });
  N.assets = A;
  return A;
})();
// Dark Fall 3D — next renderer, natural placement helpers (N110, M018).
//
// Standing rule: the world must look grown and hand-set, never computer-placed. So nobody writes
// rows of a.place() calls with even spacing; they describe an area and let these helpers set
// things the way they settle in nature:
//
//   big things stand alone          a wide free radius around every large item
//   small things gather at their feet   stones, saplings and tufts huddle against the big ones,
//                                       on one or two sides, never in a ring
//   denser at the edges             undergrowth thickens toward the border of a stand and thins
//                                   in its middle; clearings and thickets come from slow noise
//   never a grid, never even gaps   positions are random darts that must keep their distance, and
//                                   every big item asks for its OWN distance (0.6 to 1.6 times the
//                                   layer's spacing): two trees may stand close like twins while a
//                                   third keeps well away. Every copy then gets its own turn, size,
//                                   lean, tint and wear from place()
//   keep the paths clear            roads, streets and anything with collision are left free
//
// Both helpers are deterministic: the same seed gives the same picture on every load.
//
//   a.cluster({ name, x, z, seed, scale, rot,                 one big item ...
//               feet: { name, count: [3, 6], reach: [0.1, 1.4], scale: [0.12, 0.34], sides: 2 } })
//   a.scatter({ area: { polygon: [[x, z], ...] } | { rect: [x0, z0, x1, z1] } | { circle: [x, z, r] },
//               seed, road: 1.2,                                   metres kept free beside roads
//               keepOut: [{ x, z, r }],
//               layers: [ { name, count, spacing, scale: [a, b], edge: 0..1, clump: 0..1, feet: {...} }, ... ] })
//               (M027) layer options fade: 0..1 (shorter toward a clump's thin edge), feather: metres (the area's outline thins and shortens)
//               (M031) sharp: true — clumps with a hard-ish edge: most tufts in the patches, plain turf between
//               (M035) names: ['a', 'b'] — variants take turns; `name` still sets the spacing, so the layout stays
//               (M029) every layer and every copy's feet have their own random sequence; `streams: 1` = the old single sequence
//     layers are placed in the order written: list the big things first.
(() => {
  'use strict';
  const N = DF_NEXT, A = N.assets, TAU = Math.PI * 2;

  // slow value noise for thickets and clearings
  function noise2(x, z, seed) {
    const h = (i, j) => { let a = Math.imul(i + 823, 374761393) ^ Math.imul(j + 1709, 668265263) ^ Math.imul(seed + 109, 144664877); a = Math.imul(a ^ (a >>> 13), 1274126177); return ((a ^ (a >>> 16)) >>> 0) / 4294967295; };
    const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
    return (h(i, j) * (1 - su) + h(i + 1, j) * su) * (1 - sv) + (h(i, j + 1) * (1 - su) + h(i + 1, j + 1) * su) * sv;
  }
  function segmentDistance(px, pz, ax, az, bx, bz) {
    const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz, t = l ? Math.min(1, Math.max(0, ((px - ax) * dx + (pz - az) * dz) / l)) : 0;
    return Math.hypot(px - ax - dx * t, pz - az - dz * t);
  }
  // Distance from the edge of the nearest road or street (negative = on it).
  function roadClearance(x, z) {
    let best = Infinity;
    for (const t of TRAILS) {
      const p = t.points, half = (t.width || 2) / 2;
      for (let i = 1; i < p.length; i++) {
        if (Math.min(p[i - 1][0], p[i][0]) - half - 40 > x || Math.max(p[i - 1][0], p[i][0]) + half + 40 < x) continue;
        const d = segmentDistance(x, z, p[i - 1][0], p[i - 1][1], p[i][0], p[i][1]) - half;
        if (d < best) best = d;
      }
    }
    for (const s of STREET_RECTS) {
      const d = Math.max(Math.abs(x - s.x) - s.w / 2, Math.abs(z - s.z) - s.d / 2);
      if (d < best) best = d;
    }
    return best;
  }

  function areaOf(area) {
    if (area.rect) { const [x0, z0, x1, z1] = area.rect; return areaOf({ polygon: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] }); }
    if (area.circle) {
      const [cx, cz, r] = area.circle;
      return { min: [cx - r, cz - r], max: [cx + r, cz + r], inside: (x, z) => Math.hypot(x - cx, z - cz) <= r, edge: (x, z) => r - Math.hypot(x - cx, z - cz), depth: r };
    }
    const P = area.polygon; if (!P || P.length < 3) throw Error('scatter needs area.polygon, area.rect or area.circle');
    const min = [Infinity, Infinity], max = [-Infinity, -Infinity];
    for (const p of P) { min[0] = Math.min(min[0], p[0]); min[1] = Math.min(min[1], p[1]); max[0] = Math.max(max[0], p[0]); max[1] = Math.max(max[1], p[1]); }
    const inside = (x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
    const edge = (x, z) => { let d = Infinity; for (let i = 0, j = P.length - 1; i < P.length; j = i++) d = Math.min(d, segmentDistance(x, z, P[j][0], P[j][1], P[i][0], P[i][1])); return d; };
    let depth = 0;                                                    // how deep the middle of the area lies
    for (let i = 0; i < 160; i++) { const x = min[0] + (max[0] - min[0]) * ((i * 0.618034) % 1), z = min[1] + (max[1] - min[1]) * ((i * 0.754878) % 1); if (inside(x, z)) depth = Math.max(depth, edge(x, z)); }
    return { min, max, inside, edge, depth: depth || 1 };
  }

  A.helpers = function (a, c) {
    const B = c.bounds;
    const edge = c.southEdge || null;                                   // (M048) the valley's south edge, where the zone has one (the game refuses points beyond it)
    const inZone = (x, z, m) => x > B.x0 + m && x < B.x1 - m && z > B.z0 + m && z < B.z1 - m && (!edge || z < edge(x) - m);
    const radiusOf = (name, scale) => { const f = A.table[name].footprint || { w: 0.5, d: 0.5 }; return Math.max(f.w, f.d) * scale; };

    // Small things at the foot of a big one: on one or two sides, close in, sizes falling off outward.
    function feet(parent, spec, r, taken, road, outline) {                     // outline (M019): metres the feet may lie on unowned land, as their parent does
      if (!spec) return [];
      const out = [], name = spec.name || parent.name, count = Math.round(spec.count[0] + (spec.count[1] - spec.count[0]) * r());
      const reach = spec.reach || [0.1, 1.4], scale = spec.scale || [0.12, 0.34], sides = Math.max(1, spec.sides || 2);
      const dirs = []; for (let i = 0; i < sides; i++) dirs.push(r() * TAU);
      const pr = radiusOf(parent.name, Math.max(parent.sx, parent.sz));
      for (let i = 0, tries = 0; i < count && tries < count * 12; tries++) {
        const k = r(), s = scale[0] + (scale[1] - scale[0]) * (1 - k) * (0.5 + 0.5 * r());       // nearer = larger
        const ang = dirs[Math.floor(r() * sides)] + (r() - 0.5) * 1.5, d = pr * (0.72 + 0.22 * r()) + reach[0] + (reach[1] - reach[0]) * k * k;
        const x = parent.x + Math.cos(ang) * d, z = parent.z + Math.sin(ang) * d, rad = radiusOf(name, s) * 0.8;
        if (!inZone(x, z, outline ? 0.02 : rad + 0.2) || (road !== false && roadClearance(x, z) < (spec.road ?? 0.2))) continue;
        if (taken.some(t => t !== parent.dfTaken && Math.hypot(t.x - x, t.z - z) < (t.small ? (t.r + rad) * 0.7 : t.r * 0.55 + rad))) continue;
        const q = a.place(name, { x, z, scale: s, seed: (spec.seed | 0) + i * 7 + 1, collide: spec.collide ?? false, contact: spec.contact ?? (s > 0.3), vary: spec.vary, outline });
        taken.push({ x, z, r: rad, small: true }); out.push(q); i++;
      }
      return out;
    }

    // M029: stable placement. Each layer of a scatter, and the feet of each copy, draw from their own random sequence, so
    // changing one layer's count or one copy's feet no longer moves everything placed after it (M028: more ferns at a
    // birch's foot moved every tree of the stand). Where things crowd each other a neighbour can still shift. Calls
    // written before M029 that must keep their old places pass `streams: 1` (one shared sequence, the old way).
    const stream = (seed, ...k) => { let h = seed ^ 0x51ab3c; for (const v of k) h = Math.imul(h ^ (v + 0x9e3779b9), 0x85ebca6b) ^ (h >>> 13); return A.random(h | 0); };
    a.cluster = function (o) {
      const r = A.random((o.seed | 0) ^ A.hashString('cluster' + o.name) ^ Math.imul(Math.round(o.x * 8), 2654435761)), stable = o.streams !== 1;
      const parent = a.place(o.name, { x: o.x, z: o.z, rot: o.rot, scale: o.scale, seed: o.seed, wear: o.wear, vary: o.vary, outline: o.outline, border: o.border, collide: o.collide, stretch: o.stretch });
      const taken = [parent.dfTaken = { x: o.x, z: o.z, r: radiusOf(o.name, Math.max(parent.sx, parent.sz)) }];
      const small = [];
      for (const [fi, f] of [].concat(o.feet || []).entries()) small.push(...feet(parent, f, stable ? stream(o.seed | 0, 7, fi, Math.round(o.x * 8), Math.round(o.z * 8)) : r, taken, o.road, o.outline));
      return { parent, feet: small };
    };

    a.scatter = function (o) {
      const area = areaOf(o.area), seed = o.seed | 0, r0 = A.random(seed ^ 0x51ab3c), stable = o.streams !== 1;
      const taken = [], placed = [], walls = [];
      for (const k of o.keepOut || []) taken.push({ x: k.x, z: k.z, r: k.r });
      for (const s of solids) {                                         // whatever already blocks the way keeps its space
        if (s.x < area.min[0] - 12 || s.x > area.max[0] + 12 || s.z < area.min[1] - 12 || s.z > area.max[1] + 12) continue;
        walls.push(s);
      }
      // inside a collision box (turned boxes too), or closer to it than `gap`?
      const inSolid = (x, z, gap) => walls.some(s => { const dx = x - s.x, dz = z - s.z, c = Math.cos(s.angle || 0), n = Math.sin(s.angle || 0);
        return Math.abs(dx * c - dz * n) < s.w + gap && Math.abs(dx * n + dz * c) < s.d + gap; });
      for (const [li, L] of (o.layers || []).entries()) {
        const scale = L.scale || [1, 1], count = L.count | 0, spacing = L.spacing ?? 2, edge = L.edge || 0, clump = L.clump || 0, road = L.road ?? o.road ?? 0.8;
        const r = stable ? stream(seed, 1, li) : r0;                           // M029: this layer's own sequence
        let made = 0;
        for (let tries = 0; made < count && tries < count * 60 + 80; tries++) {
          const x = area.min[0] + (area.max[0] - area.min[0]) * r(), z = area.min[1] + (area.max[1] - area.min[1]) * r();
          if (!area.inside(x, z)) continue;
          // how much this spot wants one: thickets and clearings, more toward the edge
          let want = 1, soft = 1;
          if (clump) {
            const lo = L.sharp ? 0.44 : 0.32, wd = L.sharp ? 0.14 : 0.3;                  // M031 sharp: a narrow ramp, so a meadow is patches and plain turf, not one even sprinkle
            const cw = Math.min(1, Math.max(0, (noise2(x / 6.5, z / 6.5, seed + li * 13) - lo) / wd));
            want *= 1 - clump + clump * cw;
            if (L.fade) soft *= 1 - L.fade * (1 - cw) * (1 - cw);                // M027: thinner AND shorter toward a drift's edge, so no drift ends in a wall of full-height tufts
          }
          if (edge) { const e = Math.min(1, area.edge(x, z) / (area.depth * 0.85)); want *= 1 - edge * e * e; }
          if (L.feather) { const t = Math.min(1, Math.max(0, area.edge(x, z) / L.feather)), f = t * t * (3 - 2 * t); want *= 0.15 + 0.85 * f; soft *= 0.55 + 0.45 * f; }   // M027: the area's own outline feathers out over `feather` metres
          if (r() > want) continue;
          let s = scale[0] + (scale[1] - scale[0]) * r();
          if (soft < 1) s = Math.max(Math.min(s, 0.5), s * soft);               // never below 0.5 for its sake: a smaller copy goes to another level-of-detail batch (more draw calls)
          const rad = radiusOf(L.name, s);
          const own = spacing * (L.small ? 1 : 0.62 + 0.95 * r() * r());            // this one's own elbow room
          if (!inZone(x, z, rad + 0.3) || roadClearance(x, z) < road + (L.big ? rad : 0)) continue;
          if (L.slope !== undefined && ridgeGrade(x, z) > L.slope) continue;
          if (inSolid(x, z, L.small ? -0.05 : rad * 0.6 + 0.3)) continue;
          if (taken.some(t => Math.hypot(t.x - x, t.z - z) < (t.small ? t.r + rad * 0.6 : Math.max((own + (t.own ?? own)) / 2, (t.own ? rad : t.r + rad) + 0.25)))) continue;
          // (M035) names: [...] — variants of one kind take turns (spacing and places as for `name`, so a stand keeps its layout)
          const q = a.place(L.names ? L.names[made % L.names.length] : L.name, { x, z, scale: s, seed: seed + li * 101 + made, collide: L.collide, contact: L.contact, vary: L.vary, wear: L.wear });
          const mark = q.dfTaken = { x, z, r: rad, small: !!L.small, own: L.small ? 0 : own };
          taken.push(mark); placed.push(q); made++;
          for (const [fi, f] of [].concat(L.feet || []).entries()) placed.push(...feet(q, f, stable ? stream(seed, 2, li, made, fi) : r, taken, o.road === false ? false : undefined));
        }
        if (made < count && L.must) throw Error('scatter: only ' + made + ' of ' + count + ' ' + L.name + ' fit in the area');
      }
      return placed;
    };
  };
})();
// Dark Fall 3D — next renderer, the painted terrain (N120, M019, Fable input 4).
//
// What it is
//   Painted ground, drawn by the same lighting as everything else, for the parts of the world a
//   zone has asked for ("terrain sections"). Outside the sections the M015 ground is drawn as before.
//
//   The SHAPE of the ground is not ours: the game's own groundY(x, z) stays the single source of
//   truth (movement, clicks and the camera use it). This file only meshes it — a 2 m grid whose
//   triangles are cut along the same diagonal as groundY's own 4 m lattice, so the mesh IS the
//   function — and paints it.
//
// What a zone writes, inside DF_ASSETS.zone(c, a => { ... }):
//
//     a.terrain({ note: 'East Gate, plains side',
//                 rect: [122, -10, 176, 52],     // the section, world metres; its outer 8 m are the feather
//                 feather: 8,                    // width of the soft hand-over to the old ground
//                 outline: 18,                   // the rect may reach this far into land no zone owns (mountain feet)
//                 replaces: /^zzPlainsR12A|^gardenCanopyPlainsR(14Road|15Shade)/ });   // old flat ground ART it replaces
//
//   Sections of several zones that touch are painted as one ground: there is no seam at a zone border.
//
// How it is stored: PAGES
//   The world is cut into 64 m pages. A page that a section touches gets
//     - a mesh (33 x 33 vertices, smooth normals) and
//     - three maps at 4 texels per metre, painted at load from data the game already has
//       (src/next/86-terrain-paint.js): which of the eight painted layers lies where, a large-scale
//       tint, the coverage (feather, holes for house floors) and the hollows that hold rain.
//   The eight layers are one texture array for the whole world (art/terrain_layers).
//
// Old ground
//   covers(t) — asked where the world is packed (20-world-pack.js) — drops the M015 terrain triangles
//   and flat ground art that lie wholly under the painted ground. In the feather both are drawn: the
//   painted ground lies 1.8 cm above groundY (above every M015 street and road, under the contact
//   shade) and fades out over the old one.
//
// Nothing here runs with ?renderer=legacy, ?assets=0 or ?terrain=0: then the ground is M018's.
(() => {
  'use strict';
  const N = DF_NEXT, A = N.assets;
  const PAGE = 64, TPM = 4, RES = PAGE * TPM, GRID = 2, LIFT = 0.018;

  // The painted layers, in the order of the texture array (art/terrain_layers/build_terrain_layers.py).
  //   metres   what one tile covers            second   size of its "second look" (see 30-world-material.js)
  //   built    1 = laid stones (the second look is the same stones elsewhere), 0 = grown / strewn
  //   mean     mean brightness of the paint    tint     colour correction, tuned against the style-bible numbers
  //   wet      how much rain darkens it        fill     its flat colour until the paint has been decoded
  const LAYERS = [
    { name: 'grass',  metres: 6.4, second: 17.9, built: 0, mean: 0.352, tint: [0.92, 0.90, 1.00], wet: 0.70, fill: [91, 97, 48],    src: "assets/textures/terrain/layer_grass.webp" },
    { name: 'dry',    metres: 7.3, second: 19.1, built: 0, mean: 0.471, tint: [0.80, 0.83, 0.80], wet: 0.90, fill: [130, 124, 74],  src: "assets/textures/terrain/layer_dry.webp" },
    { name: 'earth',  metres: 5.2, second: 13.7, built: 0, mean: 0.429, tint: [0.95, 0.89, 0.84], wet: 1.30, fill: [118, 108, 91],  src: "assets/textures/terrain/layer_earth.webp" },
    { name: 'cobble', metres: 5.6, second: 5.6,  built: 1, mean: 0.410, tint: [0.96, 0.96, 0.99], wet: 1.00, fill: [109, 105, 91],  src: "assets/textures/terrain/layer_cobble.webp" },
    { name: 'paver',  metres: 5.6, second: 5.6,  built: 1, mean: 0.475, tint: [0.93, 0.93, 0.94], wet: 1.00, fill: [126, 121, 108], src: "assets/textures/terrain/layer_paver.webp" },
    { name: 'litter', metres: 5.0, second: 12.3, built: 0, mean: 0.171, tint: [1.25, 1.22, 1.25], wet: 1.10, fill: [47, 45, 25],    src: "assets/textures/terrain/layer_litter.webp" },
    { name: 'scree',  metres: 4.6, second: 11.9, built: 0, mean: 0.312, tint: [1.08, 1.08, 1.10], wet: 1.00, fill: [85, 80, 67],    src: "assets/textures/terrain/layer_scree.webp" },
    { name: 'mud',    metres: 5.4, second: 14.9, built: 0, mean: 0.240, tint: [1.00, 1.00, 1.02], wet: 1.35, fill: [69, 60, 48],    src: "assets/textures/terrain/layer_mud.webp" },
  ];
  const LAYER_SIZE = 512;
  // The paint starts decoding as soon as this script is read, long before the world is built.
  for (const L of LAYERS) { L.img = new Image(); L.img.decoding = 'async'; L.img.src = L.src; L.src = null; }

  const T = {
    PAGE, TPM, RES, GRID, LIFT, LAYERS,
    sections: [], tints: [], shapes: [], pages: new Map(), list: [], ready: false, group: null, shared: null, cover: null,
    stats: { pages: 0, pagesDrawn: 0, calls: 0, triangles: 0, paintMs: 0, coveredTerrain: 0, coveredArt: 0, hidden: {}, megabytes: 0, built: 0, dropped: 0 },
  };
  let state = null;
  const active = () => {
    if (state === null) state = A.enabled() && N.flag('terrain') !== '0';
    return state && T.sections.length > 0;
  };

  // --- sections -----------------------------------------------------------------------------
  // spec: { rect: [x0, z0, x1, z1], feather: 8, outline: 0, replaces: /re/, keep: /re/, note }
  function section(c, spec) {
    if (!spec || !Array.isArray(spec.rect) || spec.rect.length !== 4) throw Error('a.terrain() needs rect: [x0, z0, x1, z1]');
    const [xa, za, xb, zb] = spec.rect, r = { x0: Math.min(xa, xb), x1: Math.max(xa, xb), z0: Math.min(za, zb), z1: Math.max(za, zb) };
    for (const p of [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]]) A.allowed(c, p[0], p[1], { outline: spec.outline });   // a zone paints its own ground (and unowned outline, if it says so)
    if (r.x1 - r.x0 < 4 || r.z1 - r.z0 < 4) throw Error('a.terrain(): the section is smaller than 4 m');
    const s = { zone: c.zone, note: spec.note || '', rect: r, feather: Math.max(2, spec.feather ?? 8), replaces: spec.replaces instanceof RegExp ? spec.replaces : null,
      keep: spec.keep instanceof RegExp ? spec.keep : null, paint: spec.paint || null, counts: { terrain: 0, art: 0 } };
    if (state !== false && N.flag('terrain') !== '0') T.sections.push(s);
    return s;
  }
  A.extensions.push((a, c) => { a.terrain = spec => section(c, spec); a.groundTint = spec => groundTint(c, spec); a.ground = spec => groundShape(c, spec); });

  // M043: ground a zone lays itself where the M015 world had none: paving (or earth, or turf) the painter reads
  // like the game's own flat ground shapes, laid over them (the last word), with the same wandering, fraying joins.
  // Only where a section paints the ground: elsewhere it does nothing.
  //     a.ground({ rect: [x0, z0, x1, z1] | poly: [[x, z], ...] (convex), layer: 'cobble' | 'paver' | 'earth' | 'grass', note })
  function groundShape(c, spec) {
    const layer = spec && { grass: 0, earth: 2, cobble: 3, paver: 4 }[spec.layer];
    if (layer === undefined) throw Error('a.ground() needs layer: grass, earth, cobble or paver');
    let poly = spec.poly;
    if (!poly && Array.isArray(spec.rect)) { const [x0, z0, x1, z1] = spec.rect; poly = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; }
    if (!Array.isArray(poly) || poly.length < 3) throw Error('a.ground() needs rect or poly');
    for (const p of poly) A.allowed(c, p[0], p[1], {});
    for (let i = 1; i < poly.length - 1; i++) T.shapes.push({ layer, y: Infinity, v: [poly[0].slice(0, 2), poly[i].slice(0, 2), poly[i + 1].slice(0, 2)], trail: false, zone: c.zone, note: spec.note || '' });
  }

  // M043: a soft-edged rectangle in which the painted ground takes another tint (r, g, b multipliers of the zone's),
  // ramping in over `ramp` metres from its edges: Royal Haven's centre paved in a darker, cooler stone than the
  // East Gate's yard (the Style Bible wants the town one step darker than the heroes). Outside every region the
  // multiplier is exactly 1: nothing else changes.
  //     a.groundTint({ rect: [x0, z0, x1, z1], tint: [r, g, b], ramp: 8, note })
  function groundTint(c, spec) {
    if (!spec || !Array.isArray(spec.rect) || !Array.isArray(spec.tint)) throw Error('a.groundTint() needs rect and tint');
    const [xa, za, xb, zb] = spec.rect, r = { x0: Math.min(xa, xb), x1: Math.max(xa, xb), z0: Math.min(za, zb), z1: Math.max(za, zb) };
    for (const p of [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]]) A.allowed(c, p[0], p[1], {});
    const t = { zone: c.zone, note: spec.note || '', rect: r, tint: spec.tint.slice(0, 3), ramp: Math.max(0.5, spec.ramp ?? 8) };
    T.tints.push(t); return t;
  }

  // --- coverage: how deep inside the painted ground is a point? --------------------------------
  // One coarse grid (1 m) over the bounding box of all sections: the distance to the nearest point
  // that is not in any section. Sections that touch count as one ground.
  function buildCover() {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, feather = 0;
    for (const s of T.sections) { x0 = Math.min(x0, s.rect.x0); x1 = Math.max(x1, s.rect.x1); z0 = Math.min(z0, s.rect.z0); z1 = Math.max(z1, s.rect.z1); feather = Math.max(feather, s.feather); }
    x0 = Math.floor(x0) - 2; z0 = Math.floor(z0) - 2; x1 = Math.ceil(x1) + 2; z1 = Math.ceil(z1) + 2;
    const w = x1 - x0, h = z1 - z0, d = new Float32Array(w * h).fill(1e6), fz = new Float32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = x0 + i + 0.5, z = z0 + j + 0.5; let f = 0;
      for (const s of T.sections) if (x > s.rect.x0 && x < s.rect.x1 && z > s.rect.z0 && z < s.rect.z1) f = Math.max(f, s.feather);
      if (!f) d[j * w + i] = 0; fz[j * w + i] = f;
    }
    const R2 = Math.SQRT2;                                                  // two-pass chamfer distance, metres
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i; let v = d[k];
      if (i > 0) v = Math.min(v, d[k - 1] + 1); if (j > 0) { v = Math.min(v, d[k - w] + 1); if (i > 0) v = Math.min(v, d[k - w - 1] + R2); if (i < w - 1) v = Math.min(v, d[k - w + 1] + R2); }
      d[k] = v;
    }
    for (let j = h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) {
      const k = j * w + i; let v = d[k];
      if (i < w - 1) v = Math.min(v, d[k + 1] + 1); if (j < h - 1) { v = Math.min(v, d[k + w] + 1); if (i < w - 1) v = Math.min(v, d[k + w + 1] + R2); if (i > 0) v = Math.min(v, d[k + w - 1] + R2); }
      d[k] = v;
    }
    T.cover = { x0, z0, w, h, d, fz, feather };
  }
  // Metres from (x, z) to the edge of the painted ground (0 = outside). Bilinear in the coarse grid.
  function depthAt(x, z) {
    const C = T.cover, fx = x - C.x0 - 0.5, fz = z - C.z0 - 0.5;
    if (fx < 0 || fz < 0 || fx > C.w - 1.001 || fz > C.h - 1.001) return 0;
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * C.w + i, d = C.d;
    return Math.max(0, (d[k] * (1 - u) + d[k + 1] * u) * (1 - v) + (d[k + C.w] * (1 - u) + d[k + C.w + 1] * u) * v - 0.5);
  }
  // The feather: 0 at the section's edge, 1 where the painted ground is alone. Its line wanders
  // (a straight hand-over would show as a rectangle on the ground).
  const EDGE_WANDER = 0.30;                                                // share of the feather the line may wander
  function coverage(x, z, feather) {
    const d = depthAt(x, z); if (d <= 0) return 0;
    const n = T.noise ? T.noise.fbm(x / 9.5 + 31.7, z / 9.5 - 12.3, 4711, 3) : 0.5;
    const k = (d - feather * EDGE_WANDER * n) / (feather * (1 - EDGE_WANDER));
    return k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
  }
  const featherAt = (x, z) => { const C = T.cover, i = Math.floor(x - C.x0), j = Math.floor(z - C.z0); return i < 0 || j < 0 || i >= C.w || j >= C.h ? 0 : C.fz[j * C.w + i]; };
  const sectionAt = (x, z) => { for (const s of T.sections) if (x >= s.rect.x0 && x <= s.rect.x1 && z >= s.rect.z0 && z <= s.rect.z1) return s; return null; };

  // --- old ground under the painted ground ------------------------------------------------------
  // Ground materials of the M015 world and the painted layer that takes their place.
  const GROUND = { grass: 0, earth: 2, dirt: 2, cobble: 3, paver: 4, stone: 4, brick: 4 };
  // Old floors that must stay visible although they lie lower than the painted ground: the ground gets a hole there.
  const KEEP = /^plank$|Floor|Rug|Runner|Mosaic|Carpet/;
  let holes = [];                                                           // rectangles the painted ground leaves open (house interiors)
  const inHole = (x0, z0, x1, z1) => { for (const h of holes) if (x1 > h.x0 && x0 < h.x1 && z1 > h.z0 && z0 < h.z1) return true; return false; };

  // Is this M015 triangle wholly under the painted ground? (20-world-pack.js asks, once per triangle.)
  // Flat water of the old world, by material name (ponds, tarns, the moat, brooks). Basins standing ON the ground
  // (troughs, fountains: furn*, gardenWater) are furniture, not shores - see gather() in 86-terrain-paint.js.
  T.WATER = /Water|Tarn|Mire(?!Bank)|Moat|Pond|Brook|Stream/;
  function covers(t) {
    const mat = t.mat, land = mat === 'terrain';
    const v = t.v;
    if (!land) {
      if (t.n[1] < 0.9 || T.WATER.test(mat)) return false;                              // water always stays: the painter gives it a bank, it is never ground to replace
      if (GROUND[mat] === undefined) {
        const cx = (v[0][0] + v[1][0] + v[2][0]) / 3, cz = (v[0][2] + v[1][2] + v[2][2]) / 3, s = sectionAt(cx, cz);
        if (!s || !s.replaces || !s.replaces.test(mat)) return false;
      }
    }
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, deep = Infinity, feather = 0;
    for (let i = 0; i < 3; i++) {
      const x = v[i][0], z = v[i][2];
      if (!land && v[i][1] - groundY(x, z) > LIFT - 0.0005 && GROUND[mat] !== undefined) return false;      // ground art lying higher than the painted ground stays (garden beds, steps)
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
      deep = Math.min(deep, depthAt(x, z)); feather = Math.max(feather, featherAt(x, z));
    }
    if (deep <= 0) return false;
    // every point of the triangle must lie past the feather: the corners are `deep` inside, and no point is further from a corner than 0.58 x the longest side
    const edge = Math.max(Math.hypot(v[1][0] - v[0][0], v[1][2] - v[0][2]), Math.hypot(v[2][0] - v[1][0], v[2][2] - v[1][2]), Math.hypot(v[0][0] - v[2][0], v[0][2] - v[2][2]));
    if (deep - 0.58 * edge < (feather || T.cover.feather) + 0.75) return false;
    if (inHole(x0 - 0.6, z0 - 0.6, x1 + 0.6, z1 + 0.6)) return false;
    const s = sectionAt((x0 + x1) / 2, (z0 + z1) / 2);
    if (land) { T.stats.coveredTerrain++; if (s) s.counts.terrain++; } else { T.stats.coveredArt++; if (s) s.counts.art++; }
    return true;
  }

  // Flat M015 ground shapes inside the sections, lowest first: what the painter turns into layers.
  // (The game baked these into its own 0.6 m ground mask and hid them; their corners are real world metres.)
  function collectGround() {
    const C = T.cover, flat = [], seen = {};
    const near = (x, z) => x > C.x0 - 12 && x < C.x0 + C.w + 12 && z > C.z0 - 12 && z < C.z0 + C.h + 12;
    holes = [];
    for (const b of BUILDINGS) {
      if (!near(b.x, b.z) || !Number.isFinite(b.w) || !Number.isFinite(b.d)) continue;
      holes.push({ x0: b.x - b.w / 2 + 0.22, x1: b.x + b.w / 2 - 0.22, z0: b.z - b.d / 2 + 0.22, z1: b.z + b.d / 2 - 0.22, why: b.id });
    }
    for (const t of geometry) {
      const v = t.v, cx = (v[0][0] + v[1][0] + v[2][0]) / 3, cz = (v[0][2] + v[1][2] + v[2][2]) / 3;
      if (!near(cx, cz) || t.n[1] < 0.9 || t.keepInterior || t.mat === 'terrain') continue;
      const lift = Math.max(v[0][1] - groundY(v[0][0], v[0][2]), v[1][1] - groundY(v[1][0], v[1][2]), v[2][1] - groundY(v[2][0], v[2][2]));
      const layer = GROUND[t.mat];
      if (layer !== undefined && (t.bakedLand || lift < LIFT - 0.0005)) { flat.push({ layer, y: v[0][1], v: [[v[0][0], v[0][2]], [v[1][0], v[1][2]], [v[2][0], v[2][2]]], trail: !!t.trailMesh }); continue; }
      if (lift >= LIFT || lift < -0.06 || t.gpuSkip || depthAt(cx, cz) <= 0) continue;
      const s = sectionAt(cx, cz);
      if ((s && s.keep ? s.keep : KEEP).test(t.mat)) {                    // a floor to keep: the ground opens over it
        const x0 = Math.min(v[0][0], v[1][0], v[2][0]), x1 = Math.max(v[0][0], v[1][0], v[2][0]), z0 = Math.min(v[0][2], v[1][2], v[2][2]), z1 = Math.max(v[0][2], v[1][2], v[2][2]);
        if (!inHole(x0 + 0.3, z0 + 0.3, x1 - 0.3, z1 - 0.3)) holes.push({ x0, x1, z0, z1, why: t.mat });
      } else if (!(s && s.replaces && s.replaces.test(t.mat)) && layer === undefined) seen[t.mat] = (seen[t.mat] || 0) + 1;
    }
    flat.sort((a, b) => a.y - b.y);
    for (const g of T.shapes) flat.push(g);                               // M043: a zone's own ground (a.ground) is laid last, over the old shapes
    T.ground = flat; T.holes = holes; T.stats.hidden = seen;               // `hidden`: old flat art that now lies under the ground without being named — check the list
  }

  // --- the layers as one texture array -----------------------------------------------------------
  function makeShared() {
    const TH = N.THREE, n = LAYERS.length, data = new Uint8Array(LAYER_SIZE * LAYER_SIZE * 4 * n);
    for (let l = 0; l < n; l++) {                                           // flat colour until the paint is in
      const f = LAYERS[l].fill, o = l * LAYER_SIZE * LAYER_SIZE * 4;
      for (let i = 0; i < LAYER_SIZE * LAYER_SIZE; i++) { data[o + i * 4] = f[0]; data[o + i * 4 + 1] = f[1]; data[o + i * 4 + 2] = f[2]; data[o + i * 4 + 3] = 128; }
    }
    const tex = new TH.DataArrayTexture(data, LAYER_SIZE, LAYER_SIZE, n);
    tex.format = TH.RGBAFormat; tex.type = TH.UnsignedByteType; tex.colorSpace = TH.NoColorSpace;
    tex.wrapS = tex.wrapT = TH.RepeatWrapping; tex.magFilter = TH.LinearFilter; tex.minFilter = TH.LinearMipmapLinearFilter; tex.generateMipmaps = true;
    tex.anisotropy = N.quality.aniso; tex.needsUpdate = true;
    const v4 = (a, b, c, d) => new TH.Vector4(a, b, c, d);
    T.shared = { texture: tex, data, layers: { value: tex },
      layerA: { value: LAYERS.map(L => v4(1 / L.metres, 1 / L.second, L.built, L.mean)) },
      layerB: { value: LAYERS.map(L => v4(L.tint[0], L.tint[1], L.tint[2], L.wet)) },
      blend: { value: v4(0.55, 0.075, 0, 0) } };
    const done = A.wait(); let left = n;
    // M025: read the paint through WebGL, not a 2D canvas. A canvas keeps its pixels premultiplied by alpha, and a
    // layer's alpha is its HEIGHT: in the deepest pits (alpha near 0) the colour came back black. Hidden under dry
    // grass in M019, those pits showed as black specks once the road was earth again (and as black holes between
    // cobbles). Straight from the decoded image the colour is exact. (Canvas kept as the fallback.)
    const exact = img => {
      const gl = N.renderer && N.renderer.getContext();
      if (!gl || (img.naturalWidth || img.width) !== LAYER_SIZE || (img.naturalHeight || img.height) !== LAYER_SIZE) return null;
      const t = gl.createTexture(), fb = gl.createFramebuffer(), out = new Uint8Array(LAYER_SIZE * LAYER_SIZE * 4);
      try {
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return null;
        gl.readPixels(0, 0, LAYER_SIZE, LAYER_SIZE, gl.RGBA, gl.UNSIGNED_BYTE, out);
        return out;
      } finally {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteTexture(t);
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL);
        N.renderer.resetState();                                              // three.js caches GL state: tell it we touched it
      }
    };
    const put = (l, img) => {
      try {
        let px = null;
        try { px = exact(img); } catch (e) { px = null; }
        if (!px) {
          const c = document.createElement('canvas'); c.width = c.height = LAYER_SIZE;
          const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, LAYER_SIZE, LAYER_SIZE);
          px = g.getImageData(0, 0, LAYER_SIZE, LAYER_SIZE).data;
        }
        data.set(px, l * LAYER_SIZE * LAYER_SIZE * 4);
      } catch (e) { console.warn('Terrain layer ' + LAYERS[l].name + ' not decoded: ' + e.message); }
      if (!--left) { tex.needsUpdate = true; T.ready = true; done(); }
    };
    LAYERS.forEach((L, l) => {
      if (L.img.complete && L.img.naturalWidth) return put(l, L.img);
      L.img.addEventListener('load', () => put(l, L.img), { once: true });
      L.img.addEventListener('error', () => { console.warn('Terrain layer ' + L.name + ' failed to load'); if (!--left) { tex.needsUpdate = true; T.ready = true; done(); } }, { once: true });
    });
  }

  // --- pages ------------------------------------------------------------------------------------
  function pageTexture(bytes, size) {
    const TH = N.THREE, t = new TH.DataTexture(bytes, size, size, TH.RGBAFormat, TH.UnsignedByteType);
    t.colorSpace = TH.NoColorSpace; t.wrapS = t.wrapT = TH.ClampToEdgeWrapping; t.magFilter = TH.LinearFilter; t.minFilter = TH.LinearMipmapLinearFilter; t.generateMipmaps = true;
    t.flipY = false; t.needsUpdate = true; return t;
  }
  function buildPage(page) {
    const TH = N.THREE, t0 = performance.now();
    const maps = T.paint(page);                                             // { A, B, T: Uint8Array((RES + 2)^2 * 4), blend: bool, empty: bool }
    page.maps = maps; page.empty = maps.empty;
    if (maps.empty) return;
    const size = RES + 2;                                                   // one texel of apron on every side: filtering is seamless across pages
    page.mapSize = size / TPM; page.mapX = page.x0 - 1 / TPM; page.mapZ = page.z0 - 1 / TPM;
    page.texA = pageTexture(maps.A, size); page.texB = pageTexture(maps.B, size); page.texT = pageTexture(maps.T, size);
    // the mesh: groundY on a 2 m grid, cut along groundY's own diagonal; smooth normals from its slope
    const n = PAGE / GRID, vn = n + 1, pos = new Float32Array(vn * vn * 3), nrm = new Int8Array(vn * vn * 4);
    for (let j = 0; j < vn; j++) for (let i = 0; i < vn; i++) {
      const x = page.x0 + i * GRID, z = page.z0 + j * GRID, k = j * vn + i;
      pos[k * 3] = x; pos[k * 3 + 1] = groundY(x, z) + LIFT; pos[k * 3 + 2] = z;
      const sx = (groundY(x + GRID, z) - groundY(x - GRID, z)) / (2 * GRID), sz = (groundY(x, z + GRID) - groundY(x, z - GRID)) / (2 * GRID), l = 127 / Math.hypot(sx, 1, sz);
      nrm[k * 4] = Math.round(-sx * l); nrm[k * 4 + 1] = Math.round(l); nrm[k * 4 + 2] = Math.round(-sz * l); nrm[k * 4 + 3] = 64;      // w: tint 1, as the old ground
    }
    const idx = [], alpha = maps.B;
    const covered = (i, j) => {                                             // does any texel of this 2 m cell show the painted ground?
      const a0 = i * GRID * TPM, b0 = j * GRID * TPM;
      for (let b = b0; b <= b0 + GRID * TPM + 1; b++) for (let a = a0; a <= a0 + GRID * TPM + 1; a++) if (alpha[(b * size + a) * 4 + 3] > 0) return true;
      return false;
    };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      if (!covered(i, j)) continue;
      const D = j * vn + i, C = D + 1, Aa = D + vn, B = Aa + 1;             // D (x, z)  C (x+2, z)  A (x, z+2)  B (x+2, z+2); groundY's diagonal is A - C
      idx.push(Aa, B, C, Aa, C, D);
    }
    if (!idx.length) { page.empty = true; return; }
    const g = new TH.BufferGeometry();
    g.setAttribute('position', new TH.BufferAttribute(pos, 3)); g.setAttribute('dfNormal', new TH.BufferAttribute(nrm, 4, true));
    g.setIndex(new TH.BufferAttribute(new Uint16Array(idx), 1)); g.boundingSphere = new TH.Sphere(new TH.Vector3(), Infinity);
    page.material = N.material.terrain(page, T.shared, maps.blend);
    const mesh = page.mesh = new TH.Mesh(g, page.material);
    mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.visible = false;
    mesh.renderOrder = maps.blend ? 50 : 0;                                 // a feathered page blends over the old ground, before any cut-out material
    page.triangles = idx.length / 3;
    let lo = Infinity, hi = -Infinity; for (let k = 1; k < pos.length; k += 3) { lo = Math.min(lo, pos[k]); hi = Math.max(hi, pos[k]); }
    page.center = [page.x0 + PAGE / 2, (lo + hi) / 2, page.z0 + PAGE / 2]; page.extent = [PAGE / 2, (hi - lo) / 2 + 0.1, PAGE / 2];
    T.group.add(mesh);
    if (T.decals) T.decals.build(page);                                     // ruts, litter, moss, tongues: src/next/88-terrain-decals.js
    if (!N.flag('terraindebug')) page.info = null;                          // the painter's work fields are large; only the maps stay
    page.ms = performance.now() - t0; T.stats.paintMs += page.ms; T.stats.built++;
    page.mb = 3 * size * size * 4 * 1.34 / 1048576; T.stats.megabytes += page.mb;
    page.maps = { blend: maps.blend, debug: N.flag('terraindebug') ? maps : null };
  }
  // M029: a page far out of view gives its mesh, maps and decals back; it is painted again (the same) when it comes near.
  function dropPage(page) {
    if (page.mesh) {
      T.group.remove(page.mesh); page.mesh.geometry.dispose(); N.material.forget(page.material); page.material.dispose();
      for (const t of [page.texA, page.texB, page.texT]) if (t) t.dispose();
      page.mesh = page.material = page.texA = page.texB = page.texT = null; T.stats.megabytes -= page.mb || 0;
    }
    if (page.decals) { T.group.remove(page.decals); page.decals.geometry.dispose(); page.decals = null; }
    page.built = false; page.empty = false; page.maps = null; T.stats.dropped++;
  }

  // Called from 90-renderer.js after the assets are set up and BEFORE the world is packed.
  function setup() {
    if (!active()) { T.ready = true; return; }
    const TH = N.THREE;
    buildCover(); collectGround();
    T.group = new TH.Group(); T.group.matrixAutoUpdate = false; N.scene.add(T.group);
    makeShared();
    for (const s of T.sections) {
      for (let ix = Math.floor(s.rect.x0 / PAGE); ix * PAGE < s.rect.x1; ix++) for (let iz = Math.floor(s.rect.z0 / PAGE); iz * PAGE < s.rect.z1; iz++) {
        const key = ix + ',' + iz;
        if (!T.pages.has(key)) { const p = { key, ix, iz, x0: ix * PAGE, z0: iz * PAGE, mesh: null, empty: false, built: false }; T.pages.set(key, p); T.list.push(p); }
      }
    }
    // M029: pages are no longer all painted at start-up. A page is painted when it comes into view (at once, so the
    // frame never shows it missing), or a little before: the view box widened by AHEAD metres, one page per frame;
    // it is dropped again when it lies DROP metres outside the view. The painter's world data (roads, things, water,
    // rock) is gathered NOW, once, so a page painted later is painted exactly as it would have been at start-up.
    T.worldData();
    for (const p of T.list) {
      const cx = p.x0 + PAGE / 2, cz = p.z0 + PAGE / 2, y = groundY(cx, cz);
      p.center = [cx, y, cz]; p.extent = [PAGE / 2, 40, PAGE / 2];             // before painting: a generous box (heights are not known yet)
    }
    if (N.flag('terrainall') === '1') for (const p of T.list) { buildPage(p); p.built = true; }   // the M028 way, for comparison
  }
  const AHEAD = 70, DROP = 170;

  // Once per frame: which pages are in view.
  function update(scene, below) {
    const st = T.stats; st.pagesDrawn = st.calls = st.triangles = 0;
    if (!T.group) return;
    const show = scene === 0 && !below;
    let next = null, nextD = Infinity;
    for (const p of T.list) {
      if (!p.built) {
        if (show && inViewBox(p, 1.5)) { buildPage(p); p.built = true; }      // in view: now
        else if (inViewBox(p, AHEAD)) { const d = Math.hypot(p.center[0] - camera.x, p.center[2] - camera.z); if (d < nextD) { nextD = d; next = p; } }
      } else if (!inViewBox(p, DROP) && (p.mesh || p.decals)) dropPage(p);
    }
    if (next) { buildPage(next); next.built = true; }                       // ahead of the party: one page a frame
    st.pages = 0; for (const p of T.list) if (p.built && !p.empty) st.pages++;
    for (const p of T.list) {
      if (!p.mesh) continue;
      const on = show && inViewBox(p, 1.5);
      p.mesh.visible = on;
      if (on) { st.pagesDrawn++; st.calls++; st.triangles += p.triangles; }
    }
    if (T.decals) T.decals.update(show, st);
  }
  function applyQuality() { if (T.shared && T.shared.texture.anisotropy !== N.quality.aniso) { T.shared.texture.anisotropy = N.quality.aniso; T.shared.texture.needsUpdate = true; } }

  function report() {
    return { active: active(), ready: T.ready, sections: T.sections.map(s => ({ zone: s.zone, note: s.note, rect: s.rect, feather: s.feather, oldTerrain: s.counts.terrain, oldArt: s.counts.art })),
      pages: T.stats.pages, pagesKnown: T.list.length, pagesPainted: T.stats.built, pagesDropped: T.stats.dropped, pagesDrawn: T.stats.pagesDrawn, calls: T.stats.calls, triangles: T.stats.triangles, paintMs: Math.round(T.stats.paintMs),
      megabytes: +(T.stats.megabytes + (T.shared ? LAYERS.length * LAYER_SIZE * LAYER_SIZE * 4 * 1.34 / 1048576 : 0)).toFixed(1),
      coveredTerrainTriangles: T.stats.coveredTerrain, coveredArtTriangles: T.stats.coveredArt, holes: (T.holes || []).length, hiddenUnnamed: T.stats.hidden,
      decals: T.decals ? T.decals.report() : null };
  }

  Object.assign(T, { active, setup, update, covers, depthAt, coverage, featherAt, sectionAt, report, applyQuality, GROUND,
    hide() { if (T.group) T.group.visible = false; } });
  N.terrain = T;
})();
// Dark Fall 3D — next renderer, painting the ground (N120, M019, Fable input 4).
//
// One 64 m page of ground is painted here, once, at 4 texels per metre, from data the game
// already has — never from a formula of this file's own, and never as uniform noise:
//
//   what the ground is made of   the game's flat ground shapes (streets, roads, yards — the ones M015
//                                baked into its 0.6 m mask), in real world metres
//   where feet and carts go      TRAILS and STREET_RECTS: a worn pale middle, two ruts that wander,
//                                hollows in the ruts, trampled dry grass beside the road
//   what stands on it            `solids` and every placed asset: bare damp earth at the foot of walls,
//                                trunks, rocks and posts; rubble round stone; leaf litter under crowns
//   where the sun does not dry   the shade those things throw at the zone's own sun: moss, darker green
//   how steep it is              ridgeGrade(): thin turf, earth and scree on slopes
//   how wooded it is             forestDensity(): litter and deeper tones
//   water                        flat water of the old world: a wet dark band round it
//
// The standing rule (natural, hand-made) is built in:
//   - no straight or even borders: every join is moved by slow noise (it wanders) and by fine noise
//     (it frays), built paving a little, grown ground a lot; grass reaches into roads in tongues;
//     paving thins out into earth over a metre or two instead of ending on a line
//   - no visible tiling: the large-scale tint map changes value and warmth over 3, 12 and 40 m
//   - joins are finished in the shader by the layers' own height: the maps here only say "about
//     half and half here", the paint decides stone by stone and blade by blade
//
// Output per page (RES + 2 texels square, one texel of apron):
//   A  dry grass, earth, cobble, paver        B  litter / moss, scree, mud, coverage
//   T  tint r, g, b (128 = as painted), hollow (holds water first when it rains)
(() => {
  'use strict';
  const N = DF_NEXT, A = N.assets, T = N.terrain;
  const PAGE = T.PAGE, TPM = T.TPM, RES = T.RES, MG = 8, W = (PAGE + 2 * MG) * TPM, CELL = 1 / TPM;

  // --- noise (value noise on an integer lattice; the same everywhere, so pages meet without a seam) ---
  const hash = (i, j, s) => { let a = Math.imul(i + 7919, 374761393) ^ Math.imul(j + 104729, 668265263) ^ Math.imul(s + 1013, 2246822519); a = Math.imul(a ^ (a >>> 13), 1274126177); return ((a ^ (a >>> 16)) >>> 0) / 4294967296; };
  function vnoise(x, z, s) {
    const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
    return (hash(i, j, s) * (1 - su) + hash(i + 1, j, s) * su) * (1 - sv) + (hash(i, j + 1, s) * (1 - su) + hash(i + 1, j + 1, s) * su) * sv;
  }
  function fbm(x, z, s, oct) { let o = 0, a = 1, t = 0; for (let k = 0; k < oct; k++) { o += a * vnoise(x, z, s + k * 131); t += a; a *= 0.5; x = x * 2.03 + 17.1; z = z * 2.03 - 9.4; } return o / t; }
  const ridged = (x, z, s) => 1 - Math.abs(2 * vnoise(x, z, s) - 1);
  T.noise = { hash, vnoise, fbm, ridged };
  const sstep = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;

  // --- what kind of country is it? ---------------------------------------------------------------
  // Paint settings per zone, blended along the world's west -> east axis like the zone looks.
  //   wander   metres a join of grown ground may move        fray     fine raggedness of joins
  //   dry      how much pale dry grass                        litter   leaf litter and moss everywhere
  //   vary     strength of the large-scale value variation   tint     the zone's own ground colour
  //   wear     how strongly traffic shows
  //   road     M025: how dark and worn a cart road's track is (0 = M019's pale road; the Classic plains road is a dark,
  //            worn track: earth darkened by traffic and damp, the ruts darker still, no pale trodden middle)
  //   ruts     M031: how plainly a cart road's ruts read from the game camera (0 = as M030). At 1: deeper ruts with a
  //            pale lip of pushed-up earth, a grass ridge between them along most of the road, gravel in patches, and
  //            a band of worn-thin grass beside the road so the earth does not stop at a hard line
  const ZONES = {
    haven:     { wander: 0.24, fray: 0.55, dry: 0.20, litter: 0.00, vary: 0.80, wear: 0.75, tint: [1.00, 0.985, 0.95] },
    plains:    { wander: 1.70, fray: 1.00, dry: 0.62, litter: 0.00, vary: 1.00, wear: 1.00, tint: [1.00, 1.00, 0.97], road: 1, meadow: 1, openWood: 0.7, ruts: 1 },
    wildEntry: { wander: 1.20, fray: 1.00, dry: 0.22, litter: 0.38, vary: 1.00, wear: 0.80, tint: [0.92, 0.98, 0.96] },
    wildDeep:  { wander: 1.20, fray: 1.00, dry: 0.05, litter: 0.62, vary: 0.90, wear: 0.60, tint: [0.80, 0.88, 0.88] },
    castle:    { wander: 0.60, fray: 0.80, dry: 0.35, litter: 0.10, vary: 0.90, wear: 0.60, tint: [0.86, 0.88, 0.92] },
  };
  const ORDER = ['haven', 'plains', 'wildEntry', 'wildDeep', 'castle'], KEYS = ['wander', 'fray', 'dry', 'litter', 'vary', 'wear', 'road', 'meadow', 'openWood', 'ruts'];
  function country(x, z) {
    const w = N.look.weightsAt(x).slice();
    // Inside the town wall the ground is the town's, right up to the wall (the lighting blends over 20 m; paving does not).
    const town = x <= TOWN.maxX && x >= TOWN.minX && z >= TOWN.minZ && z <= TOWN.maxZ ? 1 - sstep(TOWN.maxX - 0.8, TOWN.maxX + 1.2, x) : 0;
    const rest = (1 - town) / Math.max(1e-6, 1 - w[0]); for (let i = 1; i < 5; i++) w[i] = w[0] >= 0.999 ? (i === 1 ? 1 - town : 0) : w[i] * rest; w[0] = town;
    const o = { town, tint: [0, 0, 0] }; for (const k of KEYS) o[k] = 0;
    for (let i = 0; i < 5; i++) { const Z = ZONES[ORDER[i]], k = w[i]; if (k <= 0) continue; for (const q of KEYS) o[q] += (Z[q] || 0) * k; o.tint[0] += Z.tint[0] * k; o.tint[1] += Z.tint[1] * k; o.tint[2] += Z.tint[2] * k; }
    return o;
  }

  // --- small array tools ---------------------------------------------------------------------------
  const F = () => new Float32Array(W * W);
  // A slow field: fn(x, z) evaluated every `step` cells and filled in between (cheap for anything wider than 2 m).
  function field(ox, oz, step, fn) {
    const n = Math.ceil((W - 1) / step) + 1, coarse = new Float32Array(n * n), out = F();
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) coarse[j * n + i] = fn(ox + (i * step + 0.5) * CELL, oz + (j * step + 0.5) * CELL);
    if (step === 1) return coarse;
    for (let j = 0; j < W; j++) { const fj = j / step, j0 = Math.min(n - 2, Math.floor(fj)), v = fj - j0;
      for (let i = 0; i < W; i++) { const fi = i / step, i0 = Math.min(n - 2, Math.floor(fi)), u = fi - i0, k = j0 * n + i0;
        out[j * W + i] = (coarse[k] * (1 - u) + coarse[k + 1] * u) * (1 - v) + (coarse[k + n] * (1 - u) + coarse[k + n + 1] * u) * v; } }
    return out;
  }
  function blur(a, r) {                                                    // box blur, twice (close to a Gaussian), radius in cells
    if (r < 1) return a;
    const tmp = F();
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < W; j++) { let s = 0; const row = j * W;
        for (let i = -r; i <= r; i++) s += a[row + Math.min(W - 1, Math.max(0, i))];
        for (let i = 0; i < W; i++) { tmp[row + i] = s / (2 * r + 1); s += a[row + Math.min(W - 1, i + r + 1)] - a[row + Math.max(0, i - r)]; } }
      for (let i = 0; i < W; i++) { let s = 0;
        for (let j = -r; j <= r; j++) s += tmp[Math.min(W - 1, Math.max(0, j)) * W + i];
        for (let j = 0; j < W; j++) { a[j * W + i] = s / (2 * r + 1); s += tmp[Math.min(W - 1, j + r + 1) * W + i] - tmp[Math.max(0, j - r) * W + i]; } }
    }
    return a;
  }
  // Distance (metres) from every cell to the nearest cell where mask > 0.5; capped at `cap`.
  function distance(mask, cap) {
    const d = F(), big = cap * TPM, R2 = Math.SQRT2;
    for (let k = 0; k < W * W; k++) d[k] = mask[k] > 0.5 ? 0 : big;
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const k = j * W + i; let v = d[k]; if (v === 0) continue;
      if (i > 0) v = Math.min(v, d[k - 1] + 1); if (j > 0) { v = Math.min(v, d[k - W] + 1); if (i > 0) v = Math.min(v, d[k - W - 1] + R2); if (i < W - 1) v = Math.min(v, d[k - W + 1] + R2); } d[k] = v; }
    for (let j = W - 1; j >= 0; j--) for (let i = W - 1; i >= 0; i--) { const k = j * W + i; let v = d[k]; if (v === 0) continue;
      if (i < W - 1) v = Math.min(v, d[k + 1] + 1); if (j < W - 1) { v = Math.min(v, d[k + W] + 1); if (i < W - 1) v = Math.min(v, d[k + W + 1] + R2); if (i > 0) v = Math.min(v, d[k + W - 1] + R2); } d[k] = v; }
    for (let k = 0; k < W * W; k++) d[k] *= CELL;
    return d;
  }
  // Fill a convex polygon (world metres) into a grid.
  function fillPoly(a, ox, oz, pts, value, max) {
    const n = pts.length; let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
    const i0 = Math.max(0, Math.floor((x0 - ox) * TPM)), i1 = Math.min(W - 1, Math.ceil((x1 - ox) * TPM)), j0 = Math.max(0, Math.floor((z0 - oz) * TPM)), j1 = Math.min(W - 1, Math.ceil((z1 - oz) * TPM));
    if (i0 > i1 || j0 > j1) return;
    let area = 0; for (let k = 0; k < n; k++) { const p = pts[k], q = pts[(k + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sgn = area >= 0 ? 1 : -1;
    for (let j = j0; j <= j1; j++) { const z = oz + (j + 0.5) * CELL;
      for (let i = i0; i <= i1; i++) { const x = ox + (i + 0.5) * CELL; let inside = true;
        for (let k = 0; k < n; k++) { const p = pts[k], q = pts[(k + 1) % n]; if (((q[0] - p[0]) * (z - p[1]) - (q[1] - p[1]) * (x - p[0])) * sgn < -1e-9) { inside = false; break; } }
        if (inside) a[j * W + i] = max ? Math.max(a[j * W + i], value) : value; } }
  }
  const boxCorners = (x, z, w, d, angle) => { const c = Math.cos(angle || 0), s = Math.sin(angle || 0); return [[-w, -d], [w, -d], [w, d], [-w, d]].map(([a, b]) => [x + a * c + b * s, z - a * s + b * c]); };
  function hull(pts) {                                                     // convex hull (monotone chain)
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }

  // --- data of the game, gathered once ---------------------------------------------------------------
  let world = null;
  const WATER = T.WATER;
  function gather() {
    const C = T.cover, near = (x, z, m) => x > C.x0 - m && x < C.x0 + C.w + m && z > C.z0 - m && z < C.z0 + C.h + m;
    const rock = [], water = [];
    for (const t of geometry) {
      const v = t.v, cx = (v[0][0] + v[1][0] + v[2][0]) / 3, cz = (v[0][2] + v[1][2] + v[2][2]) / 3;
      if (!near(cx, cz, 12)) continue;
      if (t.ridgeGround && t.mat !== 'terrain') rock.push([[v[0][0], v[0][2]], [v[1][0], v[1][2]], [v[2][0], v[2][2]]]);        // the cut-away mountain keeps its own rock
      else if (WATER.test(t.mat) && t.n[1] > 0.9) {
        // a basin (trough, fountain) stands on the ground: its water is above the ground at every corner. A pond's sheet runs INTO the ground.
        const basin = /^furn|^gardenWater/.test(t.mat) || v.every(p => p[1] - groundY(p[0], p[2]) > 0.3 && /^(furn|garden(?!Canopy))/.test(t.mat));
        if (!basin) water.push({ poly: [[v[0][0], v[0][2]], [v[1][0], v[1][2]], [v[2][0], v[2][2]]], y: v[0][1] });
      }
    }
    // roads: every stretch of a trail or street as a segment with its half width
    const roads = [];
    for (const [ti, t] of TRAILS.entries()) { let s = 0;
      for (let i = 1; i < t.points.length; i++) { const a = t.points[i - 1], b = t.points[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (l > 0.01 && (near(a[0], a[1], 20) || near(b[0], b[1], 20) || (Math.min(a[0], b[0]) < C.x0 + C.w && Math.max(a[0], b[0]) > C.x0 && Math.min(a[1], b[1]) < C.z0 + C.h && Math.max(a[1], b[1]) > C.z0)))
          roads.push({ ax: a[0], az: a[1], bx: b[0], bz: b[1], len: l, half: (t.width || 2) / 2, s0: s, id: ti * 7 + 1, street: 0, mat: t.mat || 'dirt' });
        s += l; } }
    for (const [si, r] of STREET_RECTS.entries()) { if (!near(r.x, r.z, Math.max(r.w, r.d) / 2 + 8)) continue;
      const along = r.w >= r.d, h = (along ? r.w : r.d) / 2, half = (along ? r.d : r.w) / 2;
      roads.push({ ax: along ? r.x - h : r.x, az: along ? r.z : r.z - h, bx: along ? r.x + h : r.x, bz: along ? r.z : r.z + h, len: 2 * h, half, s0: 0, id: 5000 + si * 7, street: 1, mat: r.material }); }
    // things that stand on the ground: footprint (corners), height, kind
    const things = [];
    for (const s of solids) {
      if (s.dfAsset || !near(s.x, s.z, 14)) continue;
      const long = Math.max(s.w, s.d), short = Math.min(s.w, s.d);
      things.push({ poly: boxCorners(s.x, s.z, s.w, s.d, s.angle), h: long > 3 && short < 1.2 ? 4.4 : long < 0.9 ? 2.2 : 5.0, kind: 'old', r: long });
    }
    for (const q of A.instances) {
      if (!near(q.x, q.z, 14) || A.sceneOf(q.x)) continue;
      const def = q.def, type = def.type, top = def.bounds.max[1] * q.sy, cs = Math.cos(q.rot), sn = Math.sin(q.rot);
      const at = (lx, lz) => [q.x + lx * q.sx * cs + lz * q.sz * sn, q.z - lx * q.sx * sn + lz * q.sz * cs];
      const boxes = (def.collision || []).map(b => ({ poly: boxCorners(...at(b.x, b.z), b.w * q.sx, b.d * q.sz, q.rot + (b.angle || 0)), h: Math.min(top, (b.h || top) * q.sy) }));
      if (type === 'ground-cover') {                                   // M026: under drifts of long grass and nettles the ground is lush and green
        if (def.lush) things.push({ lush: [q.x, q.z, def.lush * q.scale], kind: 'lush' });
        continue;
      }
      if (!boxes.length) { if (q.scale < 0.3) continue; const f = def.footprint || { w: 0.4, d: 0.4 }; boxes.push({ poly: boxCorners(q.x, q.z, f.w * q.sx * 0.7, f.d * q.sz * 0.7, q.rot), h: top }); }
      for (const b of boxes) things.push({ poly: b.poly, h: b.h, kind: type, r: def.bounds.radius * q.scale, small: q.scale < 0.45 });
      if (type === 'tree' && q.scale > 0.3) things.push({ crown: [q.x, q.z, def.bounds.radius * Math.max(q.sx, q.sz) * 0.78, top * 0.62], kind: 'crown' });
      for (const sk of def.skirt || []) { const p = at(sk.x, sk.z); things.push({ skirt: [p[0], p[1], sk.r * q.scale, sk.layer || 'earth', sk.k ?? 1], kind: 'skirt' }); }   // an asset may ask for its own ground (rubble fan, trodden doorstep)
    }
    world = { rock, water, roads, things };
  }

  // Where the traffic of a cart road runs (shared with the decals, so painted ruts and rut decals agree):
  //   offset   how far the middle of the traffic lies from the road's middle at distance s along it
  //   track    half the gauge of the ruts there        on(side)   is there a rut on that side? (0..1)
  //   pond     does the rut hold a puddle there? (0..1)
  const along = (s, id, f, seed) => vnoise(s * f + id * 3.71, id * 0.37, seed);
  const R = T.road = {
    offset: (s, id, half) => 0.55 * (along(s, id, 1 / 13, 101) - 0.5) * Math.min(2, half),
    track: (s, id) => 0.82 + 0.3 * (along(s, id, 1 / 9, 107) - 0.5),
    on: (side, s, id) => side > 0 ? sstep(0.30, 0.50, along(s, id, 1 / 10, 109)) : sstep(0.28, 0.48, along(s, id + 3, 1 / 12, 113)),
    pond: (s, id) => sstep(0.70, 0.84, along(s, id + 7, 1 / 4.6, 131)),
  };
  T.worldData = () => { if (!world) gather(); return world; };

  // --- one page -----------------------------------------------------------------------------------
  function paint(page) {
    if (!world) gather();
    const ox = page.x0 - MG, oz = page.z0 - MG, size = RES + 2, off = MG * TPM - 1;      // work grid -> map: map texel (a, b) = work cell (a + off, b + off)
    // 0. coverage first: a page that the sections hardly touch is not painted at all
    const cov = field(ox, oz, 1, (x, z) => { const f = T.featherAt(x, z); return f ? T.coverage(x, z, f) : 0; });
    let any = false; for (let k = 0; k < W * W && !any; k++) if (cov[k] > 0) any = true;
    if (!any) return { empty: true };
    const hole = F(), rockM = F();
    for (const h of T.holes) fillPoly(hole, ox, oz, [[h.x0, h.z0], [h.x1, h.z0], [h.x1, h.z1], [h.x0, h.z1]], 1);
    for (const t of world.rock) fillPoly(rockM, ox, oz, t, 1);
    const rockD = distance(rockM, 6);

    // 1. what the ground is made of: the game's flat shapes, lowest first -> one class per cell
    const cls = new Uint8Array(W * W), tmp = F();                           // 0 grass, 2 earth, 3 cobble, 4 paver (layer numbers)
    for (const g of T.ground) {
      if (Math.max(g.v[0][0], g.v[1][0], g.v[2][0]) < ox || Math.min(g.v[0][0], g.v[1][0], g.v[2][0]) > ox + W * CELL || Math.max(g.v[0][1], g.v[1][1], g.v[2][1]) < oz || Math.min(g.v[0][1], g.v[1][1], g.v[2][1]) > oz + W * CELL) continue;
      tmp.fill(-1); fillPoly(tmp, ox, oz, g.v, g.layer);
      for (let k = 0; k < W * W; k++) if (tmp[k] >= 0) cls[k] = tmp[k];
    }
    // 2. slow fields
    const zoneOf = field(ox, oz, 8, (x, z) => country(x, z).town);          // 1 inside the town wall
    // the page's own country outside the town wall (settings change slowly: one set per page; the town is blended in per cell)
    const P = country(Math.max(page.x0 + PAGE / 2, TOWN.maxX + 30), page.z0 + PAGE / 2), H = ZONES.haven;
    const lerp = (a, b, k) => a + (b - a) * k;
    const wx = field(ox, oz, 4, (x, z) => (fbm(x / 13, z / 13, 11, 3) - 0.5) * 2.4), wz = field(ox, oz, 4, (x, z) => (fbm(x / 13 + 40, z / 13 + 7, 23, 3) - 0.5) * 2.4);
    const fine = field(ox, oz, 1, (x, z) => fbm(x / 1.45, z / 1.45, 37, 2)), mid = field(ox, oz, 2, (x, z) => fbm(x / 3.4, z / 3.4, 41, 3));
    const big = field(ox, oz, 8, (x, z) => fbm(x / 38, z / 38, 53, 2)), med = field(ox, oz, 4, (x, z) => fbm(x / 12.5, z / 12.5, 59, 3));
    const hue = field(ox, oz, 4, (x, z) => fbm(x / 17, z / 17, 67, 3)), dryN = field(ox, oz, 2, (x, z) => fbm((x * 0.78 + z * 0.62) / 24, (z * 0.78 - x * 0.62) / 6.5, 71, 3));   // dry grass lies in long locks across the wind
    const tongue = field(ox, oz, 1, (x, z) => ridged(x / 2.3 + 0.35 * Math.sin(z * 0.9), z / 2.3, 83) * 0.6 + 0.4 * vnoise(x / 0.9, z / 0.9, 89));
    const slope = field(ox, oz, 4, (x, z) => ridgeGrade(x, z)), wood = field(ox, oz, 8, (x, z) => forestDensity(x, z));

    // 3. joins that wander: every class is read where a slow noise has pushed it
    const mask = l => { const m = F();
      for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const k = j * W + i, town = zoneOf[k], amp = lerp(P.wander, H.wander, town) * TPM;
        const a = Math.min(W - 1, Math.max(0, Math.round(i + wx[k] * amp))), b = Math.min(W - 1, Math.max(0, Math.round(j + wz[k] * amp)));
        m[k] = cls[b * W + a] === l ? 1 : 0; }
      return m; };
    const earthM = mask(2), cobbleM = mask(3), paverM = mask(4);
    const hasCobble = cobbleM.some(v => v > 0), hasPaver = paverM.some(v => v > 0);
    // paving that thins out: how deep inside / how far outside its own area a cell is
    const thin = (m, has) => { if (!has) return m; const din = distance(m.map(v => 1 - v), 4), dout = distance(m, 4), o = F(); for (let k = 0; k < W * W; k++) o[k] = m[k] > 0.5 ? din[k] : -dout[k]; return o; };
    const cobbleS = thin(cobbleM, hasCobble), paverS = thin(paverM, hasPaver);
    blur(earthM, 3);

    // 4. roads: for every cell the nearest stretch of road — how far off its (wandering) middle, how far along
    const rdD = F().fill(99), rdS = F(), rdH = F(), rdK = new Int16Array(W * W), rdTx = F(), rdTz = F(), rdStreet = new Uint8Array(W * W);
    for (const r of world.roads) {
      const reach = r.half + 5, tx = (r.bx - r.ax) / r.len, tz = (r.bz - r.az) / r.len;
      const i0 = Math.max(0, Math.floor((Math.min(r.ax, r.bx) - reach - ox) * TPM)), i1 = Math.min(W - 1, Math.ceil((Math.max(r.ax, r.bx) + reach - ox) * TPM));
      const j0 = Math.max(0, Math.floor((Math.min(r.az, r.bz) - reach - oz) * TPM)), j1 = Math.min(W - 1, Math.ceil((Math.max(r.az, r.bz) + reach - oz) * TPM));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = ox + (i + 0.5) * CELL, z = oz + (j + 0.5) * CELL, t = Math.min(r.len, Math.max(0, (x - r.ax) * tx + (z - r.az) * tz));
        const px = r.ax + tx * t, pz = r.az + tz * t, d = Math.hypot(x - px, z - pz), k = j * W + i;
        if (d - r.half < Math.abs(rdD[k]) - rdH[k]) { rdD[k] = ((x - px) * -tz + (z - pz) * tx) >= 0 ? d : -d; rdS[k] = r.s0 + t; rdH[k] = r.half; rdK[k] = r.id; rdTx[k] = tx; rdTz[k] = tz; rdStreet[k] = r.street; }
      }
    }
    // 5. what stands on the ground: its foot, its shade, its crown
    const foot = F(), stone = F(), shade = F(), crown = F(), built = F(), askEarth = F(), askScree = F(), lush = F();
    const sun = N.look.ZONE_LOOK.plains.sun, sdx = -sun[0] / sun[1], sdz = -sun[2] / sun[1];      // where a shadow falls, per metre of height
    for (const t of world.things) {
      if (t.kind === 'crown') { const [cx, cz, r, h] = t.crown, pts = []; for (let a = 0; a < 12; a++) pts.push([cx + Math.cos(a * 0.5236) * r, cz + Math.sin(a * 0.5236) * r]);
        fillPoly(crown, ox, oz, pts, 1, true); fillPoly(shade, ox, oz, pts.map(p => [p[0] + sdx * h, p[1] + sdz * h]), 0.75, true); continue; }
      if (t.kind === 'lush') { const [cx, cz, r] = t.lush, pts = []; for (let a = 0; a < 8; a++) pts.push([cx + Math.cos(a * 0.785) * r, cz + Math.sin(a * 0.785) * r]);
        fillPoly(lush, ox, oz, pts, 1, true); continue; }
      if (t.kind === 'skirt') { const [cx, cz, r, layer, k] = t.skirt, pts = []; for (let a = 0; a < 12; a++) pts.push([cx + Math.cos(a * 0.5236) * r, cz + Math.sin(a * 0.5236) * r]);
        fillPoly(layer === 'scree' ? askScree : askEarth, ox, oz, pts, k, true); continue; }
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const p of t.poly) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
      const reach = t.h * 1.1 + 3; if (x1 + reach < ox || x0 - reach > ox + W * CELL || z1 + reach < oz || z0 - reach > oz + W * CELL) continue;
      fillPoly(foot, ox, oz, t.poly, 1, true);
      if (t.kind === 'rock' || t.kind === 'cliff' || t.kind === 'building-piece' || t.kind === 'building-large' || t.kind === 'landmark') fillPoly(stone, ox, oz, t.poly, 1, true);
      if (t.kind === 'building-piece' || t.kind === 'building-large' || t.kind === 'landmark' || (t.kind === 'old' && t.r > 2.5)) fillPoly(built, ox, oz, t.poly, 1, true);
      if (t.h > 0.6 && !t.small) fillPoly(shade, ox, oz, hull(t.poly.concat(t.poly.map(p => [p[0] + sdx * t.h, p[1] + sdz * t.h]))), 1, true);
    }
    const footD = distance(foot, 5), stoneD = distance(stone, 5), builtD = distance(built, 6);
    blur(shade, 3); blur(crown, 4); blur(askEarth, 2); blur(askScree, 2); blur(lush, 3);
    // water is where the sheet lies above the ground (the old ponds are flat sheets run into the hillside: the shore
    // is where the ground comes up through them, not the sheet's outline)
    let hasWater = false; const waterM = F();
    if (world.water.length) { const tmp = F();
      for (const t of world.water) { tmp.fill(0); fillPoly(tmp, ox, oz, t.poly, 1);
        for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const k = j * W + i; if (tmp[k] > 0 && groundY(ox + (i + 0.5) * CELL, oz + (j + 0.5) * CELL) < t.y + 0.06) waterM[k] = 1; } } }
    for (let k = 0; k < W * W && !hasWater; k++) if (waterM[k] > 0) hasWater = true;
    const waterD = hasWater ? distance(waterM, 5) : null;

    // 6. cell by cell: the seven weights, the tint, the hollow
    const outA = new Uint8Array(size * size * 4), outB = new Uint8Array(size * size * 4), outT = new Uint8Array(size * size * 4);
    let blend = false;
    for (let b = 0; b < size; b++) for (let a = 0; a < size; a++) {
      const i = a + off, j = b + off, k = j * W + i, x = ox + (i + 0.5) * CELL, z = oz + (j + 0.5) * CELL, o = (b * size + a) * 4;
      const town = zoneOf[k], wear = lerp(P.wear, H.wear, town), fray = lerp(P.fray, H.fray, town);
      const f = fine[k] - 0.5, m = mid[k] - 0.5, sh = shade[k];
      const fd = footD[k], damp = Math.exp(-fd / 0.85) * (0.55 + 0.45 * sh) + 0.35 * sh;      // damp: at the foot of things, more on their shaded side

      // -- paving: thins out at its border, earth shows first, single stones last
      let cobble = hasCobble ? sstep(-1.25 - 0.9 * (1 - town), 0.85 + 0.5 * (1 - town), cobbleS[k] + (m * 1.9 + f * 1.3) * fray) * (1 - (1 - town) * 0.5 * sstep(0.35, 0.7, med[k] + m)) : 0;   // outside the wall earth lies over half of it
      // ... and the setts give out a few paces from the wall: first in patches, then for good (the road goes on as worn earth)
      let lostSetts = 0;
      if (cobble > 0 && town < 1) { const dTown = Math.max(TOWN.minX - x, x - TOWN.maxX, TOWN.minZ - z, z - TOWN.maxZ, 0), thin = (1 - town) * sstep(2.5, 11.5, dTown + (m * 4.2 + f * 2.4) * fray);
        lostSetts = thin * sstep(-0.4, 0.9, cobbleS[k] + (m * 1.9 + f * 1.3) * fray); cobble *= 1 - thin; }      // the whole width of the old paving turns to earth, not the half the setts held
      let paver = hasPaver ? sstep(-0.55, 0.45, paverS[k] + (m * 0.9 + f * 0.8) * fray) : 0;
      // -- earth: the road, frayed; grass reaches in from the sides in tongues
      let earth = Math.max(sstep(0.30, 0.70, earthM[k] + (m * 0.85 + f * 0.45) * fray), lostSetts);      // where the setts gave out, the road's earth
      let dry = 0, mud = 0, litter = 0, scree = 0, hollow = 0, value = 1, warm = 0;
      const dRoad = Math.abs(rdD[k]) - rdH[k];                              // < 0 on the road
      if (rdK[k] && dRoad < 3.2) {
        const id = rdK[k], s = rdS[k], half = rdH[k], lat = rdD[k] + R.offset(s, id, half);        // the middle of the traffic wanders
        const inside = clamp01(-dRoad / 1.3);
        if (!rdStreet[k]) {
          // a cart road: grass tongues from the verges, a pale worn middle, two ruts, dry trampled grass beside it
          // the road itself is worn earth across its width, whatever the old world drew there (a wide cart road fully, a footpath faintly)
          earth = Math.max(earth, (1 - town) * (1 - cobble) * (1 - paver) * sstep(0.45, -0.9, dRoad + (m * 1.6 + f * 0.9) * fray) * (0.35 + 0.57 * sstep(1.0, 3.0, half)));
          const edge = sstep(-1.9, -0.1, dRoad) * (1 - sstep(-0.1, 0.5, dRoad));
          earth *= 1 - edge * sstep(0.50, 0.78, tongue[k] + 0.25 * (along(s, id, 1 / 7, 103) - 0.5));
          const rk = P.ruts || 0, track = R.track(s, id), rutw = 0.24 + 0.05 * rk;
          const on1 = R.on(1, s, id), on2 = R.on(-1, s, id);
          const r1 = Math.exp(-(((lat - track) / rutw) ** 2)), r2 = Math.exp(-(((lat + track) / rutw) ** 2));
          const rut = Math.max(r1 * on1, r2 * on2) * inside * earth * wear;
          // here and there grass keeps the ridge between the ruts (M031 ruts: along most of the road, a little narrower)
          const hump = Math.exp(-(((lat + m * 0.5) / (0.34 - 0.04 * rk)) ** 2)) * sstep(lerp(0.56, 0.30, rk), lerp(0.74, 0.52, rk), along(s, id + 5, 1 / 6, 127) + f * 0.6) * inside;
          earth *= 1 - (0.6 + 0.25 * rk) * hump; dry += 0.4 * (1 - 0.5 * rk) * hump;
          if (rk) {                                                                                   // M031: what makes the ruts read
            const lipW = 0.13, lip = Math.max(on1 * Math.exp(-(((Math.abs(lat - track) - rutw * 1.45) / lipW) ** 2)), on2 * Math.exp(-(((Math.abs(lat + track) - rutw * 1.45) / lipW) ** 2)));
            value *= 1 + 0.075 * rk * lip * inside * earth * (1 - hump);                              // earth the wheels pushed up beside each rut: a pale lip
            value *= 1 - 0.13 * rk * rut;                                                             // the rut itself a step darker
            scree = Math.max(scree, rk * 0.55 * inside * earth * (1 - rut) * (1 - hump) * sstep(0.60, 0.80, fine[k] * 0.8 + med[k] * 0.5 + m * 0.3));   // gravel in patches
            if (dRoad > -0.6) earth = Math.max(earth, rk * 0.42 * sstep(1.7, 0.1, dRoad + m * 0.9 + f * 0.5) * sstep(0.42, 0.66, fine[k] + 0.45 * m));   // the verge worn thin: earth showing through
          }
          const pond = R.pond(s, id) * rut, dark = P.road * (1 - town);                                   // dark: M025, a dark worn track (Royal Plains)
          mud += 0.7 * pond * (1 - dark); hollow = Math.max(hollow, 0.45 * rut + 0.55 * pond);         // (a dry plains road: no mud pocks; rain still fills the hollows)
          value *= 1 - 0.11 * rut - 0.08 * pond;
          value *= 1 + 0.10 * (1 - dark) * inside * earth * (1 - rut) * sstep(half * 0.9, half * 0.2, Math.abs(lat));       // the middle is trodden pale
          value *= 1 - dark * earth * (0.17 * sstep(-0.2, -1.6, dRoad + m * 0.8) + 0.08 * rut + 0.05 * sstep(0.45, 0.75, med[k] + f * 0.4));
          dry += 0.70 * sstep(2.6, 0.2, dRoad) * sstep(-0.9, 0.3, dRoad) * sstep(0.38, 0.62, dryN[k] + m * 0.6) * (1 - earth);      // trampled verge
        } else {
          // a town street: worn light along the middle, dirt and moss gathering at its edges
          const mid01 = sstep(half * 0.95, half * 0.25, Math.abs(lat));
          value *= 1 + 0.07 * mid01 * inside - 0.06 * (1 - mid01) * inside;
          const gutter = sstep(-1.1, -0.1, dRoad) * (cobble + paver) * sstep(0.45, 0.70, mid[k] + 0.5 * fine[k] - 0.2);
          earth = Math.max(earth, 0.6 * gutter); hollow = Math.max(hollow, 0.35 * gutter + 0.25 * (cobble + paver) * sstep(0.62, 0.8, mid[k]));
        }
      }
      // -- the foot of things: bare damp earth, rubble by stone, moss in their shade
      const skirt = sstep(0.75, 0.05, fd + m * 0.5 + f * 0.25);
      earth = Math.max(earth, 0.85 * skirt * (1 - cobble) * (1 - paver), askEarth[k] * (0.6 + 0.8 * mid[k]));
      scree = Math.max(scree, 0.8 * sstep(1.25, 0.1, stoneD[k] + m * 1.1 + f * 0.5) * sstep(0.35, 0.6, mid[k] + 0.3 * fine[k]), askScree[k] * (0.45 + 1.1 * mid[k]));
      // (M030) openWood: the open-grown trees of a meadow (the Plains) stand in grass, not on a floor of dead leaves — litter
      // under their crowns is a few patches near the trunk, so a stand does not sit on a dark brown disc
      const ow = 1 - (P.openWood || 0) * (1 - town), owC = ow + (1 - ow) * sstep(2.2, 0.6, footD[k] + 0.9 * (fine[k] - 0.5));   // litter only within ~2 m of a trunk
      litter = Math.max(litter, sh * sstep(0.42, 0.66, mid[k] + 0.35 * fine[k] + 0.25 * sh) * (0.55 + 0.45 * sstep(2.5, 0.3, builtD[k])) * ow,
                        crown[k] * sstep(0.34, 0.60, mid[k] * 0.7 + fine[k] * 0.5 + 0.35 * crown[k]) * 0.9 * owC, lerp(P.litter, H.litter, town) * 1.6 * sstep(0.45, 0.7, mid[k]), 0.8 * wood[k] * sstep(0.3, 0.6, mid[k]));
      // -- slope: turf thins, earth and broken stone show; and at the old rock of a mountain the scree comes down to meet it
      const steep = sstep(0.16, 0.42, slope[k] + m * 0.12), nearRock = sstep(4.5, 0.4, rockD[k] + m * 2.2);
      scree = Math.max(scree, 0.9 * steep * sstep(0.35, 0.6, mid[k] + fine[k] * 0.4), 0.85 * nearRock * sstep(0.3, 0.62, mid[k] + fine[k] * 0.5 + 0.3 * nearRock));
      earth = Math.max(earth, 0.6 * sstep(0.10, 0.30, slope[k]) * sstep(0.40, 0.65, fine[k] + m), 0.5 * nearRock * sstep(0.5, 0.75, fine[k] + 0.5));
      // -- water: a wet dark band, mud at the edge
      if (waterD) { const wd = waterD[k] + m * 0.7, bank = sstep(1.9, 0.15, wd); mud = Math.max(mud, bank * 0.95); value *= 1 - 0.30 * sstep(3.2, 0.3, wd); hollow = Math.max(hollow, bank * 0.8); }
      // -- dry grass: pale patches where it is open and sunny, none where it is damp or shaded
      const open = (1 - sh) * (1 - clamp01(damp * 1.4)) * (1 - crown[k]);
      // (a broad, gentle amount: the layers' own heights then mix pale and green blade by blade — never a patch with an outline)
      const dryK = lerp(P.dry, H.dry, town);
      dry = Math.max(dry, clamp01(0.5 + (dryN[k] - 0.5) * 2.6 + m * 0.45 + (big[k] - 0.5) * 0.8) * open * (0.25 + dryK));
      dry *= 1 - steep * 0.5;
      dry *= 1 - 0.85 * lush[k];                                            // M026: deep green turf under the drifts (the Classic meadow's dark underlayer)
      // -- order of rights: paving over earth, earth over growth
      paver = clamp01(paver); cobble = clamp01(cobble) * (1 - paver);
      earth = clamp01(earth) * (1 - 0.92 * Math.max(cobble, paver)); mud = clamp01(mud) * (1 - 0.8 * Math.max(cobble, paver)); scree = clamp01(scree) * (1 - Math.max(cobble, paver));
      litter = clamp01(litter) * (1 - 0.5 * earth) * (1 - 0.96 * Math.max(cobble, paver));      // (leaf litter must not fill the joints of paving: from above it reads as black holes)
      // M025: this line had slipped into the comment above (M019), so pale dry grass was never taken off the road:
      // the road came out half dry grass, paler and narrower than painted, and read late. Dry grass gives way again.
      dry = clamp01(dry) * (1 - earth) * (1 - Math.max(cobble, paver)) * (1 - litter) * (1 - scree);
      earth *= 1 - mud;
      let sum = dry + earth + cobble + paver + litter + scree + mud;
      if (sum > 1) { const q = 1 / sum; dry *= q; earth *= q; cobble *= q; paver *= q; litter *= q; scree *= q; mud *= q; }

      // -- the tint: large painted variation, and what the place does to the colour
      const vary = lerp(P.vary, H.vary, town) * (1 - 0.45 * Math.max(cobble, paver));
      value *= 1 + vary * (0.20 * (big[k] - 0.5) + 0.22 * (med[k] - 0.5) + 0.13 * m + 0.05 * f);
      value *= 1 - 0.20 * clamp01(damp) - 0.07 * crown[k] - 0.10 * wood[k];
      value *= 1 - 0.08 * sstep(1.4, 0.2, Math.abs(dRoad)) * (1 - earth) * (1 - Math.max(cobble, paver));        // field edges grow darker beside a road
      value *= 1 - 0.13 * lush[k];
      warm = (hue[k] - 0.5) * 1.5 * vary - 0.35 * clamp01(damp) - 0.25 * sh - 0.30 * lush[k];
      const zt = [lerp(P.tint[0], H.tint[0], town), lerp(P.tint[1], H.tint[1], town), lerp(P.tint[2], H.tint[2], town)];
      for (const g of T.tints) {                                             // M043: a zone's tint regions (a.groundTint), soft at their edges
        const d = Math.min(x - g.rect.x0, g.rect.x1 - x, z - g.rect.z0, g.rect.z1 - z); if (d <= 0) continue;
        const q = sstep(0, g.ramp, d); zt[0] *= lerp(1, g.tint[0], q); zt[1] *= lerp(1, g.tint[1], q); zt[2] *= lerp(1, g.tint[2], q);
      }
      const tr = value * zt[0] * (1 + 0.085 * warm), tg = value * zt[1] * (1 + 0.012 * warm), tb = value * zt[2] * (1 - 0.115 * warm);
      // -- coverage: the feather, holes over kept floors, and nothing over the cut-away rock
      let al = cov[k] * (1 - hole[k]) * sstep(0.0, 1.6, rockD[k] + m * 0.9);
      if (al < 0.997) blend = true;
      outA[o] = Math.round(dry * 255); outA[o + 1] = Math.round(earth * 255); outA[o + 2] = Math.round(cobble * 255); outA[o + 3] = Math.round(paver * 255);
      outB[o] = Math.round(litter * 255); outB[o + 1] = Math.round(scree * 255); outB[o + 2] = Math.round(mud * 255); outB[o + 3] = Math.round(clamp01(al) * 255);
      outT[o] = Math.min(255, Math.round(tr * 127.5)); outT[o + 1] = Math.min(255, Math.round(tg * 127.5)); outT[o + 2] = Math.min(255, Math.round(tb * 127.5)); outT[o + 3] = Math.round(clamp01(hollow) * 255);
    }
    // what the decals need to know about this page (88-terrain-decals.js)
    page.info = { ox, oz, W, cov, shade, crown, footD, cls, rdD, rdS, rdH, rdK, rdTx, rdTz, rdStreet, zoneOf, earthM, waterD, hole, meadow: P.meadow || 0, ruts: P.ruts || 0 };   // M031: ruts = the decal placer's stones on the road   // M028: meadow = the decal placer's clover and bare patches (Plains only)
    return { A: outA, B: outB, T: outT, blend, empty: false };
  }

  T.paint = paint; T.country = country; T.ZONES = ZONES; T.regather = () => { world = null; };
})();
// Dark Fall 3D — next renderer, painted patches on the ground (N120, M019, Fable input 4).
//
// The ground maps (86-terrain-paint.js) say what lies where at 4 texels per metre. That is too coarse
// for a wheel rut, a leaf or a blade of grass, so the small, crisp, place-specific things are DECALS:
// flat patches from one painted sheet (art/terrain_decals), laid on the painted ground and lit by the
// same lighting (the DF_DECAL variant of the world shader). One mesh and one draw call per page.
//
// Nobody places them by hand in rows. Each page sets its own, from the same data the painter used:
//   ruts and puddles   along cart roads, exactly where the painter drew the (soft) ruts, in broken
//                      stretches; puddles are "hollows": they darken and mirror first when it rains
//   grass tongues      wherever grass meets road, street or paving in the PAINTED maps (so they follow
//                      the wandering border, not the road's ideal line), reaching in from the grass side
//   leaf litter        under the crowns of placed trees
//   moss               in the standing shade of walls, towers and rocks
//   loose stones       at the foot of stone things and here and there along a border
//   foam               the pale line where water meets its bank
//   clover, bare       (M028) the open meadow's fine detail: clover in the sward, worn bare patches with grit (Plains)
// Every copy has its own turn, size, mirror and tint from a hash of its place: the same on every load,
// never the same twice on the ground.
//
// A zone can add one by hand:  a.decal('wear_a', { x, z, rot, scale, alpha })   (names: CELLS below)
(() => {
  'use strict';
  const N = DF_NEXT, A = N.assets, T = N.terrain;
  // cell: u, v, w, h in the sheet (v from the top), metres its width covers. Printed by art/terrain_decals/build_terrain_decals.py.
  const CELLS = {"rut_a": [0.0, 0.0, 0.5, 0.075, 4.2], "rut_b": [0.5, 0.0, 0.5, 0.075, 4.2], "rut_c": [0.0, 0.075, 0.5, 0.075, 4.2], "foam_a": [0.5, 0.075, 0.5, 0.075, 4.0], "tongue_a": [0.0, 0.15, 0.25, 0.15, 2.1], "tongue_b": [0.25, 0.15, 0.25, 0.15, 2.1], "tongue_c": [0.5, 0.15, 0.25, 0.15, 2.1], "tongue_d": [0.75, 0.15, 0.25, 0.15, 2.1], "litter_a": [0.0, 0.3, 0.25, 0.2, 2.3], "litter_b": [0.25, 0.3, 0.25, 0.2, 2.3], "litter_c": [0.5, 0.3, 0.25, 0.2, 2.3], "moss_a": [0.75, 0.3, 0.25, 0.2, 1.9], "moss_b": [0.0, 0.5, 0.25, 0.2, 1.9], "pebble_a": [0.25, 0.5, 0.25, 0.2, 1.7], "pebble_b": [0.5, 0.5, 0.25, 0.2, 1.7], "wear_a": [0.75, 0.5, 0.25, 0.2, 3.0], "puddle_a": [0.0, 0.7, 0.25, 0.1, 1.7], "puddle_b": [0.25, 0.7, 0.25, 0.1, 1.7], "puddle_c": [0.5, 0.7, 0.25, 0.1, 1.7], "foam_b": [0.75, 0.7, 0.25, 0.1, 2.0], "clover_a": [0.0, 0.8, 0.25, 0.2, 1.5], "clover_b": [0.25, 0.8, 0.25, 0.2, 1.5], "bare_a": [0.5, 0.8, 0.25, 0.2, 1.8], "bare_b": [0.75, 0.8, 0.25, 0.2, 1.8]};
  const img = new Image(); img.decoding = 'async'; img.src = "assets/textures/terrain/decals.webp";
  const D = { CELLS, manual: [], texture: null, material: null, ready: false, stats: { decals: 0, calls: 0, triangles: 0, kinds: {} } };
  const hash = (i, j, s) => T.noise.hash(i, j, s);
  const pick = (list, r) => list[Math.min(list.length - 1, Math.floor(r * list.length))];

  A.extensions.push((a, c) => {
    a.decal = (name, o) => {
      if (!CELLS[name]) throw Error('Unknown decal: ' + name + ' (the sheet has: ' + Object.keys(CELLS).join(', ') + ')');
      A.allowed(c, o.x, o.z, o);
      D.manual.push({ name, x: o.x, z: o.z, rot: o.rot || 0, scale: o.scale ?? 1, alpha: o.alpha ?? 1, tint: o.tint ?? 1, hollow: o.hollow ? 1 : 0, flip: !!o.flip });
    };
  });

  function material() {
    if (D.material) return D.material;
    const TH = N.THREE, t = D.texture = new TH.Texture(img);
    t.flipY = false; t.premultiplyAlpha = false; t.colorSpace = TH.NoColorSpace; t.wrapS = t.wrapT = TH.ClampToEdgeWrapping;
    t.magFilter = TH.LinearFilter; t.minFilter = TH.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = N.quality.aniso;
    const done = A.wait(), ok = () => { t.needsUpdate = true; D.ready = true; done(); };
    if (img.complete && img.naturalWidth) ok(); else { img.addEventListener('load', ok, { once: true }); img.addEventListener('error', () => { console.warn('Decal sheet failed to load'); done(); }, { once: true }); }
    return D.material = N.material.decal(t);
  }

  // The decals of one page. page.info = the painter's work fields; page.maps = the finished maps.
  function build(page) {
    const info = page.info, maps = page.maps; if (!info || !maps || maps.empty) return;
    const W = info.W, TPM = T.TPM, ox = info.ox, oz = info.oz, size = T.RES + 2, list = [];
    const at = (f, x, z) => { const i = Math.floor((x - ox) * TPM), j = Math.floor((z - oz) * TPM); return i < 0 || j < 0 || i >= W || j >= W ? 0 : f[j * W + i]; };
    const map = (m, c, x, z) => { const a = Math.floor((x - page.mapX) * TPM), b = Math.floor((z - page.mapZ) * TPM); return a < 0 || b < 0 || a >= size || b >= size ? 0 : m[(b * size + a) * 4 + c] / 255; };
    const hard = (x, z) => map(maps.A, 1, x, z) + map(maps.A, 2, x, z) + map(maps.A, 3, x, z);        // earth + cobble + paver
    const inPage = (x, z) => x >= page.x0 && x < page.x0 + T.PAGE && z >= page.z0 && z < page.z0 + T.PAGE;
    const add = (name, x, z, rot, scale, o) => {
      if (!inPage(x, z)) return;
      const cov = map(maps.B, 3, x, z); if (cov < 0.55) return;                                       // not in the feather, not in a house
      list.push(Object.assign({ name, x, z, rot, scale, alpha: 1, tint: 1, hollow: 0, flip: false, fade: 0 }, o, { alpha: (o && o.alpha !== undefined ? o.alpha : 1) * cov }));
    };
    // every `step` metres one candidate place, jittered: (x, z) and four random numbers of its own
    const cells = (step, seed, fn) => {
      const i0 = Math.floor(page.x0 / step), i1 = Math.ceil((page.x0 + T.PAGE) / step), j0 = Math.floor(page.z0 / step), j1 = Math.ceil((page.z0 + T.PAGE) / step);
      for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) fn((i + hash(i, j, seed)) * step, (j + hash(i, j, seed + 1)) * step, hash(i, j, seed + 2), hash(i, j, seed + 3), hash(i, j, seed + 4), hash(i, j, seed + 5));
    };
    // 1. ruts and puddles, where the painter drew them
    const R = T.road;
    for (const r of T.worldData().roads) {
      if (r.street) continue;
      const tx = (r.bx - r.ax) / r.len, tz = (r.bz - r.az) / r.len, nx = -tz, nz = tx, ang = Math.atan2(tz, tx);
      for (let t = 1.2; t < r.len; t += 3.5) {
        const s = r.s0 + t, px = r.ax + tx * t, pz = r.az + tz * t; if (Math.abs(px - page.x0 - 32) > 40 || Math.abs(pz - page.z0 - 32) > 40) continue;
        for (const side of [1, -1]) {
          if (R.on(side, s, r.id) < 0.5) continue;
          const k = Math.floor(s / 3.5) * 2 + (side > 0 ? 1 : 0), h1 = hash(k, r.id, 301), h2 = hash(k, r.id, 302);
          if (h1 < 0.22) continue;                                                                    // ruts come in broken stretches
          const d = side * R.track(s, r.id) - R.offset(s, r.id, r.half), x = px + nx * d, z = pz + nz * d;
          if (at(info.earthM, x, z) < 0.55) continue;
          // M026: no rut where another road meets this one (two rut decals crossed as an X at a junction)
          if (T.worldData().roads.some(o => o !== r && !o.street && (() => { const ox = o.bx - o.ax, oz = o.bz - o.az, l = ox * ox + oz * oz, t = l ? Math.min(1, Math.max(0, ((x - o.ax) * ox + (z - o.az) * oz) / l)) : 0;
            return Math.hypot(x - o.ax - ox * t, z - o.az - oz * t) < o.half + 2.5 && Math.abs((o.bx - o.ax) * tz - (o.bz - o.az) * tx) / Math.max(1e-6, o.len) > 0.25; })())) continue;
          // M032 (Plains, `ruts`): the painted ruts carry the lip and the dark (M031), so the decal is wider and fainter — at
          // full strength its thin dark core read as a scratch; and a dry road's puddle hollows show only when it rains
          const soft = info.ruts > 0.5;
          add(pick(['rut_a', 'rut_b', 'rut_c'], h2), x, z, ang + (h1 - 0.6) * 0.14 + (h2 > 0.5 ? Math.PI : 0), 0.85 + 0.4 * h2, { alpha: (0.55 + 0.35 * h1) * (soft ? 0.5 : 1), tint: 0.92 + 0.14 * h2, flip: h1 > 0.6, wide: soft ? 1.6 : 1 });
          if (R.pond(s, r.id) > 0.5) add(pick(['puddle_a', 'puddle_b', 'puddle_c'], h1), x, z, ang + (h2 - 0.5) * 0.5, 0.8 + 0.5 * h1, { alpha: 0.8, hollow: 1, flip: h2 > 0.5, fade: soft ? -1 : 0 });
        }
      }
    }
    // 2. grass tongues: wherever the painted maps go from grass to road / paving
    cells(1.45, 311, (x, z, a, b, c, e) => {
      const hd = hard(x, z); if (hd < 0.30 || hd > 0.72 || a < 0.30) return;
      const gx = hard(x + 0.75, z) - hard(x - 0.75, z), gz = hard(x, z + 0.75) - hard(x, z - 0.75), g = Math.hypot(gx, gz); if (g < 0.25) return;
      const dx = gx / g, dz = gz / g, sc = 0.75 + 0.85 * b * b;                                       // (dx, dz) points from the grass into the road
      // the cell's "up" (the blades' tips) must point along (dx, dz): local v = (-sin rot, cos rot)
      // (M040) base: the grass side fades in over its first quarter — the cell's opaque base row read as a straight light
      // line wherever the painted ground under it was another green (in shade, under long grass, at a crossroads)
      add(pick(['tongue_a', 'tongue_b', 'tongue_c', 'tongue_d'], c), x - dx * 0.30 * sc, z - dz * 0.30 * sc, Math.atan2(-dx, dz) + (e - 0.5) * 0.5, sc, { tint: 0.86 + 0.26 * e, flip: c > 0.5, alpha: 0.95, base: 0.25 });
    });
    // 3. litter under crowns, moss in standing shade, loose stones at the foot of things and along borders
    cells(2.1, 331, (x, z, a, b, c, e) => {
      const cr = at(info.crown, x, z); if (cr < 0.30 || a > 0.35 + 0.6 * cr || hard(x, z) > 0.6) return;
      if (info.meadow > 0.5 && at(info.zoneOf, x, z) < 0.2 && (cr < 0.7 || a > 0.12 + 0.3 * cr)) return;   // M030: meadow trees stand in grass; a little litter near the trunk only
      add(pick(['litter_a', 'litter_b', 'litter_c'], b), x, z, c * 6.283, 0.75 + 0.6 * e, { alpha: 0.55 + 0.45 * cr, tint: 0.85 + 0.3 * c, flip: e > 0.5 });
    });
    cells(1.75, 351, (x, z, a, b, c, e) => {
      const sh = at(info.shade, x, z), fd = at(info.footD, x, z); if (sh < 0.55 || fd > 2.6 || fd < 0.15 || a > 0.42) return;
      add(pick(['moss_a', 'moss_b'], b), x, z, c * 6.283, 0.6 + 0.8 * e, { alpha: 0.85, tint: 0.85 + 0.3 * c, flip: e > 0.5 });
    });
    cells(1.9, 371, (x, z, a, b, c, e) => {
      const fd = at(info.footD, x, z), hd = hard(x, z), border = hd > 0.3 && hd < 0.7;
      if (!((fd > 0.2 && fd < 1.3 && a < 0.30) || (border && a < 0.14))) return;
      add(pick(['pebble_a', 'pebble_b'], b), x, z, c * 6.283, 0.6 + 0.7 * e, { tint: 0.88 + 0.24 * c, flip: e > 0.5 });
    });
    // 3b. (M028) the open meadow's fine detail (Plains): clover in the sward and small worn bare patches with grit —
    //     the crisp, small things the 4-texel-per-metre ground cannot carry; never on roads, under crowns or at the
    //     foot of things, never inside the town wall
    if (info.meadow > 0.5) cells(2.4, 411, (x, z, a, b, c, e) => {
      if (at(info.zoneOf, x, z) > 0.2 || hard(x, z) > 0.12 || at(info.crown, x, z) > 0.25 || at(info.footD, x, z) < 1.2 || at(info.shade, x, z) > 0.6) return;
      if (a < 0.20) add(pick(['clover_a', 'clover_b'], b), x, z, c * 6.283, 0.7 + 0.7 * e, { alpha: 0.80, tint: 0.88 + 0.22 * c, flip: e > 0.5 });
      else if (a > 0.955) add(pick(['bare_a', 'bare_b'], b), x, z, c * 6.283, 0.6 + 0.6 * e, { alpha: 0.70, tint: 0.9 + 0.2 * c, flip: e > 0.5 });
    });
    // 3c. (M031) small stones on a cart road (Plains): loose over the road, never
    //     inside the town wall — what the wheels threw aside (the painted road alone read as a plain brown carpet)
    if (info.ruts > 0.5) cells(1.7, 431, (x, z, a, b, c, e) => {
      if (a > 0.24 || at(info.zoneOf, x, z) > 0.2 || at(info.earthM, x, z) < 0.6 || hard(x, z) < 0.7) return;
      add(pick(['pebble_a', 'pebble_b'], b), x, z, c * 6.283, 0.45 + 0.45 * e, { alpha: 0.85, tint: 0.86 + 0.24 * c, flip: e > 0.5 });
    });
    // 4. foam along water
    if (info.waterD) cells(1.25, 391, (x, z, a, b, c, e) => {
      const wd = at(info.waterD, x, z); if (wd < 0.04 || wd > 0.5) return;
      const gx = at(info.waterD, x + 0.5, z) - at(info.waterD, x - 0.5, z), gz = at(info.waterD, x, z + 0.5) - at(info.waterD, x, z - 0.5), g = Math.hypot(gx, gz); if (g < 0.05) return;
      add('foam_b', x - gx / g * wd, z - gz / g * wd, Math.atan2(-gx, gz) + (a - 0.5) * 0.3, 0.8 + 0.5 * b, { alpha: 0.75, flip: c > 0.5, fade: 0.0 });
    });
    for (const m of D.manual) add(m.name, m.x, m.z, m.rot, m.scale, m);
    if (!list.length) return;
    // -- one mesh for the page: every decal a small grid that lies on the ground
    const TH = N.THREE, P = [], UV = [], NR = [], DC = [], IX = []; let v0 = 0;
    for (const d of list) {
      const c = CELLS[d.name], w = c[4] * d.scale, h = w * (c[3] / c[2]) * (d.wide || 1), nx = Math.max(1, Math.ceil(w / 1.05)), nz = Math.max(d.base ? 4 : 1, Math.ceil(h / 1.05));
      const cs = Math.cos(d.rot), sn = Math.sin(d.rot);
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
        const s = i / nx, t = j / nz, lu = (s - 0.5) * w, lv = (t - 0.5) * h, x = d.x + lu * cs - lv * sn, z = d.z + lu * sn + lv * cs;
        P.push(x, groundY(x, z) + T.LIFT + 0.007, z);
        UV.push(c[0] + c[2] * (d.flip ? 1 - s : s), c[1] + c[3] * (1 - t));
        const sx = (groundY(x + 1, z) - groundY(x - 1, z)) / 2, sz = (groundY(x, z + 1) - groundY(x, z - 1)) / 2, l = 127 / Math.hypot(sx, 1, sz);
        NR.push(Math.round(-sx * l), Math.round(l), Math.round(-sz * l), Math.round(Math.min(1, d.tint * 0.5) * 127));
        DC.push(d.base ? d.alpha * Math.min(1, t / d.base) : d.alpha, d.hollow, d.fade, 0);      // (M040) a tongue fades in from its grass side (t = 0)
      }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = v0 + j * (nx + 1) + i, b = a + 1, e = a + nx + 1, f = e + 1; IX.push(a, e, f, a, f, b); }
      v0 += (nx + 1) * (nz + 1);
      D.stats.kinds[d.name.split('_')[0]] = (D.stats.kinds[d.name.split('_')[0]] || 0) + 1;
    }
    const g = new TH.BufferGeometry();
    g.setAttribute('position', new TH.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new TH.BufferAttribute(new Float32Array(UV), 2));
    g.setAttribute('dfNormal', new TH.BufferAttribute(new Int8Array(NR), 4, true)); g.setAttribute('dfDecal', new TH.BufferAttribute(new Float32Array(DC), 4));
    g.setIndex(new TH.BufferAttribute(v0 > 65535 ? new Uint32Array(IX) : new Uint16Array(IX), 1)); g.boundingSphere = new TH.Sphere(new TH.Vector3(), Infinity);
    const mesh = page.decals = new TH.Mesh(g, material());
    mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.visible = false; mesh.renderOrder = 60;      // over the ground (0 / 50), under cut-out art, contact shade and sprites
    page.decalCount = list.length; page.decalTris = IX.length / 3; D.stats.decals += list.length;
    T.group.add(mesh);
  }

  function update(show, st) {
    D.stats.calls = D.stats.triangles = 0;
    for (const p of T.list) {
      if (!p.decals) continue;
      const on = show && D.ready && p.mesh && p.mesh.visible && !camera.plan;
      p.decals.visible = on;
      if (on) { D.stats.calls++; D.stats.triangles += p.decalTris; }
    }
  }
  D.build = build; D.update = update; D.report = () => ({ ready: D.ready, decals: D.stats.decals, calls: D.stats.calls, triangles: D.stats.triangles, kinds: D.stats.kinds, placedByZones: D.manual.length });
  T.decals = D;
})();
// Dark Fall 3D — next renderer, start-up and the frame (N100, M017).
//
// install() is called once from the game script just before start() (src/game/98-next-renderer-hook.js)
// unless the address says renderer=legacy. It replaces the game's initGPU() and renderGPU():
//
//   initGPU   WebGL 2 context + three.js; packs the world; if any of that fails, the M015
//             renderer starts instead (on the same context when one was already made).
//   renderGPU one frame:
//               1. zone look for where the camera is  x  current weather      (10-zone-look.js)
//               2. visible chunks -> draw ranges, same culling and cutaways as M015  (20-world-pack.js)
//                  M019: pages of painted ground in view                               (84-terrain.js)
//               3. nearest lanterns / fires                                          (50-light-pools.js)
//               4. sun shadow map, only if something it depends on changed           (40-sun-shadow.js)
//               5. contact shade, halos / mist and sprites into their dynamic buffers  (60-..., 70-...)
//               6. ONE three.js render: world (opaque, then cut-out) -> contact shade -> halos, mist -> sprites
//
// Nothing here touches navigation, collision, combat, campaign, HUD or saves.
(() => {
  'use strict';
  const N = DF_NEXT;
  let legacyInit = null, legacyRender = null, clear = null, width = 0, height = 0, shaderError = null;
  const hashes = new Map();
  const perf = { viewCalls: 0, viewTriangles: 0, cpuMs: 0, look: null };
  // QA switches: spritesOnly draws the sprites alone on a flat colour (hero-colour check);
  // fail = 'reason' makes the next frame hand over to the M015 renderer (fall-back check).
  const debug = { spritesOnly: false, clear: [1, 0, 1], fail: null };

  // The M015 renderer set a few GL switches once in initGPU() and relied on them ever after.
  // Before handing it a context three.js has used, put those back.
  function legacyState(g) {
    g.bindVertexArray(null); g.bindFramebuffer(g.FRAMEBUFFER, null); g.activeTexture(g.TEXTURE0);
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    g.pixelStorei(g.UNPACK_ALIGNMENT, 4); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.BROWSER_DEFAULT_WEBGL);
    g.disable(g.CULL_FACE); g.disable(g.SCISSOR_TEST); g.disable(g.STENCIL_TEST); g.disable(g.POLYGON_OFFSET_FILL);
    g.depthMask(true); g.colorMask(true, true, true, true); g.blendEquation(g.FUNC_ADD);
  }

  // The game camera is orthographic and described by three unit vectors (right, up, back) plus a
  // centre. M015 computed  clip = ( q.right / halfWidth , q.up / halfHeight , -q.back / 90 ),  q = p - centre.
  // An orthographic three.js camera with near -90, far +90 and the same basis gives the same clip
  // position, so every pixel and depth value lands where M015 put it (measured in M016).
  // M038: below 35° of tilt the camera blends into a perspective one (src/engine/03-camera-view.js). The same camera
  // space, one extra number g:  clip = (x / halfWidth, y / halfHeight - S w, A z + C, w = 1 - g z), near / far planes at
  // the camera-space depths zn / zf, S the lens shift. g = 0 is the orthographic matrix above, exactly, and that path is kept as it was.
  function syncCamera() {
    const c = N.camera, R = camera.right, U = camera.up, B = camera.back;
    viewUpdate();                                     // the eye for this frame's centre (the party moved after basis())
    if (DF_VIEW.g > 0) {
      const g = DF_VIEW.g, zn = DF_VIEW.zn, zf = DF_VIEW.zf, A = (g * (zn + zf) - 2) / (zn - zf), C = -(1 - g * zn) - A * zn;
      const S = DF_VIEW.shift;                        // lens shift: clip y = y / halfHeight - S w
      c.projectionMatrix.set(1 / camera.halfWidth, 0, 0, 0, 0, 1 / camera.halfHeight, S * g, -S, 0, 0, A, C, 0, 0, -g, 1);
      c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    } else {
      c.left = -camera.halfWidth; c.right = camera.halfWidth; c.top = camera.halfHeight; c.bottom = -camera.halfHeight;
      c.near = -90; c.far = 90; c.updateProjectionMatrix();
    }
    c.matrix.set(R[0], U[0], B[0], camera.x, R[1], U[1], B[1], camera.y, R[2], U[2], B[2], camera.z, 0, 0, 0, 1);
    c.matrixWorldNeedsUpdate = true;
  }

  function setQuality(name) {
    const q = N.QUALITY[name] || N.QUALITY.auto;
    N.qualityName = N.QUALITY[name] ? name : 'auto';
    const max = N.renderer ? N.renderer.capabilities.getMaxAnisotropy() : 1;
    N.quality = { shadowSize: q.shadowSize, pcf: q.pcf, lamps: q.lamps, aniso: Math.max(1, Math.min(q.aniso, max)), msaa: q.msaa };
    if (N.active) { N.material.applyQuality(); N.terrain.applyQuality(); N.shadow.invalidate(); }
  }

  function init() {
    let ctx = null;
    try {
      const T = N.loadThree();
      const wantedQuality = N.options.quality || perfMode();
      const msaa = N.options.msaa ?? !!(N.QUALITY[wantedQuality] || N.QUALITY.auto).msaa;
      // Same context settings as M015 (no alpha channel in the drawing buffer); 4x MSAA only when the
      // game is opened with Graphics quality already on High — a context cannot change that later.
      ctx = canvas.getContext('webgl2', { alpha: false, antialias: msaa, depth: true, stencil: false,
        powerPreference: 'high-performance', preserveDrawingBuffer: false });
      if (!ctx) throw Error('WebGL2 unavailable');
      if (ctx.getParameter(ctx.MAX_TEXTURE_SIZE) < 2562) throw Error('GPU texture limit below original hero atlas size');
      const r = N.renderer = new T.WebGLRenderer({ canvas, context: ctx });
      r.autoClear = false; r.setPixelRatio(1); r.outputColorSpace = T.LinearSRGBColorSpace; r.sortObjects = true;
      r.debug.onShaderError = (g, program, vs, fs) => {
        shaderError = 'shader: ' + (g.getProgramInfoLog(program) || '') + ' | ' + (g.getShaderInfoLog(vs) || '') + ' | ' + (g.getShaderInfoLog(fs) || '');
      };
      N.multiDraw = N.options.multidraw && !!r.extensions.get('WEBGL_multi_draw');
      if (!N.options.multidraw) r.extensions.get = (get => name => name === 'WEBGL_multi_draw' ? null : get(name))(r.extensions.get.bind(r.extensions));
      N.scene = new T.Scene(); N.casterScene = new T.Scene();
      N.scene.matrixAutoUpdate = N.casterScene.matrixAutoUpdate = false;
      N.camera = new T.OrthographicCamera(-1, 1, 1, -1, -90, 90); N.camera.matrixAutoUpdate = false;
      clear = new T.Color();
      setQuality(wantedQuality);
      N.msaa = !!ctx.getContextAttributes().antialias;
      N.sprites.setup(); N.atmosphere.setup(); N.rain.setup(); N.sky.setup();
      N.assets.setup();                               // retire list first (the pack below asks it), then the models start decoding
      N.terrain.setup();                              // M019: painted ground for the zones' terrain sections (the pack asks it what it covers)
      N.world.build(DF_BUILD_TARGET === 'castle' ? 1 : 0);
      if (N.flag('nextfail') === 'init') throw Error('forced for QA: start-up');
      if (ctx.getError() !== ctx.NO_ERROR) throw Error('GPU geometry or texture setup failed');
      gl = ctx; N.active = true;
      renderMode = 'WebGL2 · painted renderer ' + N.version;
      canvas.addEventListener('webglcontextlost', e => {
        if (!N.active) return;
        e.preventDefault(); N.active = false;
        if (gl) { initFallback(); resize(); note('GPU context lost — using Canvas 3D fallback'); }
      });
    } catch (e) {
      // No WebGL 2, or this layer failed to start: carry on exactly as M015 does.
      N.error = e.message; N.active = false;
      console.warn('Next renderer unavailable, using the M015 renderer: ' + e.message);
      try { N.assets.undoAll(); } catch (_) { /* collision of the M015 world is back as it was */ }
      startLegacy(ctx);
    }
  }

  function startLegacy(ctx) {
    if (!ctx) return legacyInit();
    try { if (N.renderer) N.renderer.resetState(); } catch (_) { /* fall through */ }
    legacyState(ctx);
    while (ctx.getError() !== ctx.NO_ERROR) { /* start the M015 setup with a clean error flag */ }
    canvas.getContext = () => ctx;                 // hand the WebGL 2 context to the M015 initGPU()
    try { legacyInit(); } finally { delete canvas.getContext; }
  }

  // A shader that does not compile on some GPU, or any error while drawing: stop this layer for the
  // rest of the session and let the M015 renderer draw. The game keeps running.
  function fail(reason) {
    N.error = String(reason).slice(0, 900); N.active = false;
    console.warn('Next renderer stopped, using the M015 renderer: ' + N.error);
    try { N.assets.undoAll(); } catch (_) { /* best effort */ }
    const ctx = N.renderer.getContext();
    try { for (const s of [0, 1]) { const w = N.world.get(s); if (w) w.geometry.dispose(); } } catch (_) { /* best effort */ }
    try { startLegacy(ctx); note('Painted renderer stopped — using the M015 renderer'); }
    catch (e) { console.warn(e.message); initFallback(); resize(); note('Using Canvas 3D fallback'); }
  }

  function hiddenKeyOf(hidden) {
    let sum = 0;
    for (const id of hidden) { let h = hashes.get(id); if (h === undefined) { h = 7; for (let i = 0; i < id.length; i++) h = (Math.imul(h, 31) + id.charCodeAt(i)) | 0; hashes.set(id, h); } sum = (sum + h) | 0; }
    return hidden.size + ':' + sum;
  }

  function setLook(look) {
    const U = N.material.uniforms(), g = look.grade, zoom = Math.max(1, camera.zoom / 13.4);
    U.dfSunDir.value.fromArray(look.sunDir); U.dfKey.value.fromArray(look.key); U.dfMid.value.fromArray(look.mid); U.dfShade.value.fromArray(look.shade);
    U.dfRamp.value.set(look.ramp[0], look.ramp[1], look.ramp[2], look.soft);
    U.dfCloud.value.set(look.cloud[0], look.cloud[1], SKY.clock * 0.011, SKY.clock * 0.0045);
    U.dfLeaf.value.set(look.leafShadow, look.poolSun, 0, 0);
    U.dfFogColor.value.set(look.fog.color[0], look.fog.color[1], look.fog.color[2], look.fog.amount);
    const reach = look.reach || 1;                                   // M025: a zone may bring its haze nearer (Royal Plains)
    U.dfFogRange.value.set(6 * zoom * reach, 37 * zoom * reach, 10 * zoom * reach, 43 * zoom * reach);
    U.dfBounce.value.fromArray(look.bounce || [0, 0, 0]);
    U.dfViewOrigin.value.set(camera.x, camera.y, camera.z); U.dfViewBack.value.fromArray(camera.back);
    U.dfGradeA.value.set(g.exposure, g.contrast, g.pivot, g.saturation);
    U.dfGradeLow.value.fromArray(g.low); U.dfGradeHigh.value.fromArray(g.high); U.dfFloor.value.fromArray(g.floor);
    U.dfNight.value.set(look.night || 0, 0, 0, 0);                  // M041 (step 2.0b): night (window glass glows)
    // Weather hook: ONE number, DF_NEXT.weather.wet (0 dry .. 1 soaked). Since M037 the rain sets it (72-rain.js).
    const wet = Math.min(1, Math.max(0, +N.weather.wet || 0)) * (N.weather.indoorDamp ?? 1);    // M037: less inside a house
    U.dfWet.value.set(wet, N.weather.darken, N.weather.sheen, 0);
    // Wind for new foliage: direction and strength from the table below, time from the game clock.
    const wind = N.weather.wind, wl = Math.hypot(wind.x, wind.z) || 1;
    U.dfWindA.value.set(wind.x / wl, wind.z / wl, wind.strength * (N.options.wind ? 1 : 0), now);
    // Moss grows on the side that looks up and away from the sun.
    const sd = look.sunDir, ml = Math.hypot(sd[0], sd[2]) || 1;
    U.dfMossDir.value.set(-sd[0] / ml * 0.55, 0.62, -sd[2] / ml * 0.55).normalize();
  }

  function draw() {
    const t0 = performance.now(), r = N.renderer;
    const qualityName = N.options.quality || perfMode();
    if (qualityName !== N.qualityName) setQuality(qualityName);
    if (canvas.width !== width || canvas.height !== height) { width = canvas.width; height = canvas.height; r.setSize(width, height, false); }
    const scene = keepActive() ? 1 : 0, world = N.world.build(scene);          // the keep is packed on first entry, as in M015
    for (const s of [0, 1]) { const w = N.world.get(s); if (w) { w.view.visible = w === world && !debug.spritesOnly; w.casters.visible = w === world; } }
    syncCamera();
    const sky = skyContext(), hidden = N.hiddenSet = hiddenCoverSet(), below = cryptView();
    const look = perf.look = N.look.resolve(scene, below, sky);
    setLook(look);
    N.sky.update(look, sky, scene, below);            // M038: the sky behind the world and the far haze (low camera only)
    N.world.selectView(world, visibleChunks(), hidden, below, skipFineDetail());
    N.assets.update(scene, below, hidden);            // new art: which cells, which level of detail, which crowns fade (M025: and which roofs follow the game's cut-away)
    N.terrain.update(scene, below || debug.spritesOnly);   // M019: which pages of painted ground are in view
    N.lights.update(scene, look, hidden);
    N.shadow.update(world, look, hidden, hiddenKeyOf(hidden), scene === 0 && !below && !camera.plan);
    N.sprites.updateContact(hidden, below, look);
    N.atmosphere.update(sky);
    N.rain.update(sky, look, scene, below);           // M037: rain, splashes, and the wetness it brings
    if (debug.spritesOnly) N.sprites.hideContact(), N.atmosphere.hide(), N.rain.hide(), N.sky.hide();
    N.sprites.updateSprites(below, look);
    for (const fn of N.frameHooks) fn(N);
    r.setRenderTarget(null);
    if (debug.spritesOnly) clear.setRGB(debug.clear[0], debug.clear[1], debug.clear[2]); else clear.setRGB(look.clear[0], look.clear[1], look.clear[2]);
    r.setClearColor(clear, 1); r.clear(true, true, false);
    r.render(N.scene, N.camera);
    perf.viewCalls = r.info.render.calls; perf.viewTriangles = r.info.render.triangles;
    perf.cpuMs = perf.cpuMs * 0.9 + (performance.now() - t0) * 0.1;
    N.frames++;
  }

  function frame() {
    if (!N.active || !gl) return legacyRender();
    if (debug.fail) { const reason = debug.fail; debug.fail = null; return fail('forced for QA: ' + reason); }
    try { draw(); } catch (e) { return fail(e && e.stack || e); }
    if (shaderError) fail(shaderError);
  }

  N.install = function () {
    legacyInit = initGPU; legacyRender = renderGPU;
    initGPU = init; renderGPU = frame;
    N.atmosphere.install(); N.rain.install();
  };

  N.debug = debug; N.perf = perf;                       // M029: the performance readout (src/game/12-perf-readout.js) reads this
  N.report = function () {
    const r = N.renderer, out = { version: N.version, wanted: N.wanted, active: N.active, error: N.error, frames: N.frames,
      three: N.THREE ? N.THREE.REVISION : null, embedded: !!document.getElementById('df-vendor-three') };
    if (!r || !N.active) return out;
    const worlds = [0, 1].map(s => N.world.get(s)).filter(Boolean);
    return Object.assign(out, {
      quality: N.qualityName, settings: N.quality, msaa: N.msaa, multiDraw: N.multiDraw,
      look: perf.look ? perf.look.name : null, weights: perf.look && perf.look.weights ? perf.look.weights.map(v => +v.toFixed(3)) : null,
      // M015-style counts (ranges and vertices drawn) are in DarkFall3D047.performance.render, unchanged in meaning.
      calls: perf.viewCalls, triangles: perf.viewTriangles, shadowCalls: N.shadow.state.on ? N.shadow.state.calls : 0,
      cpuMs: +perf.cpuMs.toFixed(2), objects: N.scene.children.length,
      programs: r.info.programs ? r.info.programs.length : 0, textures: r.info.memory.textures, geometries: r.info.memory.geometries,
      world: worlds.map(w => ({ scene: w.scene, vertices: w.count, megabytes: +(w.bytes / 1048576).toFixed(1), ranges: w.rangeCount,
        materials: w.mats.size, materialsLive: w.live.length, smoothedVertices: w.smoothed, packMs: w.packMs })),
      shadow: { on: N.shadow.state.on, size: N.shadow.state.size, redraws: N.shadow.state.renders, calls: N.shadow.state.calls,
        vertices: N.shadow.state.vertices, chunks: N.shadow.state.chunks, texelMetres: +N.shadow.state.texel.toFixed(4), lastMs: +N.shadow.state.ms.toFixed(1) },
      lights: Object.assign({}, N.lights.stats), sprites: Object.assign({ atlases: N.sprites.atlases }, N.sprites.stats),
      assets: N.assets.report(), terrain: N.terrain.report(), wet: N.weather.wet, rain: { amount: +N.rain.state.rain.toFixed(3), drops: N.rain.state.drops, splashes: N.rain.state.splashes },
    });
  };
})();
