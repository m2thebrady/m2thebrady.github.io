// Dark Fall — app helper (M024, step 5.4a). Part of the FOLDER build only (python3 build.py --target app);
// the single HTML never contains it. Runs after the game script. In a normal browser it does nothing.
//
// Inside the Android app (Capacitor):
//   - the phone's Back button opens the game Menu instead of closing the app. If a panel (Journal, Map
//     places, Interface ...) is open, Back closes it, like Esc; if the Menu is open, Back closes the Menu.
//   - the Menu's "Full screen" button (M020) is hidden: the app is already full screen (immersive mode,
//     set natively in MainActivity.java), exactly as the M020 note asks for an app wrapper.
// Landscape, immersive mode and "screen stays awake" are native settings (AndroidManifest.xml, MainActivity.java).
// Saves need nothing here: the game keeps using localStorage, which lives in the app's own storage.
(function () {
  'use strict';
  const cap = window.Capacitor;
  if (!cap || typeof cap.isNativePlatform !== 'function' || !cap.isNativePlatform()) return;
  document.documentElement.classList.add('df-app');

  const full = document.getElementById('fullscreen');
  if (full) full.classList.add('hide');

  function back() {
    try {
      if (typeof modalOpen !== 'undefined' && modalOpen && typeof closeModal === 'function') { closeModal(); return; }
      if (typeof HUD_UI !== 'undefined' && HUD_UI.menu && typeof setMenu === 'function') { setMenu(false); return; }
      if (typeof loading !== 'undefined' && loading) return;          // still on the loading screen
      const btn = document.getElementById('menuToggle');
      if (btn) btn.click(); else if (typeof setMenu === 'function') setMenu(true);
    } catch (e) { console.warn('Back button:', e && e.message); }
  }

  // js/capacitor.js (loaded just before this file) provides registerPlugin; the native side is @capacitor/app.
  try {
    const App = cap.isPluginAvailable('App') ? cap.registerPlugin('App') : null;
    if (App) App.addListener('backButton', back);
    else console.warn('Dark Fall app: the App plugin is missing, Back will close the app');
  } catch (e) { console.warn('Dark Fall app: Back button not connected:', e && e.message); }
})();
