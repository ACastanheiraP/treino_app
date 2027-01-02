'use strict';
/* Base de dados do Motus: um TXT com uma linha por registo, TIPO;data;valores. O mesmo ficheiro do painel do computador.
   As contas e as regras sao iguais as do db.go e do main.go do painel; testes/formato.py compara os dois. */
const Base=(()=>{
const TIPOS={PESO:1,GORDURA:1,FCREP:1,VO2:1,VFC:1,SPO2:1,RESP:1,RECUP:1,PASSOS:1,SONO:2,TENSAO:3,TREINO:11,PERFIL:1,TRACADO:1,PARCIAIS:1,PISCINAS:1,DIARIO:6,IMPORTADO:1,ROTINA:1,OPCAO:2,META:2,TEXTO:2,FASE:2,PLANEADO:8,DIA:2};
const GIN={EXERCICIO:1,PLANO:1,GINASIO:1,SESSAO:1};
const chave=(k,t,f)=>k=='SONO'||k=='DIA'||k=='PLANEADO'?`${k}|${t}|${f[k=='SONO'?1:0]}`:k=='IMPORTADO'||k=='OPCAO'||k=='META'||k=='TEXTO'?`${k}|${f[0]}`:`${k}|${t}`;
/* datas so com contas: a hora escrita e sempre a de Lisboa, seja qual for o fuso do telemovel */
const ms=s=>Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10),+s.slice(11,13)||0,+s.slice(14,16)||0);
const hora=m=>new Date(m).toISOString().slice(0,16).replace('T',' ');
const ehHora=s=>/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(s);
/* casas decimais como o Go: no meio exato arredonda para o par */
function fx(v,c){const s=v.toFixed(c+30),p=s.length-30;if(s[p]!='5'||/[1-9]/.test(s.slice(p+1)))return v.toFixed(c);const a=s.slice(0,p).replace(/\.$/,''),u=+a.at(-1);return u%2?v.toFixed(c):a}
function num(v,c){let s=fx(v,c);if(s.includes('.'))s=s.replace(/0+$/,'').replace(/\.$/,'');return s}
const nova=()=>({recs:new Map,gin:[],outras:[]});
function ler(txt){const d=nova();let novo=false,fim=false,conhece=/^\ufeff?# Base de dados do Motus/.test(txt);
 for(let l of txt.split('\n')){l=l.replace(/^\ufeff/,'').replace(/\r+$/,'');if(!l)continue;if(l[0]=='#'){if(l=='# FORMATO;2')novo=true;fim=l=='# FIM';continue}
  const p=l.split(';');if(GIN[p[0]]&&p.length>2){d.gin.push(l);conhece=true;continue}const n=TIPOS[p[0]];if(!n||p.length<2+n||p[1].length<10){d.outras.push(l);continue}
  const f=p.slice(2);d.recs.set(chave(p[0],p[1],f),{k:p[0],t:p[1],f});conhece=true}
 if(!conhece)throw Error('Esse ficheiro não é uma base de dados do Motus. Não alterei nada.');
 if(novo&&!fim)throw Error('O ficheiro está incompleto. Espera que acabe de sincronizar e tenta outra vez.');return d}
const CAB=['# Base de dados do Motus. Uma linha por registo: TIPO;data;valores','# FORMATO;2','# PESO kg | GORDURA % | FCREP bpm | VO2 | VFC ms | SPO2 % | RESP por minuto | RECUP bpm no 1.o minuto | PASSOS | SONO fim;fase | TENSAO sistolica;diastolica;pulso','# TREINO tipo;min;km;kcal;FC media;FC max;subida m;piscina m;zonas min;origem;fim | DIARIO cafes;copos;jantar farto;joelho;esforco;nota | ROTINA feita na noite (1 ou 0)','# META nome;valor | FASE inicio;nome;descricao | PLANO treino;ordem;exercicio;grupo;series;repeticoes;bloco;descanso s;cada lado;carga;nota;conta sozinho | GINASIO treino;exercicio;grupo;serie;kg;repeticoes | SESSAO minutos;treino','# PLANEADO codigo;dia do ficheiro;desporto;nome;quantidade;esforco;etapas;porque (a data e a segunda-feira da semana) | DIA codigo;dia marcado'];
const linha=r=>`${r.k};${r.t};${r.f.join(';')}`;
function escrever(d){const ks=[...d.recs].sort(([a,x],[b,y])=>x.t<y.t?-1:x.t>y.t?1:a<b?-1:1);return '\ufeff'+[...CAB,...ks.map(a=>linha(a[1])),...d.gin,...d.outras,'# FIM',''].join('\r\n')}
/* o mesmo registo uma hora ao lado: acontece quando o iPhone esteve noutro fuso */
function deslocado(d,k,t,f){if(!ehHora(t)||!['SONO','PESO','GORDURA','VO2','TENSAO'].includes(k))return false;
 for(const h of [-36e5,36e5]){const x=d.recs.get(chave(k,hora(ms(t)+h),f));if(!x)continue;if(k=='SONO'){if(ehHora(f[0])&&hora(ms(f[0])+h)==x.f[0])return true}else if(x.f[0]==f[0])return true}return false}
