'use strict';
/* So deste ecra de teste. Depois de instalado funciona sem rede, mesmo com o repositorio outra vez privado. */
const VERSAO='motus-teste-2';
const FICHEIROS=['./','index.html','teste.css','teste.js','../nomes.js','manifest.webmanifest','app.css','../fonte.woff2','../icone-180.png','../icone-192.png','../icone-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSAO).then(c=>c.addAll(FICHEIROS.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(n=>n.startsWith('motus-teste-')&&n!=VERSAO).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin){e.respondWith(Response.error());return}
 e.respondWith(caches.open(VERSAO).then(async c=>await c.match(e.request,{ignoreSearch:true})||(e.request.mode=='navigate'?await c.match('index.html'):null)||Response.error()))});
