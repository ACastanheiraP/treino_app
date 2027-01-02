/* gerado por app.py no repositorio do painel: nao editar aqui */
const $=s=>document.querySelector(s),E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const N=(v,c=0)=>Number(v).toLocaleString('pt-PT',{minimumFractionDigits:c,maximumFractionDigits:c});
const MS=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'],DS=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const D=s=>{const [a,b]=s.split(' ');const [y,m,d]=a.split('-').map(Number);const [h,i]=(b||'12:00').split(':').map(Number);return new Date(y,m-1,d,h,i)};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dc=(s,ano)=>{const d=D(s);return `${d.getDate()} ${MS[d.getMonth()]}`+(ano||d.getFullYear()!=new Date().getFullYear()?` ${d.getFullYear()}`:'')};
const T=m=>{const s=Math.round(m)*60,h=Math.floor(s/3600);return h?`${h} h ${String(Math.floor(s%3600/60)).padStart(2,'0')} min`:`${Math.floor(s/60)} min`};
const R=s=>{s=Math.round(s);return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
const add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const TP={corrida:['Corrida','var(--co)'],bicicleta:['Bicicleta','var(--bi)'],natacao:['Natação','var(--na)'],forca:['Força','var(--tx2)'],caminhada:['Caminhada','var(--tx2)']};
const OU={HighIntensityIntervalTraining:'Treino intervalado',Yoga:'Ioga',Elliptical:'Elíptica',Rowing:'Remo',Tennis:'Ténis',Paddle:'Padel',Soccer:'Futebol',Other:'Outro'};
const APP=true,LG=()=>innerWidth<=600?370:560; /* na app do telemovel o gerador poe APP=true */
const nome=t=>TP[t]?.[0]||OU[t.replace('outro:','')]||t.replace('outro:','');const cor=t=>TP[t]?.[1]||'var(--tx2)';
let B,tr=[],filtro='todos',sel=null,quantos=25,periodo=180;
const api=(u,o)=>local(u,o);
const post=(u,b)=>api(u,{method:'POST',body:b});
async function carregar(){const novo=!B;B=await api('/api/dados');if(novo){RZ.dataset.cor=B.opcoes.cores||'petroleo';amostras()}configura();
 tr=B.treinos.map(x=>({t:x[0],tipo:x[1],min:+x[2],km:+x[3],kcal:+x[4],fc:+x[5],fcx:+x[6],sub:+x[7],pis:+x[8],zn:x[9].split('/').map(Number),fonte:x[10],fim:x[11]}));ligaGin();tr.sort((a,b)=>a.t<b.t?1:a.t>b.t?-1:0);desenhar()}
/* a sessao registada na app e a gravada pelo relogio sao um so treino: a da app acaba perto do fim da do relogio */
function ligaGin(){const f=tr.filter(x=>x.tipo=='forca').map(x=>({x,a:+D(x.t),b:+D(x.fim||x.t)})),par=[];for(const s of B.ginasio||[]){const d=+D(s.d);for(const q of f)if(d>=q.a-3e5&&d<=q.b+36e5)par.push([Math.abs(d-q.b),s,q.x])}
 for(const [,s,x] of par.sort((a,b)=>a[0]-b[0]))if(!s.x&&!x.gin){s.x=x;x.gin=s}
 for(const s of B.ginasio||[]){if(!s.x)tr.push({t:s.d,tipo:'forca',min:s.m,km:0,kcal:0,fc:0,fcx:0,sub:0,pis:0,zn:[0,0,0,0],fonte:'',fim:s.d,gin:s});delete s.x}}
/* forca no computador: lista a esquerda; a direita o boneco do exercicio escolhido, como se faz e a evolucao */
let gEx='',gU=0,gL=0;const GRM={gluteos:'gluteos',pernas:'quadriceps',costas:'costas',peito:'peito',ombros:'ombros',bracos:'biceps',abdomen:'abdominais'};
const gFicha=n=>{const e=window.fichaEx?.(n);if(e)return e;const g=B.ginasio.flatMap(s=>s.ex).find(a=>a.n==n)?.g;return {n,m:GRM[g]||'quadriceps',t:'k'}};
function gPainel(s){if(!s.ex.some(e=>e.n==gEx))gEx=s.ex[0]?.n||'';ligaB();if(!gL){gL=1;requestAnimationFrame(cicloG)}
 return `<div class="gl">${gHTML(s)}</div><div class="gx" id="gx">${gDet(gEx,s.d)}</div>`}
function gDet(n,ate){if(!n)return '';const k=gMed(n),t=B.tipos[n],u=k?t=='tempo'?' s':' rep.':' kg',l=B.ginasio.filter(s=>s.d<=ate).map(s=>({d:s.d,x:s.ex.find(e=>e.n==n)})).filter(a=>a.x).map(a=>({d:a.d,v:Math.max(...a.x.s.map(q=>q[k]))})),h=l.slice(-8),M=Math.max(...h.map(a=>a.v),1),m=Math.min(...h.map(a=>a.v),M)*.6,f=v=>N(v,v%1?v*10%1?2:1:0),p0=l[0]?.v,pf=l.at(-1)?.v;
 const e=gFicha(n),dc1=window.fichaEx?.dica(e)||'';
 return `<canvas class="gv" data-n="${E(n)}" aria-hidden="true"></canvas><div class="gt1"><h3>${E(n)}</h3>${dc1?`<p>${dc1}</p>`:''}</div><div class="gev"><div class="gcs" role="img" aria-label="Melhor série em cada treino: ${h.map(a=>`${dc(a.d)}, ${f(a.v)}${u}`).join('; ')}">${h.map((a,i)=>{const b=l[l.length-h.length+i-1]?.v;return `<div><b>${f(a.v)}</b><i class="${b==null||a.v==b?'':a.v>b?'su':'de'}" style="--h:${Math.round(18+(a.v-m)/((M-m)||1)*46)}"></i><span>${curta(a.d)}</span></div>`}).join('')}</div><p><b>${f(pf)}${u}</b> ${k?'na melhor série':'na série mais pesada'}<br>${l.length<2?'Primeiro treino com este exercício':pf==p0?`Igual desde ${curta(l[0].d)}`:`${pf>p0?'+':'−'}${f(Math.abs(pf-p0))}${u} desde ${curta(l[0].d)}`}</p></div>`}
function cicloG(ms){requestAnimationFrame(cicloG);if(bEst!=2||vis!='treino'||document.hidden||ms-gU<31||$('#gav').open)return;const e=$('#gin .gv');if(!e||!e.clientWidth)return;gU=ms;if(gL==1&&window.fichaEx){gL=2;$('#gx').innerHTML=gDet(gEx,escol.gin.d);return}const M=movEx(gFicha(e.dataset.n)),q=quieto.matches;
 if(!q||!e.dataset.ok){const t=ms%3400/3400,a=t<.40?t/.40:t<.50?1:t<.92?1-(t-.5)/.42:0,w=Math.min(1100,Math.round(e.clientWidth*Math.min(2,devicePixelRatio||1))),h=Math.round(w*e.clientHeight/e.clientWidth);boneco.quadro(M,M.seq?q?.7:ms%5400/5400:q?.9:a*a*(3-2*a),w,h,0,0,1);if(e.width!=w||e.height!=h){e.width=w;e.height=h}const c=e.getContext('2d');c.clearRect(0,0,w,h);c.drawImage(boneco.gl.domElement,0,0);e.dataset.ok=1}
 const r=$('#gin canvas[data-g1]:not([data-ok])');if(r){const X1=movEx(gFicha(r.dataset.g1));boneco.quadro(X1,X1.seq?.75:.9,132,132,0,0,1);r.width=r.height=132;r.getContext('2d').drawImage(boneco.gl.domElement,0,0);r.dataset.ok=1}}
const nomeT=x=>x.gin?E(x.gin.p):E(nome(x.tipo));
/* cada serie ao lado da mesma serie da vez anterior; conta a carga ou, sem carga, as repeticoes ou os segundos */
const gMed=n=>{const t=B.tipos[n];return t=='tempo'||t=='corpo'&&!B.ginasio.some(s=>s.ex.some(e=>e.n==n&&e.s.some(q=>q[0]>0)))?1:0},gVez=(n,d)=>B.ginasio.filter(s=>s.d<d).map(s=>s.ex.find(e=>e.n==n)).filter(Boolean);
const gSer=(n,q)=>{const t=B.tipos[n],u=t=='tempo'?`${N(q[1])} s`:`${N(q[1])} rep.`,k=N(q[0],q[0]%1?q[0]*10%1?2:1:0);return !t||t=='carga'?`${k} kg × ${N(q[1])}`:q[0]?`${u} + ${k} kg`:u};
function gRes(s){let rec=0,kg=0,ns=0;for(const e of s.ex){const k=gMed(e.n),a=gVez(e.n,s.d);ns+=e.s.length;if(B.tipos[e.n]!='tempo')kg+=e.s.reduce((x,q)=>x+q[0]*q[1],0);if(a.length&&Math.max(...e.s.map(q=>q[k]))>Math.max(...a.flatMap(x=>x.s.map(q=>q[k]))))rec++}return {rec,kg,ns}}
const gHTML=s=>`<div class="lg"><span><i style="background:var(--gs)"></i>Subiu</span><span><i style="background:var(--gi)"></i>Igual</span><span><i style="background:var(--gd)"></i>Desceu</span></div><div class="exg">${s.ex.map(e=>{const k=gMed(e.n),a=gVez(e.n,s.d).at(-1)?.s;return `<button class="ex1" data-hi="${E(e.n)}"${APP?'':` aria-pressed="${e.n==gEx}"`}><canvas data-g1="${E(e.n)}" aria-hidden="true"></canvas><span class="e2"><b>${E(e.n)}</b><span class="sr">${e.s.map((q,i)=>{const p=a?.[i],c=!p?'':q[k]>p[k]?'su':q[k]<p[k]?'de':'';return `<i class="${c}"${c?` title="${c=='su'?'Subiu':'Desceu'}"`:''}>${gSer(e.n,q)}</i>`}).join('')}</span></span></button>`}).join('')}</div>`;
function ritmo(x){if(!x.km)return '';if(x.tipo=='natacao')return R(x.min*60/(x.km*10))+' /100 m';if(x.tipo=='bicicleta')return N(x.km/x.min*60,1)+' km/h';return R(x.min*60/x.km)+' /km'}
const dista=x=>!x.km?'':x.tipo=='natacao'?N(x.km*1000)+' m':N(x.km,2)+' km';
function esf(x){if(!x.fc)return '';const t=x.zn.reduce((a,b)=>a+b,0)||1;return x.fc>ZN[2]-5||x.zn[3]/t>=.25?'Forte':x.fc>ZN[1]||(x.zn[2]+x.zn[3])/t>=.4?'Moderado':'Fácil'}
/* ---- graficos ---- */
const dica=$('#dica');function mostra(e,t){dica.textContent=t;dica.style.display='block';const w=dica.offsetWidth;dica.style.left=Math.min(innerWidth-w-8,Math.max(8,e.clientX-w/2))+'px';dica.style.top=Math.max(8,e.clientY-dica.offsetHeight-14)+'px'}
const esconde=()=>dica.style.display='none';
function passos(a,b,n=4){const r=(b-a)||1,p=10**Math.floor(Math.log10(r/n)),q=[1,2,5,10].map(k=>k*p).find(k=>r/k<=n+.5);const o=[];for(let v=Math.ceil(a/q-1e-9)*q;v<=b+1e-9;v+=q)o.push(+v.toFixed(6));return o}
let ng=0;const pend=[];
/* s:[{n,c,p:[[x,y,rot]]}] o:{h,meta,un,casas,area,min,fx,x0,x1,quebra} */
function linha(s,o={}){const W=LG(),H=o.h||190,L=38,Rr=o.meta?58:12,TO=10,BO=24,ps=s.flatMap(a=>a.p);if(!ps.length)return '<p class="vz">Sem dados neste período.</p>';
 let x0=o.x0??Math.min(...ps.map(p=>p[0])),x1=o.x1??Math.max(...ps.map(p=>p[0]));if(x0==x1){x0-=864e5;x1+=864e5}
 let ys=ps.map(p=>p[1]);if(o.meta)ys=ys.concat(o.meta);let a=Math.min(...ys),b=Math.max(...ys),f=(b-a)*.12||1;a=o.min??a-f;b+=f;
 const X=v=>L+(v-x0)/(x1-x0)*(W-L-Rr),Y=v=>H-BO-(v-a)/(b-a)*(H-TO-BO);let g='';
 for(const v of passos(a,b))g+=`<line x1="${L}" x2="${W-Rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--gr)"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end">${N(v,v%1?1:0)}</text>`;
 const nx=5;let ult='';for(let i=0;i<nx;i++){const v=x0+(x1-x0)*i/(nx-1),l=o.fx(v,x1-x0);if(l!=ult)g+=`<text x="${X(v)}" y="${H-5}" text-anchor="${i?i==nx-1?'end':'middle':'start'}">${l}</text>`;ult=l}
 if(o.meta)g+=`<line x1="${L}" x2="${W-Rr}" y1="${Y(o.meta)}" y2="${Y(o.meta)}" stroke="var(--tx2)" stroke-dasharray="4 4"/><text x="${W-Rr+6}" y="${Y(o.meta)+4}">meta ${N(o.meta,o.meta%1?1:0)}</text>`;
 for(const q of s){let d='',ant=null;for(const p of q.p){d+=(ant!=null&&(!o.quebra||p[0]-ant<=o.quebra)?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1);ant=p[0]}
  if(o.area)g+=`<path d="${d}L${X(q.p.at(-1)[0])} ${H-BO}L${X(q.p[0][0])} ${H-BO}Z" fill="${q.c}" opacity=".14"/>`;
  if(!q.so)g+=`<path d="${d}" fill="none" stroke="${q.c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  if(q.so||q.p.length<40)for(const p of q.p)g+=`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="${q.so?3:q.p.length<15?4:2.5}" fill="${q.c}" ${q.so?'opacity=".45"':'stroke="var(--sup)" stroke-width="1"'}/>`}
 const id='g'+(++ng);pend.push(()=>{const el=document.getElementById(id);if(!el)return;const v=el.querySelector('.mira');
  el.onpointermove=e=>{const r=el.getBoundingClientRect(),mx=(e.clientX-r.left)/r.width*W;let best,bd=1e9;for(const q of s)for(const p of q.p){const k=Math.abs(X(p[0])-mx);if(k<bd-.01){bd=k;best=p}}
   v.setAttribute('x1',X(best[0]));v.setAttribute('x2',X(best[0]));v.style.opacity=1;
   mostra(e,[best[2]].concat(s.map(q=>{const p=q.p.find(p=>p[0]==best[0]);return p?`${q.n}: ${N(p[1],o.casas??0)}${o.un?' '+o.un:''}`:null})).filter(Boolean).join('\n'))};
  el.onpointerleave=()=>{esconde();v.style.opacity=0}});
 return `<svg id="${id}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${E(s.map(q=>q.n).join(', '))}">${g}<line class="mira" y1="${TO}" y2="${H-BO}" stroke="var(--tx2)" opacity="0"/></svg>`}
/* d:[{r,rot,v:[..]}] */
function barras(d,cores,nomes,o={}){const W=o.w||LG(),H=o.h||190,L=38,BO=24,TO=10,Rr=o.meta?58:8;const tot=d.map(x=>x.v.reduce((a,b)=>a+b,0));const m=Math.max(...tot,o.meta||0,.001)*1.08;
 const Y=v=>H-BO-v/m*(H-TO-BO),bw=(W-L-Rr)/d.length,w=Math.min(24,bw-2);let g='';
 for(const v of passos(0,m))g+=`<line x1="${L}" x2="${W-Rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--gr)"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end">${N(v,v%1?1:0)}</text>`;
 const sal=Math.ceil(d.length/(W/75));
 d.forEach((x,i)=>{const cx=L+bw*(i+.5);let ac=0;x.v.forEach((v,k)=>{if(!v)return;const y1=Y(ac),y2=Y(ac+v),top=!x.v.slice(k+1).some(z=>z),h=Math.max(.5,y1-y2-(ac?2:0)),r=top?Math.min(4,h,w/2):0;
   g+=`<path d="M${cx-w/2} ${y2+h}V${y2+r}q0 ${-r} ${r} ${-r}h${w-2*r}q${r} 0 ${r} ${r}V${y2+h}Z" fill="${cores[k]}"/>`;ac+=v});
  if(i%sal==0)g+=`<text x="${cx}" y="${H-5}" text-anchor="middle">${x.r}</text>`;
  g+=`<rect class="alvo" data-d="${E(x.rot+'\n'+(nomes.length>1?nomes.map((n,k)=>n+': '+o.f(x.v[k])).join('\n')+'\nTotal: ':'')+o.f(tot[i]))}" x="${cx-bw/2}" y="${TO}" width="${bw}" height="${H-TO-BO}" fill="transparent"/>`});
 if(o.meta)g+=`<line x1="${L}" x2="${W-Rr}" y1="${Y(o.meta)}" y2="${Y(o.meta)}" stroke="var(--tx2)" stroke-dasharray="4 4"/><text x="${W-Rr+6}" y="${Y(o.meta)+4}">meta ${N(o.meta,o.meta%1?1:0)}</text>`;
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${E(o.n||'')}">${g}</svg>`+(nomes.length>1?`<div class="leg">${nomes.map((n,k)=>`<span><i style="background:${cores[k]}"></i>${n}</span>`).join('')}</div>`:'')}
document.addEventListener('pointermove',e=>{const a=e.target.closest?.('.alvo');if(a)mostra(e,a.dataset.d);else if(!e.target.closest?.('svg'))esconde()});
const tabela=(cab,ls)=>`<details><summary>Ver valores</summary><div class="rol"><table><tr>${cab.map((c,i)=>`<th${i?' class="n"':''}>${c}</th>`).join('')}</tr>${ls.map(l=>`<tr>${l.map((c,i)=>`<td${i?' class="n"':''}>${c}</td>`).join('')}</tr>`).join('')}</table></div></details>`;
const fxd=(v,r)=>{const d=new Date(v);return r>300*864e5?`${MS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`:`${d.getDate()} ${MS[d.getMonth()]}`};
/* ---- resumo ---- */
const media=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
function ultimos(s,dias){const l=add(new Date(),-dias);return s.filter(x=>D(x[0])>=l).map(x=>x[1])}
async function detalhe(x,el){let q={};try{q=await api('/api/perfil?t='+encodeURIComponent(x.t))}catch(e){}
 const d=D(x.t);let h=`<h3><span class="dot" style="background:${cor(x.tipo)}"></span>${nomeT(x)}, ${DS[d.getDay()].toLowerCase()} ${dc(x.t,1)} às ${x.t.slice(11)}</h3><div class="dl">`;
 for(const [a,b] of [['Distância',dista(x)],['Tempo',T(x.min)],[x.tipo=='bicicleta'?'Velocidade':'Ritmo',ritmo(x)],['Pulsação média',x.fc?x.fc+' bpm':''],['FC máxima',x.fcx?x.fcx+' bpm':''],['Subida',x.sub?x.sub+' m':''],['Esforço',esf(x)],['Energia',x.kcal?N(x.kcal)+' kcal':'']])if(b)h+=`<div><span class="rt">${a}</span><b>${b}</b></div>`;
 h+='</div>';const zt=x.zn.reduce((a,b)=>a+b,0);
 if(zt>1){const zn=ZR();h+=`<span class="rt">Tempo por zona de pulsação (bpm)</span><div class="zn">${x.zn.map((z,i)=>z?`<i style="flex:${z};background:var(--z${i+1})"></i>`:'').join('')}</div><div class="leg">${zn.map((n,i)=>`<span><i style="background:var(--z${i+1})"></i>${n}: ${N(x.zn[i])} min</span>`).join('')}</div>`}
 if(x.gin)h+=`<div style="margin-top:20px">${gHTML(x.gin)}</div>`;
 if(q.perfil){const p=q.perfil.split('|').map(a=>a.split(',').map(Number)),fx=v=>N(v,1)+' km',r=a=>N(a[0],1)+' km';
  h+=`<div class="g g2" style="margin-top:20px"><div><span class="rt">Altitude (m)</span>${linha([{n:'Altitude',c:'var(--tx2)',p:p.map(a=>[a[0],a[1],r(a)])}],{h:150,area:1,un:'m',fx,x0:0})}</div>`;
  const f=p.filter(a=>a[2]);if(f.length>5)h+=`<div><span class="rt">Pulsação (bpm)</span>${linha([{n:'FC',c:cor(x.tipo),p:f.map(a=>[a[0],a[2],r(a)])}],{h:150,un:'bpm',fx,x0:0,x1:p.at(-1)[0]})}</div>`;h+='</div>'}
 if(q.parciais){const p=q.parciais.split('|').map(a=>a.split('/').map(Number));
  if(x.tipo=='natacao')h+=`<div style="margin-top:20px;max-width:600px"><span class="rt">Tempo por cada 100 m, com pausas (segundos)</span>${barras(p.map((a,i)=>({r:(i+1)*100,rot:`${i*100} a ${(i+1)*100} m`+(a[1]?`, ${a[1]} bpm`:''),v:[a[0]]})),[cor(x.tipo)],['Tempo'],{h:160,f:v=>R(v)})}</div>`;
  else h+=`<details class="td" open><summary>Parciais por quilómetro</summary><div class="rol"><table><tr><th>Km</th><th class="n">${x.tipo=='bicicleta'?'Velocidade':'Ritmo'}</th><th class="n">Pulsação média</th><th class="n">Subida</th></tr>${p.map((a,i)=>`<tr><td>${a[3]>.95?i+1:N(i+a[3],2)}</td><td class="n">${x.tipo=='bicicleta'?N(a[3]/a[0]*3600,1)+' km/h':R(a[0]/a[3])}</td><td class="n">${a[1]||''}</td><td class="n">${a[2]} m</td></tr>`).join('')}</table></div></details>`}
 el.innerHTML=h;liga()}
/* ---- treinos ---- */
function treinos(){const ls=tr.filter(x=>filtro=='todos'?x.tipo!='caminhada':x.tipo==filtro);const tem=['todos','corrida','bicicleta','natacao','forca','caminhada'].filter(t=>t=='todos'||tr.some(x=>x.tipo==t));
 let h=`<div class="lin" style="margin-top:20px"><div class="seg" role="group" aria-label="Desporto">${tem.map(t=>`<button data-f="${t}" aria-pressed="${t==filtro}">${t=='todos'?'Todos':nome(t)}</button>`).join('')}</div></div>`;
 const hj=new Date(),s0=add(new Date(hj.getFullYear(),hj.getMonth(),hj.getDate()),-((hj.getDay()+6)%7)),sm=[];for(let i=15;i>=0;i--)sm.push(add(s0,-7*i));
 const em=(x,a)=>{const d=D(x.t);return d>=a&&d<add(a,7)};const tps=filtro=='todos'?['corrida','bicicleta','natacao']:[filtro];const dd=['corrida','bicicleta','natacao'].includes(filtro);
 const w=sm.map(a=>({r:`${a.getDate()} ${MS[a.getMonth()]}`,rot:'Semana de '+dc(iso(a)),v:tps.map(t=>ls.filter(x=>x.tipo==t&&em(x,a)).reduce((s,x)=>s+(dd?x.km:x.min/60),0))}));
 h+=`<div class="cx"><h3>${dd?'Quilómetros':'Horas'} por semana</h3><p class="rt" style="margin:2px 0 10px">Últimas 16 semanas</p>${w.some(x=>x.v.some(v=>v))?barras(w,tps.map(cor),tps.map(nome),{f:v=>dd?N(v,1)+' km':T(v*60),n:'Volume semanal',w:true?0:1100,h:220}):'<p class="vz">Sem treinos nas últimas 16 semanas.</p>'}</div>`;
 const c=sel&&tr.find(x=>x.t==sel);h+=`<div id="det" class="cx" style="margin-top:12px" ${c?'':'hidden'}></div>`;
 h+=`<h2>${N(ls.length)} treinos</h2><div class="cx rol" style="padding:4px 8px"><table><tr><th>Data</th><th>Treino</th><th class="n">Distância</th><th class="n">Tempo</th><th class="n">Ritmo</th><th class="n">Pulsação média</th><th class="n">Subida</th><th>Esforço</th></tr>${ls.slice(0,quantos).map(x=>`<tr class="cl ${x.t==sel?'sel':''}" data-t="${E(x.t)}" tabindex="0"><td>${dc(x.t)}</td><td><span class="dot" style="background:${cor(x.tipo)}"></span>${nomeT(x)}</td><td class="n">${dista(x)}</td><td class="n">${T(x.min)}</td><td class="n">${ritmo(x)}</td><td class="n">${x.fc||''}</td><td class="n">${x.sub?x.sub+' m':''}</td><td>${esf(x)}</td></tr>`).join('')}</table></div>`;
 if(!ls.length)h+='<p class="vz">Ainda não há treinos. Copia a exportação da app Saúde para «Dados de input» e carrega em «Atualizar dados».</p>';
 if(ls.length>quantos)h+='<p><button id="mais">Mostrar mais</button></p>';h+='<p class="rt">Esforço pela pulsação. Moderado: média acima de '+ZN[1]+' bpm, ou 40% do tempo acima disso. Forte: média acima de '+(ZN[2]-5)+', ou 25% do tempo acima de '+ZN[2]+'.</p>';
 $('#treinos').innerHTML=h;if(c)detalhe(c,$('#det'))}
/* ---- corpo e sono ---- */
function corpo(){const hj=new Date(),l=add(hj,-periodo),fil=s=>s.filter(x=>D(x[0])>=l),x0=+l,x1=+hj;const pt=s=>fil(s).map(x=>[+D(x[0]),x[1],dc(x[0],1)]);
 const mm=s=>{const a=pt(s);return a.map((p,i)=>{let q=0,n=0;for(let j=i;j>=0&&p[0]-a[j][0]<6.5*864e5;j--){q+=a[j][1];n++}return [p[0],q/n,p[2]]})};
 const cx=(t,sub,g,tb)=>`<div class="cx"><h3>${t}</h3><p class="rt" style="margin:2px 0 10px">${sub}</p>${g}${tb||''}</div>`;
 const um=(t,sub,s,o,md)=>{const a=pt(s);return cx(t,sub,linha(!a.length?[]:md?[{n:'Medição',c:'var(--az)',p:a,so:1},{n:'Média de 7 dias',c:'var(--az)',p:mm(s)}]:[{n:t,c:'var(--az)',p:a}],{fx:fxd,x0,x1,quebra:21*864e5,...o}),a.length?tabela(['Data',o.un||t],[...a].reverse().map(p=>[p[2],N(p[1],o.casas||0)])):'')};
 let h=`<div class="lin" style="margin-top:20px"><div class="seg" role="group" aria-label="Período">${[[30,'30 dias'],[90,'3 meses'],[180,'6 meses'],[365,'1 ano'],[4000,'Tudo']].map(([v,n])=>`<button data-p="${v}" aria-pressed="${v==periodo}">${n}</button>`).join('')}</div></div><div class="g g2">`;
 if(periodo>=4000){const t=[B.peso,B.fcrep,B.vo2].map(s=>s[0]).filter(Boolean).map(x=>+D(x[0]));if(t.length)l.setTime(Math.min(...t))}
 h+=um('Peso','kg',B.peso,{meta:meta('peso'),un:'kg',casas:1,x0:+l})+um('Massa gorda','% (a balança varia 2 a 3 pontos de dia para dia)',B.gordura,{meta:meta('gordura'),un:'%',casas:1,x0:+l});
 const sn=B.sono.filter(x=>D(x.Dia)>=l).slice(-30);h+=cx('Sono','Horas por noite, últimas 30 noites registadas neste período',sn.length?barras(sn.map(x=>({r:dc(x.Dia).replace(/ \d{4}$/,''),rot:`Noite para ${dc(x.Dia)}: ${x.Deitar} às ${x.Acordar}`,v:[x.Profundo/60,x.Rem/60,x.Essencial/60]})),['var(--z4)','var(--z3)','var(--z2)'],['Profundo','REM','Leve'],{meta:meta('sono'),f:v=>T(v*60),n:'Sono'}):'<p class="vz">Sem noites registadas neste período. Dorme com o relógio posto.</p>',sn.length?tabela(['Noite','Total','Profundo','REM','Acordado','Horas'],[...sn].reverse().map(x=>[dc(x.Dia),T(x.Total),T(x.Profundo),T(x.Rem),T(x.Acordado),`${x.Deitar} a ${x.Acordar}`])):'');
 h+=um('FC em repouso','bpm, com a média de 7 dias',B.fcrep,{meta:meta('fcrep'),un:'bpm',x0:+l},1)+um('VO2 máx.','ml/kg/min',B.vo2,{meta:meta('vo2'),un:'ml/kg/min',casas:1,x0:+l})+um('Variabilidade cardíaca','ms, com a média de 7 dias',B.vfc,{un:'ms',x0:+l},1)+um('Oxigénio no sangue','%, média do dia, com a média de 7 dias',B.spo2||[],{un:'%',casas:1,x0:+l},1)+um('Frequência respiratória','por minuto, a dormir, com a média de 7 dias',B.resp||[],{un:'por minuto',casas:1,x0:+l},1)+um('Recuperação cardíaca','bpm que o coração desce no primeiro minuto depois do treino',B.recup||[],{un:'bpm',x0:+l})+um('Passos','por dia, com a média de 7 dias',B.passos,{meta:meta('passos'),un:'passos',x0:+l},1);
 const te=B.tensao.filter(x=>D(x[0])>=l),tt=k=>te.map(x=>[+D(x[0]),+x[k],dc(x[0],1)+' '+x[0].slice(11)]);
 h+=cx('Tensão arterial','mmHg; a média da semana deve ficar abaixo de '+tenM(),te.length?linha([{n:'Sistólica',c:'var(--az)',p:tt(1)},{n:'Diastólica',c:'var(--la)',p:tt(2)}],{un:'mmHg',fx:fxd})+'<div class="leg"><span><i style="background:var(--az)"></i>Sistólica</span><span><i style="background:var(--la)"></i>Diastólica</span></div>':'<p class="vz">Ainda sem medições. Regista-as em «Registar».</p>',te.length?tabela(['Data','Sistólica','Diastólica'],[...te].reverse().map(x=>[dc(x[0])+' '+x[0].slice(11),x[1],x[2]])):'');
 const di=B.diario.filter(x=>D(x[0])>=l);h+=cx('Diário','Cafés, vinho, jantares fartos e joelho',di.length?`<div class="rol" style="max-height:260px;overflow:auto"><table><tr><th>Dia</th><th class="n">Cafés</th><th class="n">Copos</th><th>Jantar farto</th><th class="n">Joelho</th><th>Nota</th></tr>${[...di].reverse().map(x=>`<tr><td>${dc(x[0])}</td><td class="n">${E(x[1])}</td><td class="n">${E(x[2])}</td><td>${x[3]=='1'?'Sim':''}</td><td class="n">${E(x[4])}</td><td style="white-space:normal">${E(x[6])}</td></tr>`).join('')}</table></div>`:'<p class="vz">Ainda sem registos.</p>');
 $('#corpo').innerHTML=h+'</div>'}
/* ---- registar ---- */
function registar(dia){dia=dia||iso(new Date());const x=B.diario.find(a=>a[0]==dia)||[];const ag=new Date();
 const c=(n,k,v,o='')=>`<label>${n}<input name="${k}" inputmode="decimal" autocomplete="off" value="${E(v)}" ${o}></label>`;
 $('#registar').innerHTML=`<form class="cx" id="fr" style="margin-top:20px;max-width:760px"><fieldset><div class="g"><label>Dia<input type="date" name="dia" value="${dia}" max="${iso(ag)}" required></label><label>Hora da medição<input type="time" name="hora" value="${String(ag.getHours()).padStart(2,'0')}:${String(ag.getMinutes()).padStart(2,'0')}"></label></div></fieldset>
 <fieldset><legend>Medições</legend><div class="g">${c('Peso (kg)','peso','')}${c('Massa gorda (%)','gordura','')}${c('Tensão sistólica','sistolica','')}${c('Tensão diastólica','diastolica','')}${c('Pulso (bpm)','pulso','')}</div></fieldset>
 <fieldset><legend>Dia</legend><div class="g">${c('Cafés','cafes',x[1])}${c('Copos de vinho ou outras bebidas','copos',x[2])}${c('Dor no joelho (0 a 10)','joelho',x[4])}<label class="ck"><input type="checkbox" name="jantar" ${x[3]=='1'?'checked':''}>Jantar farto</label></div><label style="margin-top:12px">Nota<textarea name="nota" rows="2">${E(x[6])}</textarea></label></fieldset>
 <button class="p">Guardar registo</button> <span id="fm" role="status"></span></form>`;
 const f=$('#fr');f.dia.onchange=()=>registar(f.dia.value);f.onsubmit=async e=>{e.preventDefault();const o=Object.fromEntries(new FormData(f));o.jantar=f.jantar.checked?'1':'';o.esforco=x[5]||'';
  try{await post('/api/registo',JSON.stringify(o));await carregar();$('#fm').textContent='Registo guardado.'}catch(er){$('#fm').innerHTML=`<span class="er">${E(er.message)}</span>`}}}
/* ===== Exercicios: nome, video e explicacao. O movimento de cada um esta em bonecos.js ===== */
const EX={
 parede:{n:"Encostado à parede",c:"Costas na parede, joelhos a cerca de 60°, peso nos calcanhares. Respira sempre.",l:1},
 agacha:{n:"Agachamento lento",c:"3 segundos a descer e 3 a subir, até uma cadeira. O joelho segue a direção do pé."},
 ponte:{n:"Ponte de glúteos a uma perna",c:"Empurra pelo calcanhar e sobe a anca até ficar em linha com o joelho. Segura 2 segundos."},
 calc:{n:"Elevação de calcanhar num degrau",c:"Sobe com as duas pernas, desce só com uma, em 3 segundos. Segura-te à parede."},
 gato:{n:"Gato e vaca",c:"Arredonda as costas a expirar, afunda a barriga a inspirar. Devagar."},
 flexor:{n:"Frente da anca, joelho no chão",c:"Põe uma almofada debaixo do joelho. Aperta o glúteo e leva a anca à frente, sem arquear as costas.",l:1},
 frente:{n:"Tocar nos pés, sentado no chão",c:"Joelhos um pouco soltos. Inclina a partir da anca e respira devagar, sem dar balanço.",l:1},
 figura4:{n:"Glúteo, em figura de 4",c:"Tornozelo cruzado sobre o outro joelho. Puxa a coxa para o peito.",l:1},
 quad:{n:"Quadricípite, deitado de lado",c:"Puxa o calcanhar para o glúteo com os joelhos juntos. É o que mais alivia a rótula.",l:1},
 gemeos:{n:"Gémeos na parede",c:"Perna de trás esticada e calcanhar no chão. Leva a anca à frente.",l:1},
 livro:{n:"Livro aberto (rotação da coluna)",c:"De lado, joelhos dobrados e quietos. Abre o braço para trás e acompanha com os olhos. Prepara a mariposa."},
 crianca:{n:"Postura da criança, braços à frente",c:"Senta nos calcanhares e estica as mãos para longe. Alonga os dorsais, para a água.",l:1},
 flex:{n:"Flexões",c:"Corpo em linha, cotovelos a 45°. Pára com 2 repetições de reserva."},
 remada:{n:"Remada com mochila",c:"Tronco inclinado e costas direitas. Puxa a mochila até à anca, devagar a descer."},
 pike:{n:"Flexões com a anca alta",c:"Anca alta, a cabeça desce entre as mãos. Trabalha os ombros."},
 rext:{n:"Rotação externa do ombro com elástico",c:"Cotovelos colados ao corpo. Afasta as mãos devagar. Protege os ombros na natação."},
 lateral:{n:"Prancha lateral",c:"Cotovelo debaixo do ombro, anca alta e corpo em linha.",l:1}
};

/* ===== Calendario carregado de um TXT. Cada semana e a sua segunda-feira; um treino com dia entra nesse dia, sem dia fica por marcar ===== */
let CAL=new Map,DMK=new Map,AUTO=false;
const segDe=k=>maisD(k,-diaS(k)),semN=seg=>{const a=D(maisD(seg,3)).getFullYear();return [Math.round(dias(segDe(`${a}-01-04`),seg)/7)+1,a]};
const faixa=seg=>{const f=maisD(seg,6);return `${seg.slice(0,7)==f.slice(0,7)?D(seg).getDate():curta(seg)} a ${curta(f)}`};
const lim=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const DSP={corrida:'corrida',natacao:'natacao',bicicleta:'bicicleta',forca:'forca'},REL={corrida:'Corrida ao ar livre',natacao:'Natação em piscina (25 m)',bicicleta:'Ciclismo ao ar livre',forca:'Treino de força funcional'};
/* «Semana 1 de 2027 (4 a 10 jan)», «2027-S01» ou uma data. O que vem entre parenteses e so para quem le */
function quandoC(s){const d=/^\d{4}-\d\d-\d\d$/.test(s);if(d){if(iso(D(s))!=s)throw Error(`a data ${s} não existe`);return [segDe(s),s]}const t=lim(s).replace(/\(.*$/,''),n=+(/s(?:emana)?\s*(\d{1,2})\b/.exec(t)?.[1]||0),h=new Date().getFullYear(),a=+(/\b(20\d\d)\b/.exec(t)?.[1]||0);
 if(!n)throw Error(`não percebo «${s}». Escreve «Semana 2 de ${h}» ou uma data como ${h}-01-12`);if(!a)throw Error(`falta o ano em «${s}». Escreve «Semana ${n} de ${h}»`);const g=maisD(segDe(`${a}-01-04`),7*(n-1)),q=semN(g);if(q[0]!=n||q[1]!=a)throw Error(`${a} não tem semana ${n}`);return [g,'']}
const quantC=s=>{const m=/^(\d+(?:[.,]\d+)?)\s*(km|m|min)$/.exec(lim(s));if(!m)return null;const v=+m[1].replace(',','.')*(m[2]=='m'?.001:1);return v>0&&v<=(m[2]=='min'?900:400)?{[m[2]=='min'?'min':'km']:Math.round(v*1000)/1000}:null};
const esfC=s=>{const t=lim(s),m=/^intenso (\d{1,3})( min)?$/.exec(t);return !t||t=='leve'||t=='livre'?t:m&&+m[1]>0?'intenso '+m[1]:null};
const etapasC=s=>s?s.split('|').map(a=>a.split('=').map(b=>b.trim())).filter(a=>a[0]):[];
/* le o ficheiro todo; ou serve inteiro ou diz as linhas que tem de se corrigir */
function lerCal(txt){const ls=txt.replace(/^\ufeff/,'').split(/\r?\n/),er=[],ct={},W=new Map,w=g=>W.get(g)||W.set(g,{t:[],nota:''}).get(g);if(!ehCal(txt))throw Error('Esse ficheiro não é um calendário de treinos do Motus.');
 if(!ls.some(l=>l.trim()=='# FIM'))throw Error('O ficheiro está incompleto: falta a última linha, «# FIM». Espera que acabe de sincronizar e tenta outra vez.');
 ls.forEach((l,i)=>{if(!l.trim()||l[0]=='#')return;const c=l.split(';').map(a=>a.trim());try{if(c[0]!='CALENDARIO'&&c[0]!='NOTA')throw Error('tem de começar por CALENDARIO ou NOTA');const [g,dia]=quandoC(c[1]||'');if(c[0]=='NOTA'){w(g).nota=(c[2]||'').slice(0,80);return}
  const sp=DSP[lim(c[2]||'')],q=quantC(c[4]||''),ef=esfC(c[5]||''),et=etapasC(c[6]||'');if(!sp)throw Error(`não conheço o desporto «${c[2]||''}». Usa corrida, natação, bicicleta ou força`);if(!c[3])throw Error('falta o nome do treino');
  if(!q)throw Error(`não percebo a quantidade «${c[4]||''}». Escreve 5 km, 1000 m ou 30 min`);if(ef==null)throw Error(`não percebo o esforço «${c[5]}». Usa leve, livre, «intenso 16» ou nada`);if(c.length>8)throw Error('tem «;» a mais dentro de um texto');
  const EN=sp=='forca'?et.map(a=>{const k=Object.keys(EX).find(k=>lim(EX[k].n)==lim(a[0]));if(!k)throw Error(`não conheço o exercício «${a[0]}»`);return [k,...a.slice(1)]}):et,n=ct[g+sp]=(ct[g+sp]||0)+1;
  w(g).t.push([`${sp}-${n}`,dia,sp,c[3].slice(0,80),q.km?(sp=='natacao'?Math.round(q.km*1000)+' m':q.km+' km'):q.min+' min',ef,EN.map(a=>a.join(' = ')).join(' | ').slice(0,1500),(c[7]||'').slice(0,400)])}catch(e){er.push(`Linha ${i+1}: ${e.message}.`)}});
 if(!er.length&&!W.size)er.push('Não tem nenhum treino.');return {W,er}}
const ehCal=t=>/^\ufeff?# Calend[aá]rio de treinos/i.test(t);
/* o que muda: as semanas do ficheiro substituem as mesmas semanas; os dias ja marcados ficam, a nao ser que o ficheiro traga o dia */
function difCal({W}){const p=[],q=[],v=new Map((B.calendario||[]).map(r=>[r[0]+r[1],r.slice(1).join(';')])),por={};let n=0,com=0,sub=0,antes=0,ig=0;for(const [g,w] of [...W].sort((a,b)=>a[0]<b[0]?-1:1)){const ja=(B.calendario||[]).filter(r=>r[0]==g&&r[3]);if(ja.length)sub++;if(S0&&g<S0)antes++;const novas=[...w.t,...(w.nota?[['nota','','nota',w.nota,'','','','']]:[])];
  for(const r of novas){if(v.get(g+r[0])===r.join(';'))ig++;else p.push([g,...r]);if(r[2]!='nota'){n++;por[r[2]]=(por[r[2]]||0)+1;if(r[1]){com++;if(DMK.get(g+'|'+r[0]))q.push([g,r[0],''])}}}
  for(const r of ja)if(!novas.some(x=>x[0]==r[1]))p.push([g,r[1],'','','','','','',''])}const gs=[...W.keys()].sort();return {planeado:p,dias:q,n,com,sub,antes,ig,por,sem:gs.length,de:gs[0],ate:maisD(gs.at(-1),6)}}
const nT=n=>`${N(n)} ${n==1?'treino':'treinos'}`,nS=n=>`${N(n)} ${n==1?'semana':'semanas'}`;
/* o resumo que as duas apps mostram antes de juntar: [sinal, titulo, explicacao] */
const resCal=d=>[['ok',`${nT(d.n)} em ${nS(d.sem)}`,`De ${curta(d.de)} a ${curta(d.ate)}: ${Object.entries(d.por).map(([k,n])=>`${n} de ${NS[k].toLowerCase()}`).join(', ')}`],...(d.n-d.com?[['',`${nT(d.n-d.com)} sem dia`,'Ficam em «Treinos por marcar», para escolheres o dia']]:[]),...(d.com?[['',`${nT(d.com)} com dia`,'Entram já nesse dia']]:[]),
 ...(d.sub?[['falta',`Substitui ${nS(d.sub)} que já ${d.sub==1?'tinha':'tinham'} calendário`,'Os dias que marcaste ficam']]:[]),...(d.antes?[['falta',`${nS(d.antes)} antes do início do teu plano`,'Não aparecem no calendário']]:[]),...(d.planeado.length||d.dias.length?[]:[['','Já o tens, igual','']])];
const gravaCal=d=>post('/api/calendario',JSON.stringify({planeado:d.planeado,dias:d.dias}));
function semanaCal(g){const l=CAL.get(g);if(!l)return null;const o=[],OD=['natacao','corrida','forca','bicicleta'],nr=r=>OD.indexOf(r[3])*1e3+ +(r[1].split('-')[1]||0);for(const r of [...l].sort((a,b)=>nr(a)-nr(b))){if(r[3]=='nota')continue;const sp=r[3],q=quantC(r[5])||{},ef=r[6],et=etapasC(r[7]).map(a=>a.map(E)),alvo=q.km?(sp=='natacao'?`${Math.round(q.km*1000)} m`:`${N(q.km,q.km%1?1:0)} km`):`${N(q.min||0)} min`,s={id:r[1],dia:r[2]||undefined,sp,n:E(r[4]),alvo,rel:REL[sp],pq:E(r[8])};
  if(q.km)s.km=q.km;else s.min=sp=='forca'?Math.round(q.min*2/3):q.min;if(/^intenso/.test(ef)){s.cr='int';s.int=1;s.w=+ef.slice(8)}else s.cr=sp=='forca'?'min':ef=='livre'||sp=='natacao'&&ef!='leve'?'dist':sp=='bicicleta'?'z2b':'z2';if(sp=='forca'&&et.length)s.ex=et.map(a=>[a[0],a.slice(1).join(', ')]);else s.p=et.length?et.map(a=>a[1]?a:[a[0],'']):[['Esforço',alvo]];o.push(s)}
 return {ss:o,nota:l.find(r=>r[3]=='nota')?.[4]||''}}
/* avisos a amarelo. O estudo de cada um esta em «Como o plano decide» */
const ehSp=(M,k,s,f)=>(M.get(k)||[]).some(x=>x!=s&&f(x)),corr=x=>x.sp=='corrida',forc=x=>x.sp=='forca',inten=x=>x.int;
function avisoDe(s,k,M,R){const a=[],o=maisD(k,-1),la=(M.get(k)||[]),pri=f=>la.slice(0,la.includes(s)?la.indexOf(s):la.length).some(x=>x!=s&&f(x));
 if(corr(s)){if(pri(corr)||R.has(k))a.push('Já há outra corrida neste dia. Junta-as ou passa esta para outro dia.');else if(R.has(o)||ehSp(M,o,s,corr))a.push('Corrida no dia a seguir a outra corrida. Deixa um dia pelo meio, para os tendões recuperarem.')}
 if(forc(s)){if(pri(forc))a.push('Já há outro treino de força neste dia.');else if(ehSp(M,o,s,forc))a.push('Força em dois dias seguidos. O músculo ainda está a recuperar do treino anterior.')}
 if(inten(s)&&(pri(inten)||ehSp(M,o,s,inten)))a.push('Dois treinos intensos sem um dia fácil pelo meio. O coração precisa de cerca de 48 horas.');return a}
function porDia(o){const M=new Map;for(const w of o)for(const s of w.ss){const k=s.r?.dia||s.dia;if(k)M.get(k)?.push(s)||M.set(k,[s])}return M}
const corridas=()=>new Set(tr.filter(corridaT).map(x=>x.t.slice(0,10))),corridaT=x=>x.tipo=='corrida';
function avisar(o){const M=porDia(o),R=corridas(),h=iso(new Date());for(const w of o)for(const s of w.ss){s.av=s.r||w.fim<h?[]:[...(s.dia?avisoDe(s,s.dia,M,R):[]),...(w.cal&&w.avJ&&(s.sp=='corrida'||s.sp=='bicicleta')?['O joelho doeu 3 ou mais na semana passada. Faz menos distância.']:[]),...(w.cal&&w.avR?['A pulsação em repouso subiu na semana passada. Faz esta semana mais leve.']:[])]}return o}
/* este dia daria um aviso, neste treino ou no do dia a seguir? */
const choca=(s,k,M,R)=>{const v=s.dia,f=x=>x!=s;const a=avisoDe(s,k,M,R).length,d=maisD(k,1);return a||corr(s)&&(ehSp(M,d,s,corr)||ehSp(M,k,s,corr))||forc(s)&&(ehSp(M,d,s,forc)||ehSp(M,k,s,forc))||inten(s)&&(ehSp(M,d,s,inten)||ehSp(M,k,s,inten))};
/* ===== Algoritmo do plano ===== */
/* As metas, as datas e os textos de cada pessoa vem da base de dados (META, FASE, TEXTO). Aqui so ficam as regras.
   Este ficheiro tambem vai para a app do telemovel, que e publica: NUNCA escrever aqui valores de uma pessoa. */
let S0='',INI='9999',FASES=[],ZN=[135,148,165],RIT=null,ZT={};
const meta=k=>{const v=parseFloat(B?.metas?.[k]);return isFinite(v)&&v>0?v:undefined},txt=(k,d)=>E(B.textos?.[k]||d),kmM=(k,d)=>meta(k)||d;
function configura(){const m=B.metas||{},dt=s=>/^\d{4}-\d\d-\d\d$/.test(s||'')?s:'',z=(m.zonas||'').split('/').map(Number),r=(m.ritmo||'').split('/');ZN=z.length==3&&z[0]>60&&z[0]<z[1]&&z[1]<z[2]?z:[135,148,165];window.ZONAS=ZN;
 const i=dt(m.inicio),K=(B.calendario||[]).filter(r=>r[3]&&r.length>8);CAL=new Map;for(const r of K)CAL.get(r[0])?.push(r)||CAL.set(r[0],[r]);DMK=new Map((B.dias||[]).filter(r=>r[2]).map(r=>[r[0]+'|'+r[1],r[2]]));AUTO=!!i;S0=i?iso(add(D(i),-((D(i).getDay()+6)%7))):K.length?[...CAL.keys()].sort()[0]:'';INI=i?dt(m.noites)||S0:'9999';RIT=dt(r[0])&&dt(r[2])&&r[0]<r[2]&&+r[1]>120&&+r[3]>120?[r[0],+r[1],r[2],+r[3]]:null;
 FASES=(B.fases||[]).filter(f=>dt(f[0])).map(f=>[f[0],E(f[1]),E(f[2])]);if(!FASES.length)FASES=[[S0,'Plano','']];const q=(a,b)=>`${a} a ${b} bpm`,[a,b,c]=ZN,h=Math.floor((a+b)/2);
 ZT={c:q(a,b),b:q(a-5,b-5),p1:q(a,h),p2:q(h,b),forte:q(c-5,c+7),limiar:q(c-10,c),km:q(c-7,c+3)}}
const DN=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
const dias=(a,b)=>Math.round((D(b)-D(a))/864e5),maisD=(s,n)=>iso(add(D(s),n));
const faseDe=s=>{let i=0;FASES.forEach((f,k)=>{if(s>=f[0])i=k});return i};
const r50=v=>Math.round(v/50)*50,meia=v=>Math.round(v*2)/2;
function ritmoAlvo(seg){ // segundos por km: META ritmo, da primeira data a segunda, sem saltos maiores do que 15 s face ao melhor recente
 const p=RIT?Math.min(1,Math.max(0,dias(RIT[0],seg)/dias(RIT[0],RIT[2]))):0,al=RIT?RIT[1]-(RIT[1]-RIT[3])*p:0;
 const m=tr.filter(x=>x.tipo=='corrida'&&x.km>=3&&dias(x.t.slice(0,10),seg)>=0&&dias(x.t.slice(0,10),seg)<=60).map(x=>x.min*60/x.km).sort((a,b)=>a-b)[0];
 return Math.round((m?Math.max(al,m-15):al||360)/5)*5}
function sessoes(i,seg,N1,leve){const f=faseDe(seg),k=leve?.7:1,int=B.opcoes.intenso=='1'&&f>=1&&N1.corrida>=3&&!leve,o=[];
 const s=(d,x)=>o.push({dia:maisD(seg,d),...x});
 const lk=meia(Math.min(kmM('corrida',10)+(f==3?2:0),4.5+.5*N1.corrida)*k),tk=meia(Math.max(3,lk*(N1.corrida?.85:1)));
 const rel='Corrida ao ar livre',cal=['Relaxamento','5 min a andar'],aq=['Aquecimento','8 min, a começar a andar e a acabar a trote'];
 const cont=(km,n)=>({sp:'corrida',n:n||'Corrida em zona 2 contínua',alvo:`${N(km,1)} km`,km,rel,p:[aq,['Esforço',`${N(km-1,1)} km`,ZT.c],cal],pq:'Ensina o coração a trabalhar baixo e gasta gordura. Se passares '+ZN[1]+', anda até '+(ZN[1]-10)+' e volta a correr.',cr:'z2'});
 if(i==0){s(4,cont(4));s(5,bici(N1,f,1));return o}
 // natacao
 const MX=kmM('natacao',2)*1000,M=r50(Math.min(MX,1000+100*N1.natacao)*k),pn=Math.max(120,160-2*N1.natacao),tec=i<4?['25 m de ondulação, sem braços','30 s']:i<8?['25 m de mariposa com um braço só','30 s']:i<14?['25 m: 3 braçadas de crol e 1 de mariposa','30 s']:['25 m de mariposa completa','40 s'];
 const cam=i<4?'No fim, 8 cambalhotas no meio da piscina, sem parede.':i<8?'No fim, 8 cambalhotas na parede, a chegar devagar.':i<14?'Faz a cambalhota numa de cada duas viragens.':'Faz a cambalhota em todas as viragens.';
 const mA=M-400,v=i%3,cem=(n,t)=>[`Repetir ${n} vezes`,`100 m em ${R(t)}`,'20 s'];let sA,feito;
 if(v==2&&mA>=700){const g=mA>=900,b=g?900:600,x=Math.floor((mA-b)/100);sA=[['Pirâmide',g?'100, 200, 300, 200 e 100 m':'100, 200, 200 e 100 m',`a ${R(pn)} por 100 m, 20 s de pausa`]];if(x)sA.push(x>1?cem(x,pn):['Esforço',`100 m em ${R(pn)}`,'20 s']);feito=b+100*x}
 else if(v==1&&mA>=600){const x=Math.floor(mA/100);sA=[cem(x,pn)];feito=100*x}
 else{const x=Math.floor(mA/50);sA=[[`Repetir ${x} vezes`,'50 m, um rápido e um solto','15 s']];feito=50*x}
 s(0,{sp:'natacao',n:'Natação: séries',alvo:`${feito+400} m`,km:(feito+400)/1000,rel:'Natação em piscina (25 m)',p:[['Aquecimento','200 m soltos'],...sA,['Repetir 4 vezes',...tec],['Relaxamento','100 m soltos']],pq:`Ritmo e técnica. ${tec[0].includes('mariposa')||i<4?'Os 25 m finais preparam a mariposa: o movimento sai do peito e da anca, não do joelho.':''}`,cr:'dist'});
 const Mb=Math.min(MX,M+100),mB=Mb-500;s(3,f>=2&&int?{sp:'natacao',n:'Natação intensa',alvo:`${r50(Mb*.8)} m`,km:r50(Mb*.8)/1000,int:1,rel:'Natação em piscina (25 m)',p:[['Aquecimento','300 m soltos'],['Repetir '+Math.round((r50(Mb*.8)-500)/50)+' vezes','50 m rápidos','30 s'],['Relaxamento','200 m soltos']],pq:'Velocidade na água, para baixar dos 2 minutos por 100 m.',cr:'dist'}:
  {sp:'natacao',n:'Natação: resistência e técnica',alvo:`${Mb} m`,km:Mb/1000,rel:'Natação em piscina (25 m)',p:[['Aquecimento','200 m soltos'],N1.natacao>=5?['Esforço',`${mB} m seguidos, fáceis`]:['Repetir 2 vezes',`${mB/2} m seguidos, fáceis`,'30 s'],['Repetir 4 vezes','50 m de técnica','20 s'],['Relaxamento','100 m soltos']],pq:`Aguentar mais tempo seguido, a caminho dos ${N(MX/1000,MX%1000?1:0)} km. ${cam}`,cr:'dist'});
 // corrida de terca
 const T4=[
  {n:'4 × 4 minutos fortes',p:[['Aquecimento','10 min fáceis'],['Repetir 4 vezes','4 min, '+ZT.forte,'3 min a trote'],['Relaxamento','8 min']],t:46,w:16,pq:'O treino que mais sobe o VO2 máx.'},
  {n:'Fartlek 8 × 1 minuto',p:[['Aquecimento','10 min fáceis'],['Repetir 8 vezes','1 min rápido','2 min fáceis'],['Relaxamento','6 min']],t:40,w:8,pq:'Velocidade a brincar, sem olhar para o ritmo.'},
  {n:'Limiar 3 × 8 minutos',p:[['Aquecimento','10 min fáceis'],['Repetir 3 vezes','8 min, '+ZT.limiar,'2 min a trote'],['Relaxamento','6 min']],t:46,w:24,pq:'Aguentar um ritmo firme durante mais tempo.'},
  {n:'4 × 1 quilómetro',p:[['Aquecimento','10 min fáceis'],['Repetir 4 vezes',f>=2?`1 km a ${R(ritmoAlvo(seg))} por km`:'1 km, '+ZT.km,'2 min 30 s a andar'],['Relaxamento','6 min']],t:46,w:20,pq:'O ritmo dos teus 10 km, em doses pequenas.'}];
 const Tz=[cont(tk),
  {...cont(tk,'Corrida progressiva'),p:[aq,['Esforço',`${N((tk-1)/2,1)} km`,ZT.p1],['Esforço',`${N((tk-1)/2,1)} km`,ZT.p2],cal],pq:'Acabar um pouco mais forte do que começaste, sempre em zona 2.'},
  {...cont(tk,'Corrida com cadência'),p:[aq,[`Repetir ${Math.max(4,Math.round((tk-1)*7/3))} vezes`,'1 min de passos curtos e rápidos, '+ZT.c,'2 min normais'],cal],pq:'Passos curtos poupam o joelho e tornam-te mais económico.'}];
 if(int){const q=T4[i%4];s(1,{sp:'corrida',n:q.n,alvo:`${q.t} min`,min:q.t,w:q.w,int:1,rel,p:q.p,pq:q.pq,cr:'int'})}else s(1,Tz[(i-1)%3]);
 s(2,{sp:'forca',n:'Força em casa',alvo:'30 min',min:20,rel:'Treino de força funcional',ex:forca(N1.forca),pq:'O músculo que falta'+(meta('peso')?` para os ${N(meta('peso'),meta('peso')%1?1:0)} kg`:'')+'. As pernas ficam para os tendões, à noite.',cr:'min'});
 // corrida longa
 if(N1.corrida<2){const n=Math.max(3,Math.ceil(lk*7/6.5));s(4,{...cont(lk,'Corrida longa com pausas'),p:[['Aquecimento','5 min'],[`Repetir ${n} vezes`,`6 min, ${ZT.c}`,'1 min a andar'],cal],pq:'As pausas mantêm-te em zona 2 do princípio ao fim.'})}
 else s(4,{...cont(lk,'Corrida longa'),pq:`A sessão que te leva aos ${N(kmM('corrida',10),kmM('corrida',10)%1?1:0)} km.`});
 s(5,bici(N1,f,k));return o}
function bici(N1,f,k){const cheia=f>=1&&N1.bicicleta>=8&&k==1,vt=kmM('bicicleta',32),km=cheia?vt:Math.round(Math.min(vt-1,20+1.5*N1.bicicleta)*k),mn=Math.min(75,Math.round((40+5*N1.bicicleta)*k/5)*5);
 return {sp:'bicicleta',n:cheia?'Volta completa':txt('bici','Bicicleta em zona 2'),alvo:`${km} km`,km,rel:'Ciclismo ao ar livre',p:[['Aquecimento',txt('bici_inicio','10 min fáceis')],['Esforço',cheia?txt('bici_volta','A volta inteira'):`${mn} min ${txt('bici_onde','')}`.trim(),ZT.b],['Relaxamento',txt('bici_fim','Livre, para o regresso')]],pq:N1.bicicleta<3?'No regresso, mudança leve. Nas rampas ou acima de '+(ZN[1]+7)+' bpm, vai a pé.':N1.bicicleta<6?'No regresso já podes pedalar as subidas suaves, sentado e com mudança leve. As rampas ainda a pé.':'Sobe sentado, com cadência acima de 80. Se o joelho passar de 2 em 10, desce e vai a pé.',cr:'z2b'}}
const kg=n=>[0,5,8,10,12,15][Math.min(5,n)];
function forca(n){const e=Math.floor(n/2);return [['flex',e==0?'3 séries, até 2 antes do limite':e==1?'3 séries, com os pés numa cadeira':`3 séries, com mochila de ${kg(e-1)} kg`],['remada',`3 × 10 a 12 por lado, mochila de ${kg(e+1)} kg`],['pike',e<2?'3 × 6 a 10':'3 × 8 a 12, com os pés num degrau'],['rext','3 × 15'],['lateral',`3 × ${30+5*Math.min(6,e)} s por lado`]]}
function tendoes(n){const e=Math.floor(n/2),m=kg(e)?`, com mochila de ${kg(e)} kg`:'';return [['parede',`4 × ${e<4?45:60} s${e>=2?m:''}`],['agacha','2 × 10'+m],['ponte',`2 × ${12+Math.min(3,e)} por perna`],['calc','2 × 12 por perna'+m]]}
const MOB=[['gato','10 vezes'],['flexor','45 s por lado'],['quad','45 s por lado'],['frente','2 × 45 s'],['gemeos','45 s por lado'],['figura4','45 s por lado'],['livro','8 vezes por lado'],['crianca','60 s']];
const noite=d=>[0,2,4].includes(d)?'tendoes':d<6?'mobilidade':'';
/* Avaliacao: junta os treinos do mesmo desporto no mesmo dia */
function avaliar(ss,seg,hor){const g={};tr.filter(x=>{const q=dias(seg,x.t.slice(0,10));return q>=(seg==S0?Math.max(0,dias(S0,INI)):0)&&q<7}).forEach(x=>{const k=x.tipo+x.t.slice(0,10),a=g[k]||(g[k]={sp:x.tipo,dia:x.t.slice(0,10),km:0,min:0,zn:[0,0,0,0],n:0});a.km+=x.km;a.min+=x.min;a.n++;x.zn.forEach((z,i)=>a.zn[i]+=z)});
 const liv=Object.values(g),fim=maisD(seg,6),hoje=iso(new Date());
 const tira=(s,md)=>{const i=liv.findIndex(a=>a.sp==s.sp&&(!md||a.dia==s.dia));return i<0?null:liv.splice(i,1)[0]};
 ss.forEach(s=>s.r=s.dia?tira(s,1):null);ss.forEach(s=>{if(!s.r&&s.dia)s.r=tira(s,0)});
 /* sem dia marcado: o treino feito vai para o que tiver a distancia mais parecida */
 for(;;){let m=null;for(const s of ss)if(!s.r)for(const a of liv)if(a.sp==s.sp){const d=Math.abs(Math.log(((s.km?a.km:a.min)||.01)/(s.km||s.min)));if(!m||d<m[0])m=[d,s,a]}if(!m)break;m[1].r=liv.splice(liv.indexOf(m[2]),1)[0];m[1].dia??=m[1].r.dia}
 for(const s of ss){const r=s.r;if(!r){s.e=hor>=fim?'nao':!s.dia?fim<hoje?'espera':'marcar':hor>=s.dia&&s.dia<hoje?'falta':s.dia<hoje?'espera':'fazer';continue}
  const t=r.zn.reduce((a,b)=>a+b,0),bx=t>1?(r.zn[0]+r.zn[1])/t:null,pc=s.km?r.km/s.km:r.min/s.min,fo=r.zn[2]+r.zn[3];
  s.tx=quanto(s,s.km?r.km:r.min)+((s.cr=='z2'||s.cr=='z2b')&&bx!=null?`, ${Math.round(bx*100)}% do tempo até ${ZN[1]} bpm`:'');
  s.m={pc,bx,fo:t>1?fo:null,q:s.km?r.km:r.min};const z=s.cr=='z2'?bx==null||bx>=.8:s.cr=='z2b'?bx==null||bx>=.7:s.cr=='int'?t<=1||fo>=s.w*.6:true,v=MIN[s.cr];
  s.e=pc>=v[0]&&z?'ok':pc>=v[1]?'parcial':'curto'}
 return ss}
/* minimo para contar como cumprido e como parcial, em parte do que estava planeado */
const MIN={z2:[.95,.8],z2b:[.9,.7],int:[.8,.6],dist:[.95,.8],min:[1,.8]};
const quanto=(s,v)=>s.km?(s.sp=='natacao'?N(r50(v*1000))+' m':N(v,1)+' km'):Math.round(v)+' min';
/* o que se testa em cada treino: [texto, passou ou nulo se ainda nao ha dados, o que foi medido] */
function testes(s){const m=s.m,o=[],v=MIN[s.cr][0]*(s.km||s.min);o.push([`${s.km?'Distância':'Tempo'}: pelo menos ${quanto(s,v)}`,m?m.pc>=MIN[s.cr][0]:null,m?quanto(s,m.q):'']);
 if(s.cr=='z2'||s.cr=='z2b'){const k=s.cr=='z2'?.8:.7;o.push([`Esforço: ${k*100}% do tempo até ${ZN[1]} bpm`,m&&m.bx!=null?m.bx>=k:null,m?m.bx==null?'sem pulsação':Math.round(m.bx*100)+'%':''])}
 if(s.cr=='int')o.push([`Esforço: ${Math.round(s.w*.6)} min acima de ${ZN[1]} bpm`,m&&m.fo!=null?m.fo>=s.w*.6:null,m?m.fo==null?'sem pulsação':Math.round(m.fo)+' min':'']);return o}
const NS={corrida:'Corrida',natacao:'Natação',bicicleta:'Bicicleta',forca:'Força'};
/* Repete todas as semanas desde o inicio: os mesmos dados dao sempre o mesmo plano */
function plano(ate,sup){if(!S0)return [];const L={corrida:0,natacao:0,bicicleta:0,forca:0,tendoes:0},hor=B.horizonte||'',o=[];let rec=false,jo=false;
 for(let i=0;i<=ate;i++){const seg=maisD(S0,7*i),fim=maisD(seg,6),cl=semanaCal(seg),bloco=i>0&&i%4==0,leve=cl?/\bleve\b/i.test(cl.nota):bloco||rec,N1={...L},base=cl?cl.ss:AUTO?sessoes(i,seg,N1,leve):[],nn={};
  for(const s of base){s.id??=s.sp+'-'+(nn[s.sp]=(nn[s.sp]||0)+1);const k=DMK.get(seg+'|'+s.id);if(k)s.dia=k=='-'?undefined:k}
  const w={i,seg,fim,leve,bloco,fase:faseDe(seg),N:N1,ss:avaliar(base,seg,hor),dec:[],cal:!!cl,nota:E(cl?.nota||''),avJ:jo,avR:rec};jo=false;o.push(w);
  const na=q=>q[0].slice(0,10)>=seg&&q[0].slice(0,10)<=fim;let nr=B.rotina.filter(x=>na(x)&&x[1]=='1').length,fechada=hor>=fim;rec=false;
  if(sup&&sup.i==i){fechada=true;if(sup.ok)nr=Math.max(3,nr);for(const s of w.ss)if(!s.r){s.e=sup.ok?'ok':'nao';if(sup.ok)s.r={km:s.km||0,dia:s.dia,zn:[0,0,0,0]}}}
  w.fechada=fechada;
  if(!fechada){w.prev=true;if(fim<iso(new Date()))w.dec.push('Sem exportação completa da semana anterior: os níveis ficam iguais até importares uma nova.');else if(!leve&&i>0)for(const k in L)L[k]++;continue}
  if(i==0&&!cl){w.dec.push('Semana de adaptação feita. A primeira semana completa começa no nível de base.');continue}
  for(const sp in NS){const q=w.ss.filter(s=>s.sp==sp);if(!q.length)continue;const v=q.reduce((a,s)=>a+(s.e=='ok'?1:s.e=='parcial'?.5:0),0)/q.length,fz=q.filter(s=>s.r).length,alto=q.some(s=>s.r&&(s.cr=='z2'||s.cr=='z2b')&&s.e!='ok'&&s.m&&s.m.pc>=.9);
   if(leve){w.dec.push(`${NS[sp]}: semana leve, mantém o nível.`);continue}
   if(v>=.75&&!alto){L[sp]++;w.dec.push(`${NS[sp]}: cumprida, sobe um nível.`)}else if(!fz){L[sp]=Math.max(0,L[sp]-1);w.dec.push(`${NS[sp]}: sem treinos, desce um nível.`)}else{w.dec.push(`${NS[sp]}: ${fz} de ${q.length} ${q.length==1?'feito':'feitos'}, ${alto?`mas com demasiado tempo acima de ${ZN[1]} bpm. Vai mais devagar`:q.length==1?'abaixo do alvo':'nem todos no alvo'}. Repete o nível.`)}}
  if(nr>=3){if(!leve)L.tendoes++;w.dec.push(`Rotina da noite: ${nr} ${nr==1?'noite':'noites'}. ${leve?'Mantém.':'Sobe um nível.'}`)}else w.dec.push(`Rotina da noite: ${nr} ${nr==1?'noite marcada':'noites marcadas'}. Precisas de 3 para subir.`);
  if(B.diario.some(x=>na(x)&&+x[4]>=3)){jo=true;for(const k of['corrida','bicicleta'])L[k]=Math.max(0,N1[k]-1);w.dec.push('Joelho a 3 ou mais: corrida e bicicleta baixam um nível na próxima semana.')}
  const rh=B.fcrep.filter(na).slice(-3).map(x=>x[1]),bs=B.fcrep.filter(x=>{const q=dias(x[0].slice(0,10),seg);return q>0&&q<=28}).map(x=>x[1]).sort((a,b)=>a-b);
  if(rh.length==3&&bs.length>=5&&media(rh)>=bs[bs.length>>1]+5){rec=true;w.dec.push(`Pulsação em repouso subiu ${Math.round(media(rh)-bs[bs.length>>1])} bpm: a próxima semana é leve.`)}
 }return avisar(o)}
const agoraS=()=>!S0?0:Math.max(0,Math.floor(dias(S0,iso(new Date()))/7));
let semP=null;const EST={ok:['✓','Cumprido','f'],parcial:['◐','Parcial','pa'],curto:['◔','Curto','pa'],nao:['✕','Não feito','er'],falta:['○','Por fazer, ainda dá esta semana',''],espera:['…','À espera da exportação',''],fazer:['○','Por fazer',''],marcar:['','Por marcar','']};
function hojeOuProx(w){const h=iso(new Date());return w.ss.filter(s=>s.dia>=h&&!s.r).sort((a,b)=>a.dia<b.dia?-1:1)[0]}
const SG=['S','T','Q','Q','S','S','D'],GRP={tendoes:'tendões',mobilidade:'mobilidade'};
const nR=()=>true||innerHeight>=820?4:innerHeight>=720?3:2;
let vis='treino',semV=null,diaP=null,abaP=null,bI=0;
const diaS=d=>(D(d).getDay()+6)%7,rotina=d=>B.rotina.find(x=>x[0]==d)?.[1]=='1',noiteDe=d=>d<INI?'':noite(diaS(d)),curta=d=>dc(d).replace(/ \d{4}$/,'');
/* balanco de uma semana: so conta o que ja passou do dia */
function balanco(w){const h=iso(new Date()),b={tot:w.ss.length,ok:0,par:0,mal:0,falta:0,espera:0,marcar:0,feitos:0,nt:0,ntd:0};for(const s of w.ss){if(s.r)b.feitos++;if(s.e=='ok')b.ok++;else if(s.e=='parcial')b.par++;else if(s.e=='nao'||s.e=='curto')b.mal++;else if(s.e=='falta')b.falta++;else if(s.e=='espera')b.espera++;else if(s.e=='marcar')b.marcar++}
 for(let d=0;d<7;d++){const k=maisD(w.seg,d);if(noiteDe(k)){b.nt++;if(rotina(k))b.ntd++}}b.pct=b.tot?Math.round((b.ok+b.par*.5)/b.tot*100):null;return b}
function veredicto(w){const b=balanco(w),p=(n,a,c)=>`${n} ${n==1?a:c}`;return b.espera?['av','Atualiza os dados',`${p(b.espera,'treino já passou do dia','treinos já passaram do dia')} e a última exportação é anterior. Importa uma nova em «Guardar e carregar».`]:b.falta?['av',p(b.falta,'treino por recuperar','treinos por recuperar'),'Ainda dá para o fazer esta semana.']:b.marcar?['av',`${b.marcar} por marcar`,'Escolhe o dia de cada treino, no calendário.']:b.mal?['av',p(b.mal,'treino abaixo do alvo','treinos abaixo do alvo'),'Abre o plano para ver o que faltou.']:b.par?['av',p(b.par,'treino parcial','treinos parciais'),'Conta metade.']:b.feitos?['bom','Em dia','Tudo o que já devia estar feito está cumprido.']:['','Nada em atraso','Ainda não houve treinos por fazer nesta semana.']}
const ICE={ok:'<path d="M3 8.5l3.200 3L13 4.500"/>',parcial:'<path d="M3 8h10"/>',curto:'<path d="M3 8h10"/>',nao:'<path d="M4 4l8 8M12 4l-8 8"/>',falta:'<path d="M8 3.500v5M8 12v.01"/>',espera:'<path d="M8 3.500v5M8 12v.01"/>'};
const ice=(e,c='')=>ICE[e]?`<svg class="ie ${{ok:'bom',nao:'mau',fazer:''}[e]??'av'} ${c}" viewBox="0 0 16 16" aria-hidden="true">${ICE[e]}</svg>`:'';
function vista(v,dia){if($('#gav').open)$('#gav').close();fechaC();vis=v;/* sem treinos feitos, o aviso nao pode tapar o plano */if($('#vazio'))$('#vazio').style.display=v=='plano'||vistos().length?'none':'grid';if(v=='plano'){palco?.parar();if(dia){diaP=dia;abaP=null;modoM=mudaD=false;const i=Math.floor(dias(S0,dia)/7);if(semV==null||i<semV||i>=semV+nR())semV=Math.max(0,i)}else if(!diaP)semV=null}
 document.body.classList.toggle('vp',v=='plano');document.querySelectorAll('.vis button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==v));if(v=='plano'){ligaB();vplano()}else if(escol)requestAnimationFrame(()=>{pulso();margens();palco?.ir(pos)});tempo()}
/* perfil do treino: cada etapa e uma barra, a altura e a cor sao o esforco */
function perfilT(s){const e=s.p.map(p=>{const n=+(/Repetir (\d+)/.exec(p[0])?.[1]||0),lv=/Aquec|Relax/.test(p[0])?1:/tecnica|técnica|ondula|mariposa/i.test(p[1])?2:n&&s.int?4:n&&s.sp=='natacao'?3:/rápido/.test(p.join())?4:2;return {p,n,lv,f:lv==1?1.5:n?Math.min(4,2+n*.2):3.6}});
 return `<div class="pt">${e.map(a=>`<div style="flex:${a.f}"><div class="pb">${Array.from({length:Math.min(14,a.n||1)},()=>`<i style="height:${[0,34,62,80,100][a.lv]}%;background:var(--z${a.lv})"></i>`).join('')}</div><b>${a.p[0]}</b><span>${a.p[1]}</span>${a.p[2]?`<span class="al">${/bpm/.test(a.p[2])?a.p[2]:'Pausa: '+a.p[2]}</span>`:''}</div>`).join('')}</div>`}
const pl2cal=w=>CAL.has(maisD(w.seg,7))||!AUTO;
/* o que acontece ao plano se cumprir ou falhar: corre o mesmo algoritmo com as duas hipoteses */
function consequencia(w,sp){if(w.fechada)return w.dec.filter(x=>x.startsWith(NS[sp])).join(' ')||w.dec[0]||'';const mx=o=>plano(w.i+1,{i:w.i,ok:o})[w.i+1],a=mx(1),f=mx(0),g=q=>q.ss.filter(s=>s.sp==sp).sort((x,y)=>(y.km||y.min)-(x.km||x.min))[0],A=g(a),F=g(f);
 if(pl2cal(w))return 'O treino da semana seguinte já está no calendário.';if(w.i==0)return 'Semana de arranque: serve para começar, ainda não muda o nível.';if(!A||!F)return '';if(sp=='forca')return JSON.stringify(A.ex)!=JSON.stringify(F.ex)?'Se cumprires, a carga ou as séries sobem na próxima semana. Se falhares, ficam iguais ou descem.':a.leve?'A próxima semana é leve.':'Se cumprires, sobes um nível. A carga sobe a cada dois níveis.';
 const u={corrida:'a corrida longa',natacao:'a natação mais longa',bicicleta:'a volta de bicicleta'}[sp];return A.alvo!=F.alvo?`Se cumprires a semana, ${u} seguinte é de ${A.alvo}. Se falhares, é de ${F.alvo}.${a.leve?' A próxima semana é leve.':''}`:`${u[0].toUpperCase()+u.slice(1)} seguinte é de ${A.alvo}.${a.leve?' A próxima semana é leve.':''}`}
function bonecos(l){bI=Math.min(bI,l.length-1);return `<div class="bo"><div class="bh"><canvas class="bn viva" data-l="${l.map(x=>x[0]).join()}" aria-hidden="true"></canvas><p class="b3">${bEst==3?'Este telemóvel não mostra os bonecos em 3D. Segue as explicações.':''}</p></div><div class="bd"><div class="bl">${l.map((x,i)=>`<button class="be${i==bI?' on':''}" data-ex="${i}" aria-pressed="${i==bI}"><canvas class="bn" data-x="${x[0]}" aria-hidden="true"></canvas><span><b>${EX[x[0]].n}</b><span>${x[1]}</span></span></button>`).join('')}</div><div class="bt" id="bt"></div></div></div>`}
function legB(){const e=$('.bn.viva'),t=$('#bt');if(!e||!t)return;const k=e.dataset.l.split(',')[bI],x=EX[k];t.innerHTML=`<p>${x.c}</p>`;document.querySelectorAll('.be').forEach((b,i)=>{b.classList.toggle('on',i==bI);b.setAttribute('aria-pressed',i==bI)})}
/* o que dizer a quem ainda nao tem plano; a app do telemovel tem o seu */
let semPlano=()=>'<h2>Ainda não há plano</h2><p>As metas e o plano vêm da base de dados. Esta ainda não os tem.</p><button data-pessoal="1">Juntar as minhas metas e o meu plano</button><p class="er" role="status"></p>';
function vplano(){if(!S0){$('#pl').innerHTML=`<div class="spl">${semPlano()}</div>`;return}const a=agoraS(),h=iso(new Date()),pl=plano(a+60),pm=w=>w.ss.some(s=>s.e=='marcar');if(modoM==null)modoM=pm(pl[a])||diaS(h)>3&&pm(pl[a+1]);
 if(semV==null){semV=Math.max(0,a-(a>0?1:0));/* com pouca altura cabem poucas semanas: a que se vai marcar tem de estar a vista */if(modoM){const g=selT.split('|')[0],i=pl.findIndex((w,i)=>i>=a&&pm(w)&&(!g||w.seg==g));if(i>=semV+nR())semV=i-nR()+1}}
 if(!diaP){const w=pl[a];diaP=noiteDe(h)||w.ss.some(s=>s.dia==h)?h:(hojeOuProx(w)||hojeOuProx(pl[a+1])||{dia:h}).dia}
 const f=pl[Math.max(0,Math.min(semV+1,a+59))],nw=pl[a],fs=nw.fase;
 let H=`<div class="ph"><div class="pn"><button class="q" data-sv="-1" ${semV?'':'disabled'} aria-label="Semanas anteriores"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><h2>${curta(pl[semV].seg)} a ${curta(pl[semV+nR()-1].fim)}</h2><button class="q" data-sv="1" ${semV<a+52?'':'disabled'} aria-label="Semanas seguintes"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>${semV>a||semV<a-1?'<button class="li" data-sv="0">Hoje</button>':''}</div><p>${B.fases?.length?`<b>Fase ${fs+1}, ${FASES[fs][1].toLowerCase()}.</b> ${FASES[fs][2]}`:''}</p><button class="li" data-g="regras">Como o plano decide</button></div>`;
 H+=`<div class="cal"><div class="cr cd"><span></span>${DN.map(d=>`<span>${d.slice(0,3)}</span>`).join('')}</div>`;
 for(let r=semV;r<semV+nR();r++){const w=pl[r],b=balanco(w),pas=w.fechada||w.fim<h,nf=pas?w.ss.filter(s=>s.e=='nao').length:0;H+=`<div class="cr${r==a?' esm':''}"><span class="cw"><b>Semana ${semN(w.seg)[0]}</b><span class="cf">(${faixa(w.seg)})</span>${!b.tot?'<span>Sem treinos</span>':nf?`<span class="mau">${nf} ${nf==1?'não feito':'não feitos'}</span>`:b.marcar?`<button class="li" data-tray="${w.seg}">${b.marcar} por marcar</button>`:pas?`<span class="${b.pct>=75?'bom':'av'}">${b.pct}% cumprido</span>`:b.feitos||r==a?`<span>${b.feitos} de ${b.tot} ${b.tot==1?'treino':'treinos'}</span>`:`<span>${b.tot} ${b.tot==1?'treino':'treinos'}${w.leve?', leve':''}</span>`}</span>`;
  for(let d=0;d<7;d++){const k=maisD(w.seg,d),ss=w.ss.filter(s=>s.dia==k),n=noiteDe(k);H+=`<button class="cc${ss.some(s=>s.e=='nao')?' cmau':ss.some(s=>s.av.length)?' cavi':''}${k==h?' hj':''}${k==diaP?' se1':''}" data-dia="${k}" aria-pressed="${k==diaP}" aria-label="${DN[d]}, ${dc(k)}: ${ss.map(s=>`${s.n}, ${s.alvo}, ${EST[s.e][1].toLowerCase()}${s.av.length?'. Atenção: '+s.av.join(' '):''}`).concat(n?GRP[n]+' à noite':[]).join('; ')||'descanso'}"><span class="cn">${D(k).getDate()}</span>${ss.map(s=>`<span class="ct${s.r?' ft':''}"${!s.r&&w.fim>=h?` data-arr="${w.seg}|${s.id}"`:''}><i style="--c:${cor(s.sp)}"></i><span>${NS[s.sp]}</span><b>${s.alvo}</b>${ice(s.av.length?'falta':s.e)}</span>`).join('')}${n?`<span class="cg">${n=='tendoes'?'Tendões':'Mobilidade'}${rotina(k)?ice('ok'):''}</span>`:''}</button>`}
  const sd=w.ss.filter(s=>!s.dia&&s.e=='nao');if(sd.length)H+=`<div class="cnf">${sd.map(s=>`<span>${ice('nao')}${NS[s.sp]} ${s.alvo}</span>`).join('')}</div>`;
  H+='</div>'}
  H+=`</div><div class="lc2"><span>${Object.keys(NS).map(k=>`<span><i style="background:${cor(k)}"></i>${NS[k]}</span>`).join('')}</span><span><span>${ice('ok')}Cumprido</span><span>${ice('parcial')}Parcial</span><span>${ice('falta')}Atenção</span><span>${ice('nao')}Não feito</span></span></div>`;
 const tb=tabuleiro(pl,a);if(modoM&&tb){$('#pl').innerHTML=H+tb;return}
 /* o dia escolhido */
 const i=Math.floor(dias(S0,diaP)/7),w=pl[i],ss=w?w.ss.filter(s=>s.dia==diaP):[],n=w?noiteDe(diaP):'',ab=[...ss.map(s=>[NS[s.sp],s]),...(n?[[ss.length?'À noite':'Noite',n]]:[])],q=diaP==h?'Hoje':diaP==maisD(h,1)?'Amanhã':DN[diaS(diaP)];if(abaP==null||abaP>=ab.length)abaP=0;const at=ab[abaP]?.[1];
 H+=`<div class="pd"><div class="pt1"><h2>${q}, ${curta(diaP)}</h2>${ab.length>1?`<div class="seg" role="group" aria-label="O que ver neste dia">${ab.map((x,j)=>`<button data-ab="${j}" aria-pressed="${j==abaP}">${x[0]}</button>`).join('')}</div>`:''}${tb?'<button class="li fim" data-tray="">Treinos por marcar</button>':''}`;
 if(!at)H+=`</div><p class="rt">${diaS(diaP)==6?'Descanso. Uma caminhada leve chega.':diaP<INI?'Antes do início do plano.':'Sem treino neste dia.'}</p>`;
 else if(typeof at=='string')H+=`<div class="pl1"><h3>${at=='tendoes'?'Tendões':'Mobilidade e flexibilidade'}, 15 min</h3>${diaP<=h?`<label class="ck"><input type="checkbox" data-rot="${diaP}" ${rotina(diaP)?'checked':''}>Feito</label>`:''}<span class="rt">No chão, com um tapete. ${at=='tendoes'?'Devagar. Se o joelho chegar a 3 em 10, pára e regista.':'Alongar é tensão, não dor.'}</span></div></div>${bonecos(at=='tendoes'?tendoes(w.N.tendoes):MOB)}`;
 else{const s=at,e=EST[s.e];H+=`<div class="pl1"><h3>${s.n}, ${s.alvo}</h3><span class="es ${e[2]}">${e[1]}${s.tx?`: ${s.tx}`:''}</span>${!s.r&&w.fim>=h?`<button class="li" data-mudar="1" aria-expanded="${mudaD}">Mudar de dia</button>`:''}</div></div>${avisosH(s)}${mudaD&&!s.r&&w.fim>=h?diasH(pl,w,s):''}`;
  if(s.ex)H+=`<p class="rt pq">${testes(s).map(x=>x[0]).join('. ')}. No relógio: ${s.rel}. ${consequencia(w,s.sp)}</p>${bonecos(s.ex)}`;
  else H+=`<div class="p2c"><div><p class="pq">${s.pq}</p>${perfilT(s)}<p class="rt">No relógio: ${s.rel}. No iPhone: Fitness, Treino, Metas, Personalizado.</p></div><div class="ps1"><h4>Para contar como cumprido</h4><ul>${testes(s).map(x=>`<li>${x[1]==null?'<svg class="ie" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="4.500"/></svg>':ice(x[1]?'ok':'nao')}<span>${x[0]}${x[2]?` <b>${x[2]}</b>`:''}</span></li>`).join('')}</ul><h4>O que muda a seguir</h4><p>${consequencia(w,s.sp)}</p></div></div>`}
 $('#pl').innerHTML=H+'</div>';legB();bT0=null}
/* ---- treinos por marcar: cartoes a cinzento; toca-se num e escolhe-se o dia, ou arrasta-se para o calendario */
let modoM=null,selT='',mudaD=false,msgT=null;
const avisosH=s=>s.av.map(t=>`<p class="avs2">${ice('falta')}<span>${t}</span></p>`).join('');
function diasH(pl,w,s){const M=porDia(pl),R=corridas(),h=iso(new Date());return `<div class="dsm" role="group" aria-label="Dia para ${s.n}">${DN.map((n,d)=>{const k=maisD(w.seg,d),on=k==s.dia,l=(M.get(k)||[]).filter(x=>x!=s),c=!on&&k>=h&&choca(s,k,M,R);return `<button data-md="${k}" data-ms="${w.seg}|${s.id}" aria-pressed="${on}" ${k<h&&!on?'disabled':''} aria-label="${n}, ${dc(k)}${l.length?', já tem '+l.map(x=>NS[x.sp].toLowerCase()).join(' e '):''}${c?', atenção: não é o melhor dia':''}"><span>${n.slice(0,3)}</span><b>${D(k).getDate()}</b><span class="pts">${c?ice('falta'):l.map(x=>`<i style="background:${cor(x.sp)}"></i>`).join('')}</span></button>`}).join('')}</div>${s.dia?`<button class="li" data-md="-" data-ms="${w.seg}|${s.id}">Tirar do dia</button>`:''}`}
function tabuleiro(pl,a){const h=iso(new Date()),ws=pl.slice(a,a+26).filter(w=>w.ss.some(s=>s.e=='marcar'));if(!ws.length&&!msgT)return '';let [g,id]=selT.split('|'),w=ws.find(x=>x.seg==g)||ws[0];const l=w?w.ss.filter(s=>s.e=='marcar'):[],s=l.find(x=>x.id==id);
 const tot=ws.reduce((n,x)=>n+x.ss.filter(s=>s.e=='marcar').length,0);return `<section class="tby" id="tby" aria-label="Treinos por marcar"><div class="tbt"><h2>${tot?'Treinos por marcar':'Está tudo marcado'}</h2>${ws.length>1?`<div class="seg" role="group" aria-label="Semana">${ws.slice(0,8).map(x=>`<button data-tray="${x.seg}" aria-pressed="${x==w}">Semana ${semN(x.seg)[0]}</button>`).join('')}</div>`:''}${msgT?`<p class="msg${msgT[1]?' av':''}" role="status">${ice(msgT[1]?'falta':'ok')}<span>${msgT[0]}</span></p>`:''}${w&&!msgT?`<p class="rt">Semana ${semN(w.seg)[0]} (${faixa(w.seg)})${w.nota?', '+w.nota.toLowerCase():''}. ${APP||true?'Toca num treino e escolhe o dia.':'Escolhe o dia ou arrasta o treino para o calendário.'}</p>`:''}</div>${w?`<div class="cms">${l.map(x=>`<button class="cm" data-tm="${w.seg}|${x.id}" data-arr="${w.seg}|${x.id}" aria-pressed="${x==s}"><i style="background:${cor(x.sp)}"></i><b>${NS[x.sp]}, ${x.alvo}</b><span>${x.n}</span><em>Definir o dia</em></button>`).join('')}</div>`:''}
 ${s?`<div class="cmd"><div><h3>${s.n}, ${s.alvo}</h3>${avisosH(s)}${diasH(pl,w,s)}</div><div>${s.pq?`<p class="pq">${s.pq}</p>`:''}${s.ex?`<p class="rt">${s.ex.map(x=>`${EX[x[0]].n}: ${x[1]}`).join('. ')}.</p>`:perfilT(s)}</div></div>`:''}</section>`}
async function marcaDia(ref,v){const [g,id]=ref.split('|'),y=scrollY,pv=plano(Math.floor(dias(S0,g)/7)).at(-1).ss.find(s=>s.id==id);if(!pv||(pv.dia||'-')==v)return;try{await post('/api/marca',JSON.stringify({k:'DIA',t:g,i:id,v}));mudaD=false;const tray=modoM||APP;selT='';await carregar();
  const pl=plano(agoraS()+60),w=pl.find(x=>x.seg==g),s=w.ss.find(x=>x.id==id),px=w.ss.find(x=>x.e=='marcar');msgT=v=='-'?[`${NS[s.sp]}, ${s.alvo}: sem dia.`,0]:[`${NS[s.sp]}, ${s.alvo}: ${DN[diaS(v)].toLowerCase()}, ${curta(v)}. ${s.av.join(' ')}`,s.av.length];if(px&&tray&&v!='-')selT=g+'|'+px.id;if(v!='-')diaP=v;modoM=tray;abaP=null;vplano();scrollTo(0,y);msgT=null;($(`#tby .cm[aria-pressed=true]`)||$(`.cc[data-dia="${v}"]`))?.focus({preventScroll:true})}catch(e){msgT=[E(e.message),1];vplano();msgT=null}}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if('tray' in d){modoM=true;mudaD=false;selT=(d.tray||'')+'|';if(vis!='plano')vista('plano');if(d.tray&&S0){const i=Math.floor(dias(S0,d.tray)/7);if(semV==null||i<semV||i>=semV+nR())semV=Math.max(0,i-(nR()>2?1:0))}vplano();$('#tby')?.scrollIntoView({block:'nearest'})}
 else if(d.tm){selT=selT==d.tm?d.tm.split('|')[0]+'|':d.tm;vplano();$(`.cm[data-tm="${d.tm}"]`)?.focus({preventScroll:true})}else if(d.md)marcaDia(d.ms,d.md);else if(d.mudar){mudaD=!mudaD;vplano();$('[data-mudar]')?.focus({preventScroll:true})}});
/* arrastar: com o rato logo que anda; com o dedo, carregando um instante, para nao estragar o deslizar do ecra */
{let a=null;const larga=()=>{clearTimeout(a?.t);a?.el?.remove();document.querySelectorAll('.pode,.alvoD').forEach(x=>x.classList.remove('pode','alvoD'));document.body.classList.remove('arr');a=null};
 const pega=()=>{const g=a.ref.split('|')[0],h=iso(new Date());a.on=true;a.el=a.de.cloneNode(true);a.el.className='cm fant';if(!a.de.matches('.cm'))a.el.innerHTML='<b>'+a.de.textContent+'</b>';document.body.append(a.el);document.body.classList.add('arr');document.querySelectorAll('.cc[data-dia]').forEach(c=>{const k=c.dataset.dia;if(k>=h&&k>=g&&k<=maisD(g,6))c.classList.add('pode')});anda(a.x,a.y)};
 const anda=(x,y)=>{a.el.style.transform=`translate(${x+10}px,${y-34}px)`;const c=document.elementFromPoint(x,y)?.closest('.cc.pode');document.querySelectorAll('.alvoD').forEach(e=>e!=c&&e.classList.remove('alvoD'));c?.classList.add('alvoD');a.c=c};
 document.addEventListener('pointerdown',e=>{const d=e.target.closest?.('[data-arr]');if(!d||e.button)return;a={de:d,ref:d.dataset.arr,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,toque:e.pointerType!='mouse'};if(a.toque)a.t=setTimeout(()=>{if(a)pega()},280)});
 document.addEventListener('pointermove',e=>{if(!a)return;a.x=e.clientX;a.y=e.clientY;const l=Math.hypot(a.x-a.x0,a.y-a.y0);if(!a.on){if(l<6)return;if(a.toque){larga();return}pega()}anda(a.x,a.y)});
 document.addEventListener('touchmove',e=>{if(a?.on)e.preventDefault()},{passive:false});document.addEventListener('pointercancel',larga);document.addEventListener('contextmenu',e=>{if(a?.on||a?.toque)e.preventDefault()});
 document.addEventListener('pointerup',()=>{if(!a)return;const on=a.on,c=a.c?.dataset.dia,ref=a.ref;larga();if(!on)return;/* o toque que acaba o arrasto nao conta como clique */const t=e=>{e.stopPropagation();e.preventDefault()};addEventListener('click',t,{capture:true,once:true});setTimeout(()=>removeEventListener('click',t,true),60);if(c)marcaDia(ref,c)})}
/* gaveta: as regras e o que mudou */
function regras(){if(!S0){$('#regras').innerHTML=`<div class="spl">${semPlano()}</div>`;return}const a=agoraS(),pl=plano(a+1),w=pl[a],ant=pl[a-1];
 $('#regras').innerHTML=`<div class="g g2" style="margin-top:20px"><div class="cx"><h3>O que mudou nesta semana</h3>${ant&&ant.dec.length?`<ul>${ant.dec.map(x=>`<li>${x}</li>`).join('')}</ul>`:'<p>É a semana de arranque.</p>'}<p class="rt">Níveis: ${Object.entries(NS).map(([k,n])=>`${n.toLowerCase()} ${w.N[k]}`).join(', ')}, tendões ${w.N.tendoes}.</p></div>
 <div class="cx"><h3>Regras</h3><ul><li>Um treino cumprido vale 1 e um parcial vale meio.</li><li>Com 75% de um desporto na semana, sobes um nível: 0,5 km a correr, 100 m a nadar, 1,5 km de bicicleta.</li><li>Se correres ou pedalares a distância toda, mas depressa demais, não sobes: repetes.</li><li>Abaixo disso, repete. Sem nenhum treino, desce um nível.</li><li>Três noites de rotina fazem subir os tendões.</li><li>Uma semana leve a cada quatro, ou quando a pulsação em repouso sobe 5 bpm.</li><li>Joelho a 3 em 10 ou mais: corrida e bicicleta descem.</li></ul></div>
 <div class="cx"><h3>Calendário carregado</h3><p>${CAL.size?`Tens ${nS(CAL.size)} de um ficheiro. Essas ficam como vieram: os níveis só mudam as semanas que ele não traz.`:'Podes carregar um TXT com os treinos de cada semana. Os que não tiverem dia ficam por marcar.'}</p><p><b>Vermelho:</b> a semana acabou e o treino não foi feito.</p><p><b>Amarelo:</b></p><ul><li>Corridas em dias seguidos. O tendão continua a reconstruir-se cerca de 3 dias depois do esforço (Magnusson e outros, Nature Reviews Rheumatology, 2010).</li><li>Força em dias seguidos. O músculo ainda está em reconstrução 48 horas depois (Phillips e outros, American Journal of Physiology, 1997).</li><li>Treinos intensos sem um dia pelo meio. O coração leva pelo menos 48 horas a recuperar por completo (Stanley e outros, Sports Medicine, 2013).</li></ul>${CAL.size?'<p><button data-tiracal="">Tirar o calendário</button></p>':''}</div>
 <div class="cx"><h3>Fases</h3><ul>${FASES.map((f,i)=>`<li>${i==w.fase?'<b>':''}${f[1]}, desde ${dc(f[0],1)}${i==w.fase?'</b>':''}: ${f[2]}</li>`).join('')}</ul></div>
 <div class="cx"><h3>Treino intenso</h3><label class="ck"><input type="checkbox" id="oi" ${B.opcoes.intenso=='1'?'checked':''}>Incluir${FASES[1]?' a partir de '+dc(FASES[1][0]):''}</label><p class="rt">${txt('intenso','Liga só com o sim do teu médico.')} Sem isto, a terça-feira roda entre três corridas de zona 2.</p></div></div><p class="rt">Bonecos: BodyParts3D, © The Database Center for Life Science, licença CC BY-SA 2.1 Japão.</p>`}
/* bonecos: um so desenho 3D, copiado para cada quadrado a vista */
let boneco=null,bEst=0,bT0=null,bU=0;const quieto=matchMedia('(prefers-reduced-motion: reduce)'),bG=new Map;
function ligaB(){if(bEst)return;bEst=1;const p=()=>{try{boneco=motorP(document.createElement('canvas'),CORPO,LISO);boneco.gl.domElement.addEventListener('webglcontextrestored',()=>bG.clear());bEst=2;requestAnimationFrame(cicloB)}catch(e){bEst=3;if(vis=='plano')vplano()}};poe3d().then(p)}
const durB=k=>EX[k].l?6400:XP[k].seq?5400:6800;
/* os exercicios de aguentar ficam parados na posicao; os outros repetem duas vezes */
function faseB(k,ms){const x=XP[k];if(x.seq)return ms%5400/5400;let a;if(EX[k].l){const u=ms%6400/6400;a=u<.22?u/.22:u<.82?1:1-(u-.82)/.18}else{const u=ms%3400/3400;a=u<.40?u/.40:u<.50?1:u<.92?1-(u-.5)/.42:0}return a*a*(3-2*a)}
function desB(e,k,f){const w=Math.min(900,Math.round(e.clientWidth*Math.min(2,devicePixelRatio||1))),h=Math.round(w*e.clientHeight/e.clientWidth)||w;if(!w)return;boneco.quadro(XP[k],f,w,h,0,0,1);if(e.width!=w||e.height!=h){e.width=w;e.height=h}const c=e.getContext('2d');c.clearRect(0,0,w,h);c.drawImage(boneco.gl.domElement,0,0)}
function cicloB(ms){requestAnimationFrame(cicloB);if(vis!='plano'||document.hidden||ms-bU<31)return;bU=ms;const v=$('.bn.viva');if(!v)return;const l=v.dataset.l.split(',');bT0??=ms;let u=ms-bT0;if(!quieto.matches&&u>durB(l[bI])){bI=(bI+1)%l.length;bT0=ms;u=0;legB()}
 if(!quieto.matches||v.dataset.p!=l[bI]){desB(v,l[bI],quieto.matches?(XP[l[bI]].seq?.7:1):faseB(l[bI],u));v.dataset.p=l[bI];v.style.opacity=quieto.matches?1:Math.min(1,u/220,(durB(l[bI])-u)/220)}
 let n=0;for(const e of document.querySelectorAll('.bn[data-x]:not(.ok)')){const k=e.dataset.x,g=bG.get(k);if(g){e.width=g.width;e.height=g.height;e.getContext('2d').drawImage(g,0,0);e.classList.add('ok');continue}if(!e.clientWidth)continue;desB(e,k,XP[k].seq?.72:.95);const c=document.createElement('canvas');c.width=e.width;c.height=e.height;c.getContext('2d').drawImage(e,0,0);bG.set(k,c);e.classList.add('ok');if(++n>1)break}}
/* tirar o calendario carregado: pede confirmacao no proprio botao; o plano volta a ser o calculado */
document.addEventListener('click',async e=>{const b=e.target.closest('[data-tiracal]');if(!b)return;if(!b.dataset.tiracal){b.dataset.tiracal='1';b.textContent=`Confirmar: tirar ${nS(CAL.size)}`;return}b.disabled=true;try{const p=[],q=[];for(const [g,l] of CAL)for(const r of l){p.push([g,r[1],'','','','','','','']);if(DMK.get(g+'|'+r[1]))q.push([g,r[1],''])}await gravaCal({planeado:p,dias:q});semV=diaP=modoM=null;await carregar()}catch(x){b.disabled=false;b.textContent=x.message}});

/* ---- ecra unico ---- */
const EX_T={corrida:7,natacao:30,bicicleta:3.2};let palco=null,relevo=[],escol=null,pts=null,blo=null,pos=1,gav=null,XS=[];
const zona=f=>!f?0:f>ZN[2]?3:f>ZN[1]?2:f>=ZN[0]?1:0,ZR=()=>[`Leve, até ${ZN[0]-1}`,`Fácil, ${ZN[0]} a ${ZN[1]}`,`Moderada, ${ZN[1]+1} a ${ZN[2]}`,`Forte, acima de ${ZN[2]}`],tenM=()=>/^\d+\/\d+$/.test(B.metas?.tensao||'')?B.metas.tensao:'135/85';
let vistos=()=>tr.filter(x=>x.tipo!='caminhada');
function liga(){while(pend.length)pend.pop()()}
/* gavetas */
const AB={regras:['Como o plano decide',regras],treinos:['Treinos',treinos],corpo:['Sinais vitais e corpo',corpo],registar:['Registar o dia',()=>registar()],movel:['Guardar e carregar',()=>copia2()],metas:['Metas e plano',()=>metas()]};
function desenhar(){if(!B)return;if(gav){for(const k in AB)$('#'+k).hidden=k!=gav;$('#gt').textContent=AB[gav][0];AB[gav][1]();liga()}ecra()}
function abrir(k,h){esconde();if(k=='plano'){diaP=null;semV=null;vista('plano');return}gav=k;const d=$('#gav');desenhar();if(!d.open)d.showModal();d.scrollTop=0;if(h){const c=[...d.querySelectorAll('#gc>section:not([hidden]) h3')].find(x=>x.textContent==h)?.closest('.cx');if(c)d.scrollTop=c.offsetTop-80}}
/* coluna: hoje */
const esforco=px=>px.ex?px.ex.map(x=>EX[x[0]].n).join(', '):(x=>(/Repetir (\d+)/.test(x[0])?RegExp.$1+' × ':'')+x.slice(1).filter(Boolean).join(', '))(px.p.find(x=>/esfor/i.test(x[0]))||px.p[1]||px.p[0]);
function hoje(){if(!S0){$('#hoje').innerHTML='<div class="tp"><span class="rt">Plano</span></div><p class="fz">Ainda não há plano nesta base de dados.</p>';return}const a=agoraS(),pl=plano(a+1),w0=pl[a],w=w0.fechada?pl[a+1]:w0,h=iso(new Date()),px=hojeOuProx(w)||hojeOuProx(pl[a+1]),pm=[w,pl[a+1]].find(x=>x.ss.some(s=>s.e=='marcar'));const nt=noiteDe(h),b=balanco(w0),ve=veredicto(w0);
 const q=!px?'':px.dia==h?'hoje':px.dia==maisD(h,1)?'amanhã':DN[diaS(px.dia)].toLowerCase()+', '+curta(px.dia);let o='';
 const fz=px&&esforco(px);
 o=`<div class="tp"><span class="rt">${px?'Próximo treino: '+q:'Plano'}</span><span class="ve alvo ${ve[0]}" data-d="${E(ve[2])}">${ve[1]}</span></div>`;
 if(px)o+=`<button class="px1" data-dia="${px.dia}" aria-label="Abrir no plano: ${E(px.n)}, ${px.alvo}"><span class="li2"><span class="h2">${px.n}</span><span class="alvo2">${px.alvo}</span></span>${fz&&fz!=px.alvo?`<span class="fz">${px.ex?'':'Esforço: '}${fz}</span>`:''}</button>`;
 else if(pm)o+=`<button class="px1" data-tray="${pm.seg}"><span class="li2"><span class="h2">Marcar os treinos</span><span class="alvo2">${pm.ss.filter(s=>s.e=='marcar').length}</span></span><span class="fz">Semana ${semN(pm.seg)[0]} (${faixa(pm.seg)})</span></button>`;
 o+=`<div class="sm7">${SG.map((l,d)=>{const k=maisD(w0.seg,d),ss=w0.ss.filter(s=>s.dia==k),n=noiteDe(k);return `<button data-dia="${k}" class="alvo${k==h?' hj':''}" data-d="${E([`${DN[d]}, ${curta(k)}`,...ss.map(s=>`${s.n}, ${s.alvo}: ${EST[s.e][1].toLowerCase()}`),...(n?[`Noite: ${GRP[n]}${rotina(k)?', feita':''}`]:[])].join('\n')+(ss.length||n?'':'\nDescanso'))}" aria-label="${DN[d]}"><span>${l}</span><i class="${ss[0]?(ss[0].r?'ft':'')+' '+ss[0].e:'vz1'}" style="--c:${ss[0]?cor(ss[0].sp):'var(--li)'}"></i><u class="${n?rotina(k)?'on':'':'vz1'}"></u></button>`}).join('')}</div>`;
 o+=`<div class="nte">${nt?`<label class="ck"><input type="checkbox" data-rot="${h}" ${rotina(h)?'checked':''}><span>Hoje: ${GRP[nt]}, 15 min</span></label>`:'<span class="rt">Hoje à noite: descanso</span>'}<span class="rt">${b.feitos} de ${b.tot} treinos, ${b.ntd} de ${b.nt} noites</span></div>`;$('#hoje').innerHTML=o}
/* coluna: corpo e metas */
/* tendencia: media de cada semana nos ultimos 3 meses. Faixa = onde ficaram 8 em cada 10 dias dos 2 meses anteriores. */
const DIA=864e5,JAN=90;
function tend(a,o){const W=130,H=36,hj=+new Date(),X=v=>4+(v-(hj-JAN*DIA))/(JAN*DIA)*(W-10);const y=a.map(p=>p[1]).concat(o.meta??[],o.fx||[]);let g='';if(!y.length)return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="M4 ${H/2}H${W-6}" stroke="var(--li)" stroke-dasharray="2 5"/></svg>`;
 const lo=Math.min(...y),hi=Math.max(...y),Y=v=>H-5-(v-lo)/((hi-lo)||1)*(H-10);
 if(o.fx)g+=`<rect x="0" y="${Y(o.fx[1]).toFixed(1)}" width="${W}" height="${Math.max(2,Y(o.fx[0])-Y(o.fx[1])).toFixed(1)}" rx="3" fill="var(--gr)"/>`;
 if(o.meta!=null)g+=`<path d="M0 ${Y(o.meta).toFixed(1)}H${W}" stroke="var(--tx2)" stroke-dasharray="2 4" opacity=".8"/>`;
 const s=escol?+D(escol.t):0;if(s>hj-JAN*DIA)g+=`<path class="dt" d="M${X(s).toFixed(1)} 0V${H}" stroke="${cor(escol.tipo)}" stroke-width="1.5"/>`;
 let d='',an=0;for(const p of a){d+=(an&&p[0]-an<22*DIA?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1);an=p[0]}
 if(a.length>1)g+=`<path d="${d}" fill="none" stroke="var(--tx)" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>`;
 if(a.length)g+=`<circle cx="${X(a.at(-1)[0]).toFixed(1)}" cy="${Y(a.at(-1)[1]).toFixed(1)}" r="3.2" fill="${o.fora?'var(--av)':'var(--tx)'}"/>`;
 return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${g}</svg>`}
function sinal(s,dias=7,ref=60){const hj=new Date(),a=add(hj,-dias),b=add(a,-ref),v=s.filter(x=>D(x[0])>=a).map(x=>x[1]),r=s.filter(x=>D(x[0])<a&&D(x[0])>=b).map(x=>x[1]),u=s.at(-1);
 const val=v.length?media(v):u&&hj-D(u[0])<60*DIA?u[1]:null,m=media(r),o=[...r].sort((x,y)=>x-y),dp=r.length>1?Math.sqrt(media(r.map(x=>(x-m)**2))):0,g={};
 s.filter(x=>D(x[0])>=add(hj,-JAN)).forEach(x=>{const t=+D(x[0]),k=Math.floor((+hj-t)/(7*DIA));(g[k]=g[k]||[]).push([t,x[1]])});
 return {val,dif:v.length>1&&r.length>=5?val-m:null,dp,fx:r.length>=10?[o[Math.floor(o.length*.1)],o[Math.ceil(o.length*.9)-1]]:null,sem:Object.keys(g).sort((x,y)=>y-x).map(k=>[media(g[k].map(q=>q[0])),media(g[k].map(q=>q[1]))])}}
function corpoL(){const sg=(v,c)=>{const n=N(Math.abs(v),c);return +n.replace(',','.')==0?'igual':(v>0?'+':'−')+n};
 const li=(n,s,u,c,o={})=>{const q=sinal(s,o.dias,o.ref),fora=!o.meta&&q.fx&&q.val!=null&&(q.val<q.fx[0]-10**-c/2||q.val>q.fx[1]+10**-c/2),gr=q.dif!=null&&Math.abs(q.dif)>=q.dp/2;
  const cl=o.meta&&gr?(Math.abs(q.val-o.meta)<Math.abs(q.val-q.dif-o.meta)||(o.bom>0?q.val>=o.meta:q.val<=o.meta)?'bom':'av'):fora?'fora':'';
  return `<button class="sv" data-g="corpo" data-h="${o.h||n}"><span><span class="ro">${n}</span><b>${q.val==null?'–':N(q.val,c)} <small>${q.val==null?'sem registos':u}</small></b></span>${tend(q.sem,{meta:o.meta,fx:o.meta?null:q.fx,fora})}<span class="va alvo ${cl}" data-d="${E(q.dif==null?'Ainda sem medições suficientes para comparar':`Média dos últimos ${o.dias||7} dias, comparada com os ${(o.ref||60)/30} meses anteriores`)+(o.meta||!q.fx?'':'\nFaixa: onde ficaram 8 em cada 10 desses dias')}"><em>${q.dif==null?'':sg(q.dif,c)}</em><i>${o.meta?'meta '+N(o.meta,o.meta%1?1:0):q.fx?(fora?'fora de ':'habitual ')+(k=>N(q.fx[0],k)+'–'+N(q.fx[1],k))(Math.round(q.fx[0])==Math.round(q.fx[1])?c:0):''}</i></span></button>`};
 const l7=add(new Date(),-7),te=B.tensao.filter(x=>D(x[0])>=l7),tu=te.length?te:B.tensao.slice(-1),ta=tu.length?[1,2].map(k=>N(media(tu.map(x=>+x[k])))).join('/'):null;
 const tl=`<button class="sv" data-g="${ta?'corpo':'registar'}" data-h="Tensão arterial"><span><span class="ro">Tensão arterial</span>${ta?`<b>${ta} <small>mmHg</small></b>`:'<span class="rg">Registar</span>'}</span>${ta?tend(sinal(B.tensao.map(x=>[x[0],+x[1]])).sem,{meta:parseInt(tenM())}):tend([],{})}<span class="va"><i>abaixo de</i><i>${tenM()}</i></span></button>`;
 const l90=add(new Date(),-90),mt=(t,n,al,f,u)=>{const x=tr.filter(x=>x.tipo==t&&D(x.t)>=l90&&x.km).sort((a,b)=>b.km-a.km)[0],k=x&&al?Math.min(1,x.km/al):0;return `<button data-f2="${t}" aria-label="${n} mais longa: ${x?f(x.km):0}${al?` de ${f(al)}`:''} ${u}">${n}<br><b>${x?f(x.km):'–'}</b>${al?` de ${f(al)}`:''} ${u}<i><u style="width:${k*100}%;background:${cor(t)}"></u></i></button>`},k1=v=>N(v,v%1?1:0);
 $('#corpoL').innerHTML='<div class="tt"><h3>Sinais vitais</h3><span>Média de 7 dias e variação</span></div>'
 +li('Pulsação em repouso',B.fcrep,'bpm',0,{meta:meta('fcrep'),h:'Pulsação em repouso'})+li('Variabilidade',B.vfc,'ms',0,{h:'Variabilidade cardíaca'})+li('Oxigénio',B.spo2||[],'%',0,{h:'Oxigénio no sangue'})+li('Respiração',B.resp||[],'/min',1,{h:'Frequência respiratória'})+(APP?li('Recuperação',B.recup||[],'bpm',0,{dias:30,ref:90,h:'Recuperação cardíaca'}):'')+tl
 +'<div class="tt"><h3>Corpo e metas</h3></div>'
 +li('Sono',B.sono.map(x=>[x.Dia,x.Total/60]),'h',1,{meta:meta('sono'),bom:1})+li('VO2 máx.',B.vo2,'',1,{meta:meta('vo2'),bom:1,dias:30,ref:90})+li('Peso',B.peso,'kg',1,{meta:meta('peso'),bom:-1})+li('Massa gorda',B.gordura,'%',1,{meta:meta('gordura'),bom:-1,dias:28})+(APP?li('Passos',B.passos,'',0,{meta:meta('passos'),bom:1}):'')
 +`<div class="dis">${mt('corrida','Corrida',meta('corrida'),k1,'km')}${mt('natacao','Natação',meta('natacao'),v=>N(v*1000),'m')}${mt('bicicleta','Bicicleta',meta('bicicleta'),k1,'km')}</div>`}
/* linha do tempo: cada barra e um treino, altura = duracao */
function tempo(){const el=$('#lt'),W=Math.max(300,el.clientWidth),H=el.clientHeight||74,nf=14,np=W<700?42:98,n=np+nf,hj=new Date(iso(new Date())+'T12:00'),x0=add(hj,-np+1),dw=W/n,X=d=>(d+.5)*dw;XS=[];
 const ds=vistos().map(x=>({x,d:Math.round((new Date(x.t.slice(0,10)+'T12:00')-x0)/864e5)})).filter(a=>a.d>=0&&a.d<np),B0=H-18,bw=Math.max(3,Math.min(9,dw-2)),mx=90,Y=m=>Math.max(4,Math.min(1,m/mx)*(B0-6));let g='',pil={};
 for(let i=0;i<n;i++){const d=add(x0,i);if(d.getDate()==1)g+=`<text x="${X(i)+4}" y="${H-3}">${MS[d.getMonth()]}</text><path d="M${X(i)} ${B0}v14" stroke="var(--li)"/>`}
 g+=`<path d="M0 ${B0}H${W}" stroke="var(--li)"/><path d="M${X(np-1)+dw/2} 0V${H}" stroke="var(--tx2)" stroke-dasharray="2 4"/>`+(W>700?`<text x="${X(np-1)+dw/2+6}" y="11">Plano</text>`:'');
 for(const {x,d} of ds.reverse()){const h=Y(x.min),b=pil[d]||0;pil[d]=b+h+2;const y=B0-b-h,s=escol&&x.t==escol.t;g+=`<rect x="${X(d)-bw/2}" y="${y}" width="${bw}" height="${h}" rx="2" fill="${cor(x.tipo)}"/>`+(s?`<rect x="${X(d)-bw/2-3}" y="${y-3}" width="${bw+6}" height="${h+6}" rx="4" fill="none" stroke="var(--tx)" stroke-width="2"/>`:'');XS.push({cx:X(d),y,h,x})}
 const a=agoraS(),pl=plano(a+2);for(const w of S0?pl.slice(a):[])for(const s of w.ss){if(!s.dia)continue;const d=Math.round((new Date(s.dia+'T12:00')-x0)/864e5);if(d<np||d>=n)continue;const m=s.sp=='forca'?30:s.min||s.km*EX_T[s.sp],h=Y(m);g+=`<rect x="${X(d)-bw/2+.75}" y="${B0-h}" width="${bw-1.5}" height="${h}" rx="2" fill="none" stroke="${cor(s.sp)}" stroke-width="1.5"/>`;XS.push({cx:X(d),y:B0-h,h,p:s})}
 el.setAttribute('viewBox',`0 0 ${W} ${H}`);el.innerHTML=g}
const perto=e=>{const r=$('#lt').getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;return XS.map(a=>[Math.abs(a.cx-x)+(y<a.y||y>a.y+a.h?3:0),a]).sort((a,b)=>a[0]-b[0]).find(a=>a[0]<16)?.[1]};
/* leitura do ponto e pulsacao */
function leitura(){if(P2&&pts){const p=P2[Math.round(pos*(pts.length-1))],c=$('#p2 circle');if(p&&c){c.setAttribute('cx',p[0]);c.setAttribute('cy',p[1])}}const el=$('#lei');let c=[];if(pts){const i=pos*(pts.length-1),a=pts[Math.round(i)],b=escol.tipo=='bicicleta';c=[['Distância',N(a[5],2)+' km'],[a[3]?'Pulsação':'',a[3]?a[3]+' bpm':''],[b?'Velocidade':'Ritmo',a[4]>.5?(b?N(a[4],1)+' km/h':R(3600/a[4])+' /km'):'parado'],['Altitude',N(a[2])+' m']]}
 else if(blo?.length){const t=blo[0].a+pos*(blo.at(-1).b-blo[0].a),i=blo.findLastIndex(a=>a.a<=t+.5),a=blo[Math.max(0,i)],pa=t>a.b+4&&blo[i+1];c=pa?[['Distância',N((i+1)*a.m)+' m'],['A descansar',N(blo[i+1].a-a.b)+' s']]:[['Distância',N((i+1)*a.m)+' m'],[a.m==100?'Tempo nos 100 m':`Tempo nos ${N(a.m)} m`,a.m==100?R(a.s):N(a.s)+' s'],[a.fc?'Pulsação':'',a.fc+' bpm'],[a.br?'Braçadas':'',a.br],[a.es?'Estilo':'',a.es]]}
 $('#leb').innerHTML=c.filter(x=>x[0]).map(x=>`<div>${x[0]}<b>${x[1]}</b></div>`).join('');const m=$('#pul .mv');if(m){const W=+$('#pul').dataset.w;m.setAttribute('transform',`translate(${pos*W} 0)`)}$('#pul').setAttribute('aria-valuenow',Math.round(pos*100))}
function pulso(){const el=$('#pul'),W=Math.max(200,el.clientWidth),H=el.clientHeight||74;let g='';el.dataset.w=W;
 const f=pts?pts.map((a,i)=>[i/(pts.length-1),a[3]]):blo?blo.map(a=>[((a.a+a.b)/2-blo[0].a)/(blo.at(-1).b-blo[0].a),a.fc]):[];const v=f.filter(a=>a[1]);
 if(v.length>3){const lo=Math.min(...v.map(a=>a[1]))-6,hi=Math.max(...v.map(a=>a[1]))+6,Y=k=>H-4-(k-lo)/(hi-lo)*(H-10);if(pts){const A=pts.map(a=>a[2]),a0=Math.min(...A),a1=Math.max(...A,a0+30);g+=`<path d="M0 ${H}L${pts.map((a,i)=>`${(i/(pts.length-1)*W).toFixed(1)} ${(H-(a[2]-a0)/(a1-a0)*H*.62).toFixed(1)}`).join('L')}L${W} ${H}Z" fill="var(--gr)"/>`}
  if(blo){const t0=blo[0].a,d=blo.at(-1).b-t0,mx=Math.max(...blo.map(a=>a.v)),mn=Math.min(...blo.map(a=>a.v));for(const a of blo){const h=H*(.16+.46*(mx>mn?(a.v-mn)/(mx-mn):.5));g+=`<rect x="${((a.a-t0)/d*W).toFixed(1)}" y="${(H-h).toFixed(1)}" width="${Math.max(1,(a.b-a.a)/d*W-1.5).toFixed(1)}" height="${h.toFixed(1)}" fill="${comBr()?corBr(a.tb):'var(--gr)'}"/>`}}
  if(!comBr()&&ZN[1]>lo&&ZN[1]<hi)g+=`<path d="M0 ${Y(ZN[1])}H${W}" stroke="var(--tx2)" stroke-dasharray="3 5"/><text x="0" y="${Y(ZN[1])-6}">${ZN[1]} bpm</text>`;
  if(!comBr())for(let i=1;i<v.length;i++)g+=`<path d="M${(v[i-1][0]*W).toFixed(1)} ${Y(v[i-1][1]).toFixed(1)}L${(v[i][0]*W).toFixed(1)} ${Y(v[i][1]).toFixed(1)}" stroke="var(--z${zona(v[i][1])+1})" stroke-width="2.6" stroke-linecap="round"/>`}
 g+=`<g class="mv"><path d="M0 0V${H}" stroke="var(--tx)" stroke-width="1.5"/></g>`;el.setAttribute('viewBox',`0 0 ${W} ${H}`);el.innerHTML=g;
 const z=escol.zn,t=z.reduce((a,b)=>a+b,0);$('#zl').innerHTML=t>1?ZR().map((n,i)=>z[i]<.5?'':`<span><i style="background:var(--z${i+1})"></i>${n}: ${N(z[i])} min</span>`).join('')+(blo&&blo.some(a=>!a.fc)?`<span><i style="background:var(--z0)"></i>Sem leitura: ${N(blo.reduce((s,a)=>s+(a.fc?0:a.s),0)/60)} min</span>`:''):'';if(comBr()){const [a,b]=blo.es;$('#zl').innerHTML=[[0,`${a} braçadas ou menos`],[.5,`${N((a+b)/2)} braçadas`],[1,`${b} ou mais`],...(blo.some(x=>x.tb==null)?[[null,'Sem contagem']]:[])].map(x=>`<span><i style="background:${corBr(x[0])}"></i>${x[1]}</span>`).join('')}leitura()}
const NADO={2:'Crol',3:'Costas',4:'Bruços',5:'Mariposa',6:'Prancha'};
function piscinas(q,x,pc){if(q.piscinas){const m=x.pis||25,v=q.piscinas.split('|').map(a=>a.split(',').map(Number)).map(a=>({a:a[0],b:a[0]+a[1],s:a[1],v:m/a[1],m,es:NADO[a[2]]||'',br:a[3],fc:a[4]}));if(v.length>2)return v}
 if(!pc?.length)return null;let t=0;return pc.map(a=>({a:t,b:t+=a[0],s:a[0],v:100/a[0],m:100,fc:a[1]}))}
/* cor da natacao: frequencia cardiaca ou bracadas, numa escala feita com o proprio treino */
const comBr=()=>!!(blo&&blo.es&&B.opcoes?.bracadas=='1');
function escalaBr(v){const o=v.filter(a=>a.br>0).map(a=>a.br).sort((a,b)=>a-b);if(o.length<4)return;const lo=o[Math.floor(o.length*.1)],hi=Math.max(lo+3,o[Math.floor(o.length*.9)]);v.es=[lo,hi];for(const a of v)a.tb=a.br>0?Math.min(1,Math.max(0,(a.br-lo)/(hi-lo))):null}
const corBr=t=>t==null?'var(--z0)':`color-mix(in srgb,var(--b1) ${Math.round(t*100)}%,var(--b0))`;
const mediana=l=>{const o=l.filter(Boolean).sort((a,b)=>a-b);return o.length?o[Math.floor(o.length/2)]:0};
async function mostrar(x,tocar=true){escol=x;const d=D(x.t);$('#tn').textContent=`${x.gin?x.gin.p:nome(x.tipo)}, ${DS[d.getDay()].toLowerCase()} ${dc(x.t)}`;$('#gin').hidden=!x.gin;$('#gin').innerHTML=x.gin?(APP?gHTML:gPainel)(x.gin):'';document.body.classList.toggle('gin',!!x.gin);const gr=x.gin&&gRes(x.gin);
 const s=(b,u,r)=>b?`<div><b>${b}${u?` <small>${u}</small>`:''}</b><span>${r}</span></div>`:'';const rm=ritmo(x).split(' ');
 $('#gra').innerHTML=(gr?s(x.gin.ex.length,'','Exercícios')+s(gr.ns,'','Séries')+s(gr.kg?N(gr.kg):'','kg','Carga total'):'')+s(x.km?(x.tipo=='natacao'?N(x.km*1000):N(x.km,2)):'',x.tipo=='natacao'?'m':'km','Distância')+s(...(m=>m>=60?[`${Math.floor(m/60)} h ${String(m%60).padStart(2,'0')}`,'']:[m||'','min'])(Math.round(x.min)),'Tempo')+s(rm[0],rm.slice(1).join(' '),x.tipo=='bicicleta'?'Velocidade':'Ritmo')+s(x.fc||'','bpm','Pulsação média')+s(x.sub||'','m','Subida')+(gr?s(gr.rec||'','',gr.rec==1?'Recorde':'Recordes'):'');
 const l=vistos(),i=l.indexOf(x);$('#ant').disabled=i>=l.length-1;$('#seg').disabled=i<=0;let q={};try{q=await api('/api/perfil?t='+encodeURIComponent(x.t))}catch(e){}if(escol!=x)return;
 pts=q.tracado?q.tracado.split('|').map(a=>a.split(',').map(Number)):null;const real=!!pts;if(!pts&&q.perfil&&x.tipo!='natacao'){const pf=q.perfil.split('|').map(a=>a.split(',').map(Number)).filter(a=>a.length>3);if(pf.length>3)pts=pf.map(a=>[0,a[0]/111.32,a[1],a[2],a[3],a[0]])}const pc=!pts&&q.parciais?q.parciais.split('|').map(a=>a.split('/').map(Number)):null;blo=x.tipo=='natacao'?piscinas(q,x,pc):null;if(blo){escalaBr(blo);const b=mediana(blo.map(a=>a.br));if(b&&blo[0].m<100)$('#gra').innerHTML+=s(N(b),'/piscina','Braçadas')}else if(['corrida','bicicleta'].includes(x.tipo)&&x.km&&x.fc)$('#gra').innerHTML+=s(N(x.km*1000/(x.min*x.fc),2),'m','Por batimento');{const f=+D(x.fim||x.t),rc=(B.recup||[]).find(r=>{const k=+D(r[0])-f;return k>=-12e4&&k<=6e5});if(rc)$('#gra').innerHTML+=s(N(rc[1]),'bpm','Recuperação em 1 min')}$('#modo').hidden=!blo?.es;$('#modo').innerHTML=[['0','Pulsação'],['1','Braçadas']].map(a=>`<button data-br="${a[0]}" aria-pressed="${comBr()==(a[0]=='1')}">${a[1]}</button>`).join('');
 let am='';if(palco){document.querySelectorAll('.rl').forEach(r=>r.hidden=true);if(pts){$('#rini').hidden=$('#ralto').hidden=false;const r=palco.percurso(pts,real?relevo:[]);const alt=Math.max(...pts.map(a=>a[2]));$('#rini').textContent='Partida';$('#ralto').textContent=N(alt)+' m, ponto mais alto';am=(real?'':'Só o perfil: para ver o traçado, volta a ler uma exportação da app Saúde. ')+(r.ampl>1.5?`Altitude ampliada ${N(r.ampl)} vezes`:'')}else if(blo){$('#rini').hidden=$('#ralto').hidden=false;const mr=blo.reduce((a,b)=>b.v>a.v?b:a);$('#rini').textContent='Partida';$('#ralto').textContent=`${blo[0].m==100?R(mr.s):N(mr.s)+' s'}, ${blo[0].m==100?'os 100 m mais rápidos':'a piscina mais rápida'}`;palco.piscina(blo.map(a=>({...a,a:a.a-blo[0].a,b:a.b-blo[0].a})),blo.at(-1).b-blo[0].a,comBr());am=`${blo[0].m==100?'Cada bloco são 100 m':`Cada bloco é uma piscina, e quatro são ${N(blo[0].m*4)} m`}. Altura: velocidade. Cor: ${comBr()?'braçadas':'pulsação'}.`}else{palco.limpar();am=x.gin?'':'Este treino não tem percurso nem parciais gravados.'}}else am=blo||x.gin?'':pts?'Este telemóvel não mostra 3D: fica o percurso visto de cima.':'Este treino não tem percurso nem parciais gravados.';plano2d(real);
 $('#amp').textContent=am;pos=1;$('#pulso').hidden=!pts&&!blo;pulso();margens();if(palco&&(pts||blo)){if(tocar)palco.tocar();else palco.ir(1)}tempo();corpoL()}
/* sem 3D: percurso visto de cima, com as mesmas cores */
let P2=null;function plano2d(real){P2=null;const s=$('#p2');s.innerHTML='';if(palco||!pts||!escol)return;const a=$('#centro').getBoundingClientRect(),k=$('#gra').getBoundingClientRect(),b=$('#amp').getBoundingClientRect(),W=a.width,H=Math.max(120,b.top-k.bottom-50),c=Math.cos(pts[0][0]*Math.PI/180),X=pts.map(p=>p[1]*c),Y=pts.map(p=>real?-p[0]:-p[2]/111320*4),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),e=Math.min((W-40)/Math.max(x1-x0,1e-6),H/Math.max(y1-y0,1e-6));
 P2=pts.map((p,i)=>[W/2+(X[i]-(x0+x1)/2)*e,H/2+(Y[i]-(y0+y1)/2)*e]);s.style.cssText=`display:block;left:${a.left}px;top:${k.bottom+scrollY*(true)+25}px;width:${W}px;height:${H}px`;s.setAttribute('viewBox',`0 0 ${W} ${H}`);s.innerHTML=P2.slice(1).map((p,i)=>`<path d="M${P2[i].map(v=>v.toFixed(1))}L${p.map(v=>v.toFixed(1))}" stroke="${pts[i+1][3]?`var(--z${zona(pts[i+1][3])+1})`:'var(--tx2)'}" stroke-width="4" stroke-linecap="round"/>`).join('')+'<circle r="7" fill="var(--tx)"/>';leitura()}
function margens(){if(!palco)return;const g=false,c=$('#palco').getBoundingClientRect(),a=$('#centro').getBoundingClientRect(),k=$('#gra').getBoundingClientRect(),b=$('#amp').getBoundingClientRect();if(g){const s=$('#palco').style;s.setProperty('--mt',k.bottom+'px');s.setProperty('--mb',innerHeight-b.top+'px');s.setProperty('--md',innerWidth-a.right+'px');s.setProperty('--me',a.left+'px')}palco.margens(g?[k.bottom-c.top+18,innerWidth-a.right,c.bottom-b.top+6,a.left]:[Math.max(0,k.bottom-c.top)+16,10,40,10])}
const PAL=[['petroleo','Petróleo'],['cobalto','Cobalto'],['grafite','Grafite'],['ameixa','Ameixa'],['papel','Papel'],['lilas','Lilás']],RZ=document.documentElement;
/* Escuro ou claro, e dentro de cada um as suas cores. Cada tema lembra-se da ultima cor usada */
const CLARAS=['papel','lilas'],TEMA=['petroleo','papel'];
function temas(){const c=RZ.dataset.cor||'petroleo',l=+CLARAS.includes(c);TEMA[l]=c;return `<div class="seg tem" role="group" aria-label="Tema">${['Escuro','Claro'].map((n,i)=>`<button data-tema="${i}" aria-pressed="${i==l}">${n}</button>`).join('')}</div><div class="pal" role="group" aria-label="Cores do tema">${PAL.filter(p=>CLARAS.includes(p[0])==l).map(([k,n])=>`<button data-pal="${k}" aria-pressed="${c==k}"><span class="am" data-cor="${k}"><i></i><i></i><i></i><i></i></span>${n}</button>`).join('')}</div>`}
function amostras(){$('#cores').innerHTML=temas()}
async function pintarCores(k){const f=document.activeElement?.dataset||{},q=f.tema?`[data-tema="${f.tema}"]`:f.pal?`[data-pal="${k}"]`:'';RZ.dataset.cor=k;amostras();if(escol)mostrar(escol,false);if(gav)desenhar();if(q)$((gav?'#gc ':'#cores ')+q)?.focus({preventScroll:true});try{await post('/api/marca',JSON.stringify({k:'OPCAO',t:'cores',v:k}))}catch(e){avisa(e.message)}}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.paleta'))fechaC()});document.addEventListener('keydown',e=>{if(e.key=='Escape')fechaC()});
function fechaC(){$('#cores').hidden=true;$('#bco').setAttribute('aria-expanded','false')}amostras();
function ecra(){hoje();corpoL();if(vis=='plano')vplano();const l=vistos();$('#centro').hidden=$('#pulso').hidden=!l.length;if(!l.length){tempo();return}
 const x=escol&&l.find(a=>a.t==escol.t);if(!x)mostrar(l[0],vis=='treino');else{escol=x;tempo()}}
document.addEventListener('click',async e=>{const b=e.target.closest('button,tr.cl');if(!b)return;const d=b.dataset;
 if(!APP&&d.hi&&b.closest('#gin')){gEx=d.hi;document.querySelectorAll('#gin .ex1').forEach(x=>x.setAttribute('aria-pressed',x==b));$('#gx').innerHTML=gDet(gEx,escol.gin.d);return}
 if(!APP&&d.hi){const x=tr.find(a=>a.t==sel);if(x){gEx=d.hi;vista('treino');mostrar(x)}return}
 if(d.v){if(d.v=='plano'){diaP=null;semV=null;modoM=null}vista(d.v)}else if(d.dia){vista('plano',d.dia);if(b.closest('#pl'))$(`.cc[data-dia="${d.dia}"]`)?.focus()}else if(d.sv){semV=+d.sv?Math.max(0,semV+ +d.sv):null;if(!+d.sv)diaP=null;vplano();$(`#pl [data-sv="${d.sv}"]`)?.focus()}else if(d.ab){abaP=+d.ab;bI=0;vplano();$(`#pl [data-ab="${d.ab}"]`)?.focus()}else if(d.ex){bI=+d.ex;bT0=null;legB()}
 else if(b.id=='bco'){const c=$('#cores');c.hidden=!c.hidden;b.setAttribute('aria-expanded',!c.hidden)}else if(d.tema||d.pal)pintarCores(d.pal||TEMA[d.tema]);else if(d.br){(B.opcoes??={}).bracadas=d.br;const p=pos;await mostrar(escol,false);palco?palco.ir(p):(pos=p,leitura());$(`#modo [data-br="${d.br}"]`)?.focus();try{await post('/api/marca',JSON.stringify({k:'OPCAO',t:'bracadas',v:d.br}))}catch(er){avisa(er.message)}}else if(d.g)abrir(d.g,d.h);else if(d.f2){filtro=d.f2;quantos=25;sel=null;abrir('treinos')}else if(d.f){filtro=d.f;quantos=25;sel=null;desenhar()}else if(d.p){periodo=+d.p;desenhar()}
 else if(d.t){const x=tr.find(a=>a.t==d.t);if(x){$('#gav').close();if(vis!='treino')vista('treino');mostrar(x)}}else if(b.id=='mais'){quantos+=50;desenhar()}
 else if(b.id=='ant'||b.id=='seg'){const l=vistos(),x=l[l.indexOf(escol)+(b.id=='ant'?1:-1)];if(x)mostrar(x)}else if(b.id=='toc'){pos=0;palco?.tocar()}
 else if(b.id=='fch')$('#gav').close();;});
$('#gav').addEventListener('close',()=>{gav=null});$('#gav').addEventListener('click',e=>{if(e.target.id=='gav')e.target.close()});
$('#gav').addEventListener('toggle',()=>{($('#gav').open?$('#gav'):document.body).append(dica)});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.matches('tr.cl'))e.target.click()});
{const p=$('#pul');let a=false;const v=e=>{const r=p.getBoundingClientRect();pos=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));palco?palco.ir(pos):leitura()};p.onpointerdown=e=>{a=true;p.setPointerCapture(e.pointerId);palco?.parar();v(e)};p.onpointermove=e=>{if(a)v(e)};p.onpointerup=p.onpointercancel=()=>a=false;
 p.onkeydown=e=>{const k={ArrowLeft:-.02,ArrowRight:.02,Home:-1,End:1}[e.key];if(k){e.preventDefault();palco?.parar();pos=Math.min(1,Math.max(0,pos+k));palco?palco.ir(pos):leitura()}}
 const t=$('#lt');t.onpointermove=e=>{const a=perto(e);t.style.cursor=a?'pointer':'default';if(!a){esconde();return}e.stopPropagation();mostra(e,a.x?`${a.x.gin?a.x.gin.p:nome(a.x.tipo)}, ${dc(a.x.t)}\n${dista(a.x)?dista(a.x)+' em ':''}${T(a.x.min)}`:`${a.p.n}\n${DN[(D(a.p.dia).getDay()+6)%7]}, ${dc(a.p.dia)}: ${a.p.alvo}`)};t.onpointerleave=esconde;t.onclick=e=>{const a=perto(e);if(a?.x){if(vis!='treino')vista('treino');mostrar(a.x)}else if(a)vista('plano',a.p.dia)}}
