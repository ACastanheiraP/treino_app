'use strict';
/* Depois de instalada, a app usa sempre a copia guardada no telemovel e nunca vai buscar ficheiros a rede.
   Subir VERSAO a cada atualizacao; testes/app.py confirma que nao falta nenhum ficheiro na lista. */
const VERSAO='motus-3.4';
const FICHEIROS=['./','index.html','tema.js','painel.css','movel.css','ginasio.css','cena.js','base.js','painel.js','nomes.js','dados.js','cofre.js','ginasio.js','movel.js','saude.js','bonecos.js','casa.js','fonte.woff2','manifest.webmanifest','icone-180.png','icone-192.png','icone-512.png'];
/* soma dos ficheiros, para a barra de progresso; testes/app.py confirma o valor */
const TAMANHO=2631450;
/* guarda tudo ou nada, e vai dizendo a app quanto ja chegou */
async function guarda(){const c=await caches.open(VERSAO);let n=0,u=-1;
 const soma=async k=>{n+=k;const p=Math.min(99,Math.floor(n/TAMANHO*100));if(p<=u)return;u=p;for(const j of await self.clients.matchAll({includeUncontrolled:true,type:'window'}))j.postMessage({descarga:p})};
 await Promise.all(FICHEIROS.map(async f=>{const r=await fetch(new Request(f,{cache:'reload'}));if(!r.ok)throw Error(f);const p=[],l=r.body?.getReader();
  if(l)for(;;){const {done,value}=await l.read();if(done)break;p.push(value);soma(value.length)}else{const b=await r.arrayBuffer();p.push(b);soma(b.byteLength)}
  await c.put(f,new Response(new Blob(p),{headers:{'Content-Type':r.headers.get('Content-Type')||''}}))}));
 await self.skipWaiting()}
self.addEventListener('install',e=>e.waitUntil(guarda()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(n=>n!=VERSAO&&!n.startsWith('motus-teste')).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin){e.respondWith(Response.error());return}
 e.respondWith(caches.open(VERSAO).then(async c=>await c.match(e.request,{ignoreSearch:true})||(e.request.mode=='navigate'?await c.match('index.html'):null)||Response.error()))});
