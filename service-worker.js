/* UVM English: The Campus Quest — Service Worker (generado por tools/build-sw.py)
   Precarga todos los archivos del juego para funcionar 100% offline.
   Requiere servirse desde http://localhost o https:// (no funciona con file://). */
const CACHE = 'uvm-campus-quest-959167116b';
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./assets/fonts/DMSans-Variable.ttf",
  "./assets/fonts/Lora-Variable.ttf",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-maskable-512.png",
  "./css/activities.css",
  "./css/animations.css",
  "./css/components.css",
  "./css/main.css",
  "./css/responsive.css",
  "./data/characters.js",
  "./data/dialogues.js",
  "./data/grammar.js",
  "./data/listening.js",
  "./data/practice.js",
  "./data/reading.js",
  "./data/vocabulary.js",
  "./js/game.js",
  "./js/main.js",
  "./js/activities/comms.js",
  "./js/activities/core.js",
  "./js/activities/exam.js",
  "./js/activities/grammar.js",
  "./js/activities/vocab.js",
  "./js/core/audio.js",
  "./js/core/input.js",
  "./js/core/storage.js",
  "./js/core/util.js",
  "./js/scenes/scenes.js",
  "./js/systems/achievements.js",
  "./js/systems/content.js",
  "./js/systems/learning.js",
  "./js/systems/progression.js",
  "./js/systems/quests.js",
  "./js/ui/dialogue.js",
  "./js/ui/hud.js",
  "./js/ui/icons.js",
  "./js/ui/panels.js",
  "./js/ui/ui.js",
  "./js/world/areas.js",
  "./js/world/avatar.js",
  "./js/world/npc.js",
  "./js/world/tiles.js",
  "./js/world/world.js"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('uvm-campus-quest-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
    if (res && res.status === 200 && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
