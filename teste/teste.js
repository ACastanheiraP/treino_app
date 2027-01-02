'use strict';
/* Ecra minimo para provar, num iPhone verdadeiro, o caminho de guardar e carregar. Tudo inventado. */
const $=s=>document.querySelector(s),E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CH='motus-teste',BASE='base_dados.txt',EXTRA=['Peito/Costas: força','Mobilidade da manhã','Pernas?','Ombros e braços','Tendões'];
let S={n:0,treinos:['Inferiores','Superiores'],pend:2,copia:null,hist:[]},pronto=null,res=null,ocup=false;
try{S=Object.assign(S,JSON.parse(localStorage.getItem(CH)||'{}'))}catch(e){}
const guarda=()=>{try{localStorage.setItem(CH,JSON.stringify(S))}catch(e){aviso('Não consegui guardar. Liberta espaço no telemóvel.')}};
let ta;function aviso(t){const a=$('#aviso');a.textContent=t;a.classList.add('on');clearTimeout(ta);ta=setTimeout(()=>a.classList.remove('on'),3200)}
const quando=t=>{const d=new Date(t);return `${['dom','seg','ter','qua','qui','sex','sáb'][d.getDay()]} ${d.getDate()} ${['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'][d.getMonth()]}, ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
const pl=(n,a,b)=>`${n} ${n==1?a:b}`;
/* cerca de 4 MB, como uma base de dados com anos de percursos */
let corpo='';function percursos(){if(corpo)return corpo;let x=7;const r=()=>(x=(x*1103515245+12345)%2147483648)/2147483648,l=[];for(let i=0;i<400;i++){const p=[];for(let j=0;j<250;j++)p.push(`${(39+r()/50).toFixed(5)},${(-30+r()/50).toFixed(5)},${(r()*90).toFixed(1)},${120+Math.floor(r()*40)},${(8+r()*3).toFixed(1)},${(j/40).toFixed(2)}`);l.push(`TRACADO;${new Date(Date.UTC(2024,0,1+i)).toISOString().slice(0,10)} 19:00;${p.join('|')}`)}return corpo=l.join('\r\n')}
const linhas=t=>[1,2,3].map(i=>`PLANO;${t.replace(/;/g,',')};${i};Exercício inventado ${i};pernas;3;10;;60;;;;`).join('\r\n');
const fecho=t=>t+'\r\n# FIM\r\n';
const soma=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(a=>a.toString(16).padStart(2,'0')).join('');
/* os ficheiros ficam prontos antes do toque: o iPhone so aceita a partilha logo a seguir ao gesto */
async function prepara(){pronto=null;const n=S.n+1,c=`# Motus, teste com dados inventados. Cópia n.º ${n}`,nomes=nomesFicheiros(S.treinos,[BASE]),t=[[BASE,fecho(`${c}\r\n${S.treinos.map(linhas).join('\r\n')}\r\n${percursos()}`)],...S.treinos.map((a,i)=>[nomes[i],fecho(`${c}\r\n${linhas(a)}`)])];
 const fs=t.map(([a,b])=>new File(['\ufeff'+b],a,{type:'text/plain'})),h={};for(const f of fs)h[f.name]=await soma(await f.arrayBuffer());pronto={n,fs,h};pinta()}
const pode=()=>{try{return !!(pronto&&navigator.canShare?.({files:pronto.fs}))}catch(e){return false}};
async function partilha(){if(!pronto||ocup)return;const p=pronto,nt=S.pend;if(!pode()){aviso('Este navegador não partilha ficheiros');return}
 ocup=true;$('button.p').disabled=true;
 S.n=p.n;S.hist=[{n:p.n,t:Date.now(),h:p.h,ok:0},...S.hist].slice(0,8);guarda();
 /* so ficheiros: com titulo ou texto, o iPhone pode deixar os ficheiros de fora ou juntar outro */
 let m;try{await navigator.share({files:p.fs});const h=S.hist.find(a=>a.n==p.n);h.ok=1;S.copia={n:p.n,t:Date.now()};S.pend=Math.max(0,S.pend-nt);res=null;m=`Cópia n.º ${p.n} entregue`}catch(e){m=e.name=='AbortError'?'Cancelado. Os treinos continuam por guardar.':`O iPhone recusou a partilha (${e.name})`}
 ocup=false;guarda();aviso(m);prepara()}
