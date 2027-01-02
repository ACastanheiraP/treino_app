'use strict';
/* Depois de instalada, a app usa sempre a copia guardada no telemovel e nunca vai buscar ficheiros a rede.
   Subir VERSAO a cada atualizacao; testes/app.py confirma que nao falta nenhum ficheiro na lista. */
const VERSAO='motus-3.3';
const FICHEIROS=['./','index.html','tema.js','painel.css','movel.css','ginasio.css','cena.js','base.js','painel.js','nomes.js','dados.js','cofre.js','ginasio.js','movel.js','saude.js','bonecos.js','casa.js','fonte.woff2','manifest.webmanifest','icone-180.png','icone-192.png','icone-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSAO).then(c=>c.addAll(FICHEIROS.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(n=>n!=VERSAO&&!n.startsWith('motus-teste')).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin){e.respondWith(Response.error());return}
 e.respondWith(caches.open(VERSAO).then(async c=>await c.match(e.request,{ignoreSearch:true})||(e.request.mode=='navigate'?await c.match('index.html'):null)||Response.error()))});
