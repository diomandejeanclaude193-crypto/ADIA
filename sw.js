/* Service worker ADIA : fonctionne hors connexion.
   IMPORTANT : il ne touche JAMAIS aux requêtes vers Supabase (données, comptes, fichiers) :
   elles doivent toujours être fraîches. Seuls l'application, ses icônes et la bibliothèque
   Supabase (CDN) sont mises en cache. */
const CACHE='adia-v42';
const SHELL=['./','index.html','manifest.webmanifest','adia-icon-192.png','adia-icon-512.png','adia-icon-maskable-512.png','adia-apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),same=u.origin===self.location.origin,cdn=u.hostname==='cdn.jsdelivr.net'||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';
  if(!same&&!cdn)return;                       // Supabase et tout le reste : réseau direct, jamais de cache
  if(r.mode==='navigate'){ // page : réseau d'abord (mises à jour), sinon cache (hors ligne)
    e.respondWith(fetch(r).then(x=>{const c=x.clone();caches.open(CACHE).then(h=>h.put('index.html',c));return x}).catch(()=>caches.match('index.html')));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok||x.type==='opaque'){const c=x.clone();caches.open(CACHE).then(h=>h.put(r,c))}return x}).catch(()=>m)));
});