async function confirma(l){const u=S.hist.find(a=>a.ok);if(!u){res=[['at','Ainda não guardaste nenhuma cópia','Carrega primeiro em Guardar.']];pinta();return}
 const o=[],vi=new Set,de=new Map;for(const a of [...S.hist].reverse())for(const [f,h] of Object.entries(a.h))de.set(h,{n:a.n,f});
 for(const f of l){const nome=f.name.normalize('NFC');let b;try{b=await f.arrayBuffer()}catch(e){o.push(['ma',nome,'Não consegui ler o ficheiro.']);continue}const d=de.get(await soma(b));
  if(d&&d.n==u.n){vi.add(d.f);o.push(d.f==nome?['ok',nome,`Igual à cópia n.º ${u.n}`]:['at',nome,`Conteúdo certo, mas o nome mudou. Devia ser «${d.f}».`])}
  else if(d)o.push(['ma',nome,`É da cópia n.º ${d.n}. A n.º ${u.n} não a substituiu.`]);
  else{const t=new TextDecoder().decode(b.slice(0,400)),k=/Cópia n\.º (\d+)/.exec(t);o.push(['ma',nome,k?`O conteúdo mudou pelo caminho (cópia n.º ${k[1]}, ${b.byteLength} bytes).`:`Não é um ficheiro deste teste (${b.byteLength} bytes).`])}}
 for(const f of Object.keys(u.h))if(!vi.has(f)&&!o.some(a=>a[1]==f))o.push(['ma',f,'Falta. Não veio nos ficheiros escolhidos.']);
 const ok=o.every(a=>a[0]=='ok');o.unshift([ok?'ok':'ma',ok?'Está tudo certo':'Há diferenças',`${pl(l.length,'ficheiro lido','ficheiros lidos')}, última cópia n.º ${u.n}`]);res=o;pinta();$('#res')?.scrollIntoView({block:'start'})}
const SI={ok:'✓',at:'!',ma:'✕','':''},li=([c,a,b])=>`<div class="es ${c}"><i aria-hidden="true">${SI[c]}</i><div><b>${E(a)}</b><span class="s">${E(b)}</span></div></div>`;
function pinta(){const nm=nomesFicheiros(S.treinos,[BASE]),ic=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
 $('#ecra').innerHTML=`<div class="topo"><div><h1>Motus</h1><p class="s">Teste de guardar e carregar, com dados inventados</p></div></div>
<div>${li([S.copia?'ok':'',S.copia?`Última cópia: ${quando(S.copia.t)}`:'Ainda não há nenhuma cópia',S.copia?`N.º ${S.copia.n}`:'Carrega em Guardar, em baixo.'])}${li(S.pend?['at',pl(S.pend,'treino por guardar','treinos por guardar'),'Só estão neste telemóvel.']:['ok','Nenhum treino por guardar',''])}</div>
${res?`<h2 id="res">Confirmação</h2><div>${res.map(li).join('')}</div>`:''}
<h2>Vão ser guardados</h2><div>${li(['',BASE,pronto?`Base de dados, ${(pronto.fs[0].size/1048576).toFixed(1).replace('.',',')} MB`:'A preparar'])}${S.treinos.map((t,i)=>li(['',nm[i],`Treino «${t}»`])).join('')}</div>
${S.treinos.length<2+EXTRA.length?'<button class="t" data-a="mais">Acrescentar um treino inventado</button>':''}
<h2>Confirmar a pasta</h2><p class="s">Escolhe todos os ficheiros da pasta onde guardaste.</p><button data-a="carrega" id="bc">Carregar ficheiros</button>
<h2>Este telemóvel</h2><div>${li([ic?'ok':'at',ic?'Aberto pelo ícone':'Aberto no navegador',ic?'':'O teste só conta aberto pelo ícone do ecrã principal.'])}${li(!pronto?['','A preparar os ficheiros','']:pode()?['ok','Aceita partilhar ficheiros','']:['ma','Não aceita partilhar ficheiros',''])}</div>
<div class="fx"><button class="p" data-a="guarda" ${pronto&&!ocup?'':'disabled'}>Guardar</button></div>`}
document.addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(a=='guarda')partilha();else if(a=='carrega')$('#fich').click();else if(a=='mais'){const t=EXTRA.find(t=>!S.treinos.includes(t));if(t){S.treinos.push(t);S.pend++;guarda();prepara();pinta()}}});
$('#fich').addEventListener('change',async e=>{const l=[...e.target.files];if(l.length){aviso('A ler os ficheiros');await confirma(l)}e.target.value=''});
pinta();prepara();navigator.storage?.persist?.();if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(()=>{});
