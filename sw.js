/* Guarda la app cifrada en el teléfono para abrirla sin señal. */
const V='control-cc-2',A=['./','manifest.webmanifest','icono-180.png','icono-192.png','icono-512.png','acceso.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('control-cc-')&&x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
  const clave=e.request.mode=='navigate'?'./':e.request,acceso=u.pathname.endsWith('/acceso.json');
  const red=fetch(clave,{cache:'no-cache'}).then(async r=>{if(r.ok)await(await caches.open(V)).put(clave,r.clone());return r});
  const copia=()=>caches.open(V).then(c=>c.match(clave));
  // Los permisos se revisan primero en la red, para que un usuario eliminado pierda el acceso al conectarse.
  e.respondWith(acceso?Promise.race([red,new Promise((_,n)=>setTimeout(n,4000))]).then(r=>r.ok?r:Promise.reject()).catch(()=>copia().then(r=>r||red)):copia().then(r=>r||red));
  e.waitUntil(red.catch(()=>{}));
});