/* devolve '' se nada mudou, 'novo' ou 'mudou'; em d.tocados ficam as chaves por guardar */
function por(d,k,t,...f){f=f.map(a=>String(a).replace(/;/g,',').replace(/[\n\r]/g,' '));const c=chave(k,t,f),v=d.recs.get(c);if(v&&v.f.join(';')==f.join(';'))return '';if(!v&&deslocado(d,k,t,f))return '';d.recs.set(c,{k,t,f});d.tocados?.add(c);return v?'mudou':'novo'}
/* o que um ficheiro traz de novo. Nada do que ja ca esta muda nem se apaga. */
function comparar(d,n){const novos=[];let iguais=0,difere=0;for(const [c,r] of n.recs){const v=d.recs.get(c);if(!v)novos.push([c,r]);else if(linha(v)==linha(r))iguais++;else difere++}const tem=new Set(d.outras);return {novos,iguais,difere,outras:n.outras.filter(l=>!tem.has(l))}}
function juntar(d,c){for(const [k,r] of c.novos){d.recs.set(k,r);d.tocados?.add(k)}d.outras=d.outras.concat(c.outras)}
/* ---- o que os ecras leem, igual ao /api/dados do painel */
const PR={acordado:0,sono:1,essencial:2,rem:3,profundo:4},MI=420;
function noites(rs){const m=new Map;for(const r of rs){if(!ehHora(r.t)||!ehHora(r.f[0]))continue;const a=ms(r.t),b=ms(r.f[0]);if(b-a>16*36e5)continue;const h=+r.t.slice(11,13);if(h>=12&&h<19)continue;
  const dia=hora(h>=19?a+864e5:a).slice(0,10),z=ms(dia);let x=m.get(dia);if(!x)m.set(dia,x=new Int8Array(2300).fill(-1));const p=PR[r.f[1]]??0;for(let t=(a-z)/6e4+MI;t<(b-z)/6e4+MI;t++)if(x[t]<0||p>x[t])x[t]=p}
 const o=[];for(const [Dia,x] of m){const n={Dia,Total:0,Profundo:0,Rem:0,Essencial:0,Acordado:0};let lo=9999,hi=-9999;x.forEach((v,i)=>{if(v<0)return;if(v==0){n.Acordado++;return}if(v==4)n.Profundo++;else if(v==3)n.Rem++;else n.Essencial++;n.Total++;lo=Math.min(lo,i-MI);hi=Math.max(hi,i-MI)});
  if(n.Total<60)continue;const hm=q=>{q=(q+2880)%1440;return `${String(Math.floor(q/60)).padStart(2,'0')}:${String(q%60).padStart(2,'0')}`};n.Deitar=hm(lo);n.Acordar=hm(hi+1);o.push(n)}return o.sort((a,b)=>a.Dia<b.Dia?-1:1)}
const nn=s=>{const v=Number(s);return s!==''&&isFinite(v)?v:null};
function lerGin(ls){const ginasio=[],planos=[],tipos={},fs=new Map,ps=new Map;for(const l of ls){const c=l.split(';');
  if(c[0]=='EXERCICIO'&&c.length>3)tipos[c[1]]=c[3];else if(c[0]=='PLANO'&&c.length>6){let p=ps.get(c[1]);if(!p){ps.set(c[1],p={n:c[1],ex:[]});planos.push(p)}p.ex.push(c[3])}
  else if(c[0]=='GINASIO'&&c.length>7){let s=fs.get(c[1]);if(!s){fs.set(c[1],s={d:c[1],p:c[2],m:0,ex:[]});ginasio.push(s)}let e=s.ex.find(a=>a.n==c[3]);if(!e)s.ex.push(e={n:c[3],g:c[4],s:[]});e.s.push([nn(c[6])||0,nn(c[7])||0])}}
 for(const l of ls){const c=l.split(';');if(c[0]=='SESSAO'&&c.length>2&&fs.has(c[1]))fs.get(c[1]).m=nn(c[2])||0}return {ginasio,planos,tipos}}
function dados(d,gin=d.gin){const g={};for(const r of d.recs.values())(g[r.k]??=[]).push(r);for(const k in g)g[k].sort((a,b)=>a.t<b.t?-1:a.t>b.t?1:chave(k,a.t,a.f)<chave(k,b.t,b.f)?-1:1);
 const serie=k=>(g[k]||[]).map(r=>[r.t,nn(r.f[0])]).filter(a=>a[1]!=null),linhas=k=>(g[k]||[]).map(r=>[r.t,...r.f]),pares=k=>Object.fromEntries((g[k]||[]).map(r=>[r.f[0],r.f[1]]));
 return {peso:serie('PESO'),gordura:serie('GORDURA'),fcrep:serie('FCREP'),vo2:serie('VO2'),vfc:serie('VFC'),spo2:serie('SPO2'),resp:serie('RESP'),recup:serie('RECUP'),passos:serie('PASSOS'),tensao:linhas('TENSAO'),treinos:linhas('TREINO'),diario:linhas('DIARIO'),sono:noites(g.SONO||[]),rotina:linhas('ROTINA'),opcoes:pares('OPCAO'),horizonte:g.PASSOS?.at(-1).t||'',metas:pares('META'),textos:pares('TEXTO'),fases:linhas('FASE'),calendario:linhas('PLANEADO'),dias:linhas('DIA'),...lerGin(gin)}}
