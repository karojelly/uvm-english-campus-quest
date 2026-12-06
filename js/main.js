/* Entry point: initialise systems, register the Service Worker, start the loop */
(function () {
  'use strict';
  const U = UVM.util;

  function init() {
    UVM.ui.applySettingsToDom();
    if (U.prefersReducedMotion() && !localStorage.getItem('uvmcq.settings.v1')) { UVM.store.settings.reduceMotion = true; UVM.ui.applySettingsToDom(); }
    UVM.content.build();
    UVM.quests.init();
    UVM.achievements.init();
    UVM.world.init(document.getElementById('world-canvas'));
    requestAnimationFrame((t) => UVM.game.loop(t));
    UVM.scenes.boot();

    // Persist on tab hide / close
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && UVM.store.state) UVM.store.save('hidden'); });
    window.addEventListener('beforeunload', () => { if (UVM.store.state) UVM.store.save('unload'); });
    window.addEventListener('pagehide', () => { if (UVM.store.state) UVM.store.save('unload'); });

    // Offline: Service Worker only works on http(s)/localhost — never on file://
    const secure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if ('serviceWorker' in navigator && secure) {
      navigator.serviceWorker.register('service-worker.js').then((reg) => {
        UVM.swReady = true;
        reg.addEventListener('updatefound', () => { const w = reg.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) UVM.ui.toast('Hay una versión nueva del juego. Recarga para actualizar.', 'info', 'refresh'); }); });
      }).catch((e) => console.warn('SW registration failed', e));
    } else if (location.protocol === 'file:') {
      console.info('[UVM] Ejecutando desde file://: el juego funciona, pero la caché offline (Service Worker) requiere localhost. Usa start-windows.bat / start-mac-linux.sh.');
    }
    window.addEventListener('online', () => UVM.ui.toast('Conexión disponible (el juego no la necesita).', 'info', 'globe'));
    window.addEventListener('offline', () => UVM.ui.toast('Sin conexión: el juego sigue funcionando offline.', 'ok', 'globe'));
  }

  window.addEventListener('error', (e) => { console.error('[UVM error]', e.message, e.filename + ':' + e.lineno); });
  window.addEventListener('unhandledrejection', (e) => { console.error('[UVM promise]', e.reason); });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
