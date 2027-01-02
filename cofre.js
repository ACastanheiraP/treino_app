'use strict';
/* A base de dados dentro do telemovel (IndexedDB): um bloco de linhas por mes, para gravar so o que mudou, e tudo numa so operacao. */
const Cofre=(()=>{let bd=null,fila=Promise.resolve();
const abre=()=>new Promise((r,x)=>{const q=indexedDB.open('motus-1',1);q.onupgradeneeded=()=>{q.result.createObjectStore('b');q.result.createObjectStore('m')};q.onsuccess=()=>{bd=q.result;bd.onclose=()=>bd=null;r()};q.onerror=()=>x(q.error)});
const faz=(modo,f)=>new Promise((r,x)=>{const t=bd.transaction(['b','m'],modo),o=f(t.objectStore('b'),t.objectStore('m'));t.oncomplete=()=>r(o);t.onerror=t.onabort=()=>x(t.error||Error('recusado'))});
/* o iPhone as vezes fecha a base de dados com a app parada: abre outra vez e repete uma vez */
async function tenta(modo,f){try{if(!bd)await abre();return await faz(modo,f)}catch(e){if(e?.name=='QuotaExceededError')throw e;try{bd?.close()}catch(_){}bd=null;await abre();return faz(modo,f)}}
const novo=d=>{d.sujos=new Set;d.pg??=new Set;d.tocados={add:c=>{d.sujos.add(c);d.pg.add(c)}};return d};
async function le(){const [b,pg,copia]=await tenta('readonly',(b,m)=>[b.getAll(),m.get('pg'),m.get('copia')]);const d=novo(Base.ler('# Base de dados do Motus\n'+b.result.join('\n')));d.pg=new Set(pg.result||[]);d.copia=copia.result||null;return d}
/* so da por gravado depois de o telemovel confirmar */
function grava(d){return fila=fila.catch(()=>{}).then(async()=>{const su=d.sujos,ms=new Set([...su].map(c=>d.recs.get(c)?.t.slice(0,7)).filter(Boolean)),m=new Map([...ms].map(k=>[k,[]]));if(ms.size)for(const r of d.recs.values())m.get(r.t.slice(0,7))?.push(Base.linha(r));d.sujos=new Set;
  try{await tenta('readwrite',(b,o)=>{for(const [k,l] of m)b.put(l.join('\n'),k);b.put(d.outras.join('\n'),'outras');o.put([...d.pg],'pg');o.put(d.copia,'copia')})}catch(e){for(const c of su)d.sujos.add(c);throw Error('Não consegui guardar. Liberta espaço no telemóvel.')}})}
return {le,grava,novo}})();