document.addEventListener('change',async e=>{const mk=e.target.dataset?.rot?['ROTINA',e.target.dataset.rot]:e.target.id=='oi'?['OPCAO','intenso']:null;if(mk){const y=$('#gav').scrollTop;try{await post('/api/marca',JSON.stringify({k:mk[0],t:mk[1],v:e.target.checked?'1':'0'}));await carregar();$('#gav').scrollTop=y}catch(er){avisa(er.message)}return}});
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{if(!B)return;if(vis=='plano'){bG.clear();vplano()}if(!escol){tempo();return}if(vis=='treino'){pulso();margens()}tempo()},120)});
palco=window.Cena?.criar($('#palco'),{aoMover:k=>{pos=k;leitura()},aoRotular:l=>{const [i,t]=l;if(i&&t){const j=Math.abs(i.x-t.x)<130&&Math.abs(i.y-t.y)<24;$('#rini').style.opacity=j?0:1}const lim=false?$('#centro').getBoundingClientRect().right:innerWidth,tp=$('#gra').getBoundingClientRect().bottom,pt=$('#palco').getBoundingClientRect().top;for(const r of l){const e=$('#r'+r.id);if(e){const w=e.offsetWidth;e.style.visibility=r.y+pt-22<tp?'hidden':'';e.style.transform=`translate(${Math.min(lim-w-8,Math.max(8,r.x-w/2)).toFixed(1)}px,${(r.y+$('#palco').getBoundingClientRect().top-22).toFixed(1)}px)`}}}})||null;
if(!palco){$('#palco').hidden=true;$('#toc').hidden=true}addEventListener('resize',()=>{if(!palco&&pts)setTimeout(()=>plano2d(pts[0][0]!==0),150)});