const perfil=(d,t)=>Object.fromEntries(['PERFIL','PARCIAIS','TRACADO','PISCINAS'].map(k=>[k.toLowerCase(),d.recs.get(k+'|'+t)?.f[0]]).filter(a=>a[1]!=null));
function relevo(d){const o={};for(const r of d.recs.values())if(r.k=='TRACADO')o[r.t]=r.f[0].split('|').map(p=>p.split(',')).filter((c,i)=>i%3==0&&c.length>2).map(c=>[+c[0]||0,+c[1]||0,+c[2]||0]);return o}
const zonas=d=>{const p=d.recs.get('META|zonas')?.f[1].split('/').map(Number);return p?.length==3&&p[0]>60&&p[0]<p[1]&&p[1]<p[2]?p:[135,148,165]};
/* registo do dia, com os limites do painel */
function registo(d,q,agora){if(!ehHora(`${q.dia} 00:00`)||isNaN(ms(q.dia))||hora(ms(q.dia)).slice(0,10)!=q.dia)throw Error('Data inválida.');const t=`${q.dia} ${/^([01]\d|2[0-3]):[0-5]\d$/.test(q.hora)?q.hora:agora}`,v={};
 for(const [k,a,b,n] of [['peso',35,200,'peso'],['gordura',3,60,'massa gorda'],['sistolica',70,250,'tensão sistólica'],['diastolica',40,150,'tensão diastólica'],['pulso',30,220,'pulso'],['cafes',0,20,'cafés'],['copos',0,30,'copos'],['joelho',0,10,'dor no joelho'],['esforco',0,10,'esforço']]){const s=String(q[k]??'').trim(),x=Number(s.replace(',','.'));if(s&&!(x>=a&&x<=b))throw Error(`O valor de ${n} tem de estar entre ${a} e ${b}.`);v[k]=s?num(x,1):''}
 if(!v.sistolica!=!v.diastolica)throw Error('A tensão precisa dos dois valores.');
 if(v.peso)por(d,'PESO',t,v.peso);if(v.gordura)por(d,'GORDURA',t,v.gordura);if(v.sistolica)por(d,'TENSAO',t,v.sistolica,v.diastolica,v.pulso);const n=[v.cafes,v.copos,q.jantar||'',v.joelho,v.esforco,String(q.nota||'').trim()];if(n.join('')||d.recs.has('DIARIO|'+q.dia))por(d,'DIARIO',q.dia,...n)}
/* calendario: a semana e sempre a segunda-feira; os mesmos limites do painel */
const segunda=t=>/^\d{4}-\d\d-\d\d$/.test(t)&&hora(ms(t)).slice(0,10)==t&&new Date(ms(t)).getUTCDay()==1,cod=s=>/^[a-z]+(-\d+)?$/.test(s);
const naSemana=(t,v)=>v===''||v=='-'||/^\d{4}-\d\d-\d\d$/.test(v)&&hora(ms(v)).slice(0,10)==v&&ms(v)>=ms(t)&&ms(v)<ms(t)+7*864e5;
function planeado(d,{planeado:p,dias:q}){if(!Array.isArray(p)||!Array.isArray(q)||p.length>4000||q.length>4000||!p.every(r=>r.length==9&&r.every(c=>typeof c=='string'&&c.length<=2000)&&segunda(r[0])&&cod(r[1])&&naSemana(r[0],r[2]))||!q.every(r=>r.length==3&&segunda(r[0])&&cod(r[1])&&naSemana(r[0],r[2])))throw Error('Pedido inválido.');for(const r of p)por(d,'PLANEADO',...r);for(const r of q)por(d,'DIA',...r)}
function marca(d,{k,t,v,i}){if(k=='DIA'){if(!segunda(t)||!cod(i)||!naSemana(t,v))throw Error('Pedido inválido.');por(d,k,t,i,v);return}if(k=='ROTINA'&&/^\d{4}-\d\d-\d\d$/.test(t))por(d,k,t,v);else if(k=='OPCAO')por(d,k,'2000-01-01',t,v);else throw Error('Pedido inválido.')}
return {TIPOS,GIN,chave,ms,hora,fx,num,nova,ler,escrever,linha,por,comparar,juntar,dados,noites,perfil,relevo,zonas,registo,marca,planeado}})();
if(typeof module!='undefined')module.exports=Base;
