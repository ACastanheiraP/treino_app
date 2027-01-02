'use strict';
/* Le a exportacao da app Saude (.zip) aos bocados, sem a carregar toda. Corre a parte, para o ecra nao parar.
   As regras sao as do importar.go do painel; testes/formato.py compara os dois resultados com o mesmo ficheiro. */
if(typeof importScripts=='function')importScripts('base.js');
const {ms,hora,fx,num}=typeof require=='function'?require('./base.js'):Base;
const erro=t=>{const e=Error(t);e.nosso=1;return e},NAO='Este .zip não é uma exportação da app Saúde.',MEIO='A exportação está incompleta ou danificada.';
/* ---- zip: le so o indice, no fim, e cada ficheiro quando e preciso */
async function indice(f){const le=async(a,b)=>new DataView(await f.slice(a,b).arrayBuffer()),T=f.size,c0=Math.max(0,T-65557-20),v=await le(c0,T);let i=v.byteLength-22;while(i>=0&&v.getUint32(i,true)!=0x06054b50)i--;if(i<0)throw erro('O ficheiro não é um .zip válido. Pode ainda não ter acabado de sincronizar.');
 let n=v.getUint16(i+10,true),tam=v.getUint32(i+12,true),pos=v.getUint32(i+16,true);const g=(d,o)=>Number(d.getBigUint64(o,true));
 if((n==65535||tam==0xffffffff||pos==0xffffffff)&&i>=20&&v.getUint32(i-20,true)==0x07064b50){const p=g(v,i-12),z=await le(p,p+56);if(z.byteLength<56||z.getUint32(0,true)!=0x06064b50)throw erro(MEIO);n=g(z,32);tam=g(z,40);pos=g(z,48)}
 const d=await le(pos,pos+tam),o=[];let p=0;for(let k=0;k<n;k++){if(p+46>d.byteLength||d.getUint32(p,true)!=0x02014b50)throw erro(MEIO);const nl=d.getUint16(p+28,true),xl=d.getUint16(p+30,true),cl=d.getUint16(p+32,true),e={met:d.getUint16(p+10,true),comp:d.getUint32(p+20,true),tam:d.getUint32(p+24,true),pos:d.getUint32(p+42,true),nome:new TextDecoder().decode(new Uint8Array(d.buffer,d.byteOffset+p+46,nl))};
  let x=p+46+nl;const xf=x+xl;while(x+4<=xf){const id=d.getUint16(x,true),l=d.getUint16(x+2,true);if(id==1){let q=x+4;for(const c of ['tam','comp','pos'])if(e[c]==0xffffffff&&q+8<=x+4+l){e[c]=g(d,q);q+=8}}x+=4+l}o.push(e);p=xf+cl}return o}
async function abre(f,e){const h=new DataView(await f.slice(e.pos,e.pos+30).arrayBuffer());if(h.byteLength<30||h.getUint32(0,true)!=0x04034b50)throw erro(MEIO);const a=e.pos+30+h.getUint16(26,true)+h.getUint16(28,true);if(a+e.comp>f.size)throw erro(MEIO);const s=f.slice(a,a+e.comp).stream();if(e.met==0)return s;if(e.met!=8)throw erro(MEIO);return s.pipeThrough(new DecompressionStream('deflate-raw'))}
/* ---- texto */
const attr=(l,n)=>{const k=` ${n}="`,i=l.indexOf(k);if(i<0)return '';const a=i+k.length,j=l.indexOf('"',a);return j<0?'':l.slice(a,j)};
const F=s=>{const v=Number(s);return s===''||!isFinite(v)?0:v},base=p=>p.slice(p.lastIndexOf('/')+1);
const lerNum=s=>{const m=/-?\d+(?:[.,]\d+)?/.exec(s);return m?+m[0].replace(',','.'):0};
/* "2000-01-31 08:00:00 +0000" em segundos */
function seg(s){const m=/^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d):(\d\d) ([+-])(\d\d)(\d\d)$/.exec(s);return m?Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+m[6])/1000-(m[7]=='-'?-1:1)*(m[8]*3600+m[9]*60):null}
/* hora de Lisboa: desde 1997, mais uma hora entre o ultimo domingo de marco e o de outubro, a 01:00 UTC */
const verao=new Map,ultDom=(a,m)=>{const d=new Date(Date.UTC(a,m+1,0));return Date.UTC(a,m,d.getUTCDate()-d.getUTCDay(),1)/1000};let velho=null;
function lisboa(t){const a=new Date(t*1000).getUTCFullYear();if(a<1997){velho??=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Lisbon',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});const p=Object.fromEntries(velho.formatToParts(t*1000).map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`}
 let v=verao.get(a);if(!v)verao.set(a,v=[ultDom(a,2),ultDom(a,9)]);return hora((t+(t>=v[0]&&t<v[1]?3600:0))*1000)}
function fase(s){s=s.toLowerCase();const t=(...x)=>x.some(a=>s.includes(a));return t('acord','awake','despert')?'acordado':t('cama','bed')?'cama':t('prof','deep')?'profundo':t('rem')?'rem':t('core','essenc','princip','leve','núcleo','nucleo','central')?'essencial':'sono'}
const bom={GORDURA:v=>v>3&&v<60,PESO:v=>v>35&&v<200,VO2:v=>v>10&&v<90};
const DESP={Running:'corrida',Cycling:'bicicleta',Swimming:'natacao',Walking:'caminhada',Hiking:'caminhada',TraditionalStrengthTraining:'forca',FunctionalStrengthTraining:'forca',CoreTraining:'forca'};
const USA=new Set(['HeartRate','DistanceSwimming','HeartRateVariabilitySDNN','StepCount','RestingHeartRate','VO2Max','BodyMass','BodyFatPercentage','SleepAnalysis','BloodPressureSystolic','BloodPressureDiastolic','OxygenSaturation','RespiratoryRate','HeartRateRecoveryOneMinute']);
/* primeira posicao em que f(i) e verdade */
const busca=(n,f)=>{let a=0,b=n;while(a<b){const m=(a+b)>>1;f(m)?b=m:a=m+1}return a};
const media=v=>v.reduce((a,b)=>a+b,0)/v.length;
/* pulsacao: milhoes de leituras, guardadas em blocos de numeros */
function serieFC(){let T=new Float64Array(1<<16),V=new Float64Array(1<<16),n=0;return {por(t,v){if(n==T.length){const a=new Float64Array(n*2),b=new Float64Array(n*2);a.set(T);b.set(V);T=a;V=b}T[n]=t;V[n++]=v},
 fecha(){let o=true;for(let i=1;i<n;i++)if(T[i]<T[i-1]){o=false;break}if(!o){const ix=new Uint32Array(n);for(let i=0;i<n;i++)ix[i]=i;ix.sort((a,b)=>T[a]-T[b]||a-b);T=Float64Array.from(ix,i=>T[i]);V=Float64Array.from(ix,i=>V[i])}else{T=T.subarray(0,n);V=V.subarray(0,n)}return {t:T,v:V,n}}}}
const mediaFC=(s,a,b)=>{let i=Math.max(s.a??0,busca(s.n,k=>s.t[k]>=a)),q=0,n=0;const f=s.b??s.n;for(;i<f&&s.t[i]<=b;i++){q+=s.v[i];n++}return n?q/n:0};
/* ---- le tudo e chama por(tipo,data,...valores), pela mesma ordem do painel */
async function importar(f,zn3,por,prog){const fs=await indice(f),gpx=new Map;let xml=null;for(const e of fs)if(e.nome.endsWith('.gpx'))gpx.set(base(e.nome),e);else if(e.nome.endsWith('.xml')&&!e.nome.endsWith('_cda.xml')&&(!xml||e.tam>xml.tam))xml=e;if(!xml)throw erro(NAO);
 const fc=serieFC(),nado=[],ts=[],vfc=new Map,oxi=new Map,resp=new Map,passos=new Map,tens=new Map;let w=null,emVolta=false,saude=false;const junta=(m,d,v)=>{const a=m.get(d);a?a.push(v):m.set(d,[v])};
 const registo=x=>{saude=true;let tp=attr(x,'type').replace(/^HKQuantityTypeIdentifier/,'').replace(/^HKCategoryTypeIdentifier/,'');if(!USA.has(tp))return;const t=seg(attr(x,'startDate'));if(t==null)return;let v=F(attr(x,'value'));
  if(tp=='HeartRate'){fc.por(t,v);return}const q=lisboa(t),dia=q.slice(0,10),un=attr(x,'unit');
  switch(tp){case 'DistanceSwimming':if(un=='km')v*=1000;else if(un=='yd')v*=.9144;nado.push({i:t,f:seg(attr(x,'endDate'))??-62135596800,m:v});break;
  case 'HeartRateVariabilitySDNN':junta(vfc,dia,v);break;
  case 'OxygenSaturation':if(v<=1)v*=100;if(v>50&&v<=100)junta(oxi,dia,v);break;
  case 'RespiratoryRate':if(v>3&&v<60)junta(resp,dia,v);break;
  case 'HeartRateRecoveryOneMinute':if(v>0&&v<120)por('RECUP',q,num(v,0));break;
  case 'StepCount':{let m=passos.get(dia);if(!m)passos.set(dia,m=new Map);const s=attr(x,'sourceName');m.set(s,(m.get(s)||0)+v);break}
  case 'RestingHeartRate':por('FCREP',dia,num(v,0));break;
  case 'VO2Max':if(bom.VO2(v))por('VO2',q,num(v,1));break;
  case 'BodyMass':if(un=='lb')v*=.45359237;if(bom.PESO(v))por('PESO',q,num(v,1));break;
  case 'BodyFatPercentage':if(v<1)v*=100;if(bom.GORDURA(v))por('GORDURA',q,num(v,1));break;
  case 'BloodPressureSystolic':case 'BloodPressureDiastolic':{const p=tens.get(q)||[0,0];p[tp=='BloodPressureSystolic'?0:1]=v;tens.set(q,p);break}
  case 'SleepAnalysis':{const z=seg(attr(x,'endDate')),s=fase(attr(x,'value').replace(/^HKCategoryValueSleepAnalysis/,''));if(z!=null&&s!='cama')por('SONO',q,lisboa(z),s)}}};
 const noTreino=x=>{if(x.startsWith('<WorkoutStatistics')){const tp=attr(x,'type');if(tp.endsWith('IdentifierHeartRate')){w.fcm=F(attr(x,'average'));w.fcx=F(attr(x,'maximum'))}else if(tp.endsWith('ActiveEnergyBurned'))w.kcal=F(attr(x,'sum'));else if(tp.includes('IdentifierDistance')){let v=F(attr(x,'sum'));const u=attr(x,'unit');if(u=='m')v/=1000;else if(u=='mi')v*=1.609344;else if(u=='yd')v*=.0009144;w.km=v}}
  else if(x.startsWith('<WorkoutEvent ')){emVolta=false;if(attr(x,'type')=='HKWorkoutEventTypeLap'&&w.tipo=='natacao'){const t=seg(attr(x,'date'));if(t!=null){let v=F(attr(x,'duration'));if(attr(x,'durationUnit')=='min')v*=60;w.voltas.push({i:t,s:v,est:0,swolf:0});emVolta=true}}}
  else if(x.startsWith('</WorkoutEvent'))emVolta=false;
  else if(x.startsWith('<MetadataEntry')){const k=attr(x,'key'),z=attr(x,'value');if(emVolta){const u=w.voltas.at(-1);if(k=='HKSwimmingStrokeStyle')u.est=lerNum(z);else if(k=='HKSWOLFScore')u.swolf=lerNum(z)}if(k=='HKElevationAscended'||k=='HKLapLength'){let v=lerNum(z);if(z.endsWith('cm'))v/=100;if(k=='HKLapLength')w.piscina=v;else w.sub=v}}
  else if(x.startsWith('<FileReference'))w.gpx=base(attr(x,'path'));
  else if(x.startsWith('</Workout>')){ts.push(w);w=null}};
 const linha=l=>{if(l.length>=1048576)return;const x=l.replace(/^[ \t]+/,'');if(w)return noTreino(x);if(x.startsWith('<Record '))return registo(x);if(!x.startsWith('<Workout '))return;saude=true;const a=seg(attr(x,'startDate')),b=seg(attr(x,'endDate'));if(a==null||b==null)return;
  const tp=attr(x,'workoutActivityType').replace(/^HKWorkoutActivityType/,'');w={tipo:DESP[tp]||'outro:'+tp,ini:a,fim:b,fonte:attr(x,'sourceName'),min:F(attr(x,'duration')),km:0,kcal:0,fcm:0,fcx:0,sub:0,piscina:0,gpx:'',voltas:[]};if(attr(x,'durationUnit')=='s')w.min/=60;const v=F(attr(x,'totalDistance'));if(v>0)w.km=v;if(x.trim().endsWith('/>')){ts.push(w);w=null}};
 const r=(await abre(f,xml)).getReader(),dec=new TextDecoder;let resto='',lidos=0,ant=-1;
 try{for(;;){const {done,value}=await r.read();if(done)break;lidos+=value.length;const t=resto+dec.decode(value,{stream:true});let a=0,b;while((b=t.indexOf('\n',a))>=0){linha(t.slice(a,b));a=b+1}resto=t.slice(a);if(resto.length>1<<22)resto=resto.slice(0,1<<21);const pc=Math.floor(lidos*100/(xml.tam+1));if(pc!=ant)prog(ant=pc)}}catch(e){if(e.nosso)throw e;throw erro(MEIO)}
 if(resto)linha(resto);if(lidos!=xml.tam)throw erro(MEIO);if(!saude)throw erro(NAO);prog(100);
 for(const [d,v] of vfc)por('VFC',d,num(media(v),0));for(const [k,m] of [['SPO2',oxi],['RESP',resp]])for(const [d,v] of m)por(k,d,num(media(v),1));
 for(const [d,m] of passos)por('PASSOS',d,num(Math.max(0,...m.values()),0));for(const t of [...tens.keys()].sort()){const p=tens.get(t);if(p[0]>0&&p[1]>0)por('TENSAO',t,num(p[0],0),num(p[1],0),'')}
 const S=fc.fecha();nado.sort((a,b)=>a.i-b.i);ts.sort((a,b)=>a.ini-b.ini);
 for(let i=0;i<ts.length;i++){const t=ts[i];/* o mesmo treino gravado por duas apps: fica o que tem pulsacao, ou o primeiro */
  if(ts.some((o,j)=>{if(i==j||o.tipo!=t.tipo||o.fim<t.ini||t.fim<o.ini)return false;const a=Math.max(t.ini,o.ini),b=Math.min(t.fim,o.fim);return b-a>(t.fim-t.ini)/2&&((o.fcm>0&&!(t.fcm>0))||((o.fcm>0)==(t.fcm>0)&&j<i))}))continue;
  const a=t.ini,b=t.fim,i0=busca(S.n,k=>S.t[k]>=a),i1=busca(S.n,k=>S.t[k]>b),s={...S,a:i0,b:i1},zn=[0,0,0,0];let soma=0,mx=t.fcx;
  for(let k=i0;k<i1;k++){const v=S.v[k];let dt=(k+1<i1?S.t[k+1]:b)-S.t[k];dt=Math.min(dt,30)/60;zn[v>zn3[2]?3:v>zn3[1]?2:v>=zn3[0]?1:0]+=dt;if(t.fcm==0)mx=Math.max(mx,v);soma+=v}
  let m=t.fcm;if(m==0&&i1-i0>3)m=soma/(i1-i0);const id=lisboa(a);
  por('TREINO',id,t.tipo,num(t.min,2),num(t.km,3),num(t.kcal,0),num(m,0),num(mx,0),num(t.sub,0),num(t.piscina,0),zn.map(z=>num(z,1)).join('/'),t.fonte,lisboa(b));
  const g=t.gpx&&gpx.get(t.gpx);if(g){const q=await lerGPX(f,g,s);if(q){por('PERFIL',id,q[0]);por('TRACADO',id,q[2]);if(q[1])por('PARCIAIS',id,q[1])}}
  else if(t.tipo=='natacao'){let p=parciais(nado,a,b,s);if(p)por('PARCIAIS',id,p);p=piscinas(t.voltas,a,s);if(p)por('PISCINAS',id,p)}}}
function piscinas(v,a,s){return v.filter(x=>x.s>=5).map(x=>`${x.i-a},${fx(x.s,1)},${fx(x.est,0)},${fx(x.swolf>x.s?Math.round(x.swolf-x.s):0,0)},${fx(mediaFC(s,x.i,x.i+Math.trunc(x.s)),0)}`).join('|')}
function parciais(nd,a,b,s){const o=[];let m=0,ini=0;for(const x of nd){if(x.i<a-5||x.i>b)continue;if(!ini)ini=x.i;m+=x.m;if(m>=99){o.push(`${fx((x.f-ini)*100/m,0)}/${fx(mediaFC(s,ini,x.f),0)}`);m=0;ini=x.f}}return o.join('|')}
function hav(a,b,c,d){const r=Math.PI/180,h=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742*Math.asin(Math.sqrt(h))}
async function lerGPX(f,e,s){let t;try{t=await new Response(await abre(f,e)).text()}catch(x){return null}const ps=[];for(const m of t.matchAll(/<trkpt lon="([^"]+)" lat="([^"]+)"><ele>([^<]+)<\/ele><time>([^<]+)<\/time>/g)){const q=Date.parse(m[4]);if(isNaN(q)||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?(Z|[+-]\d\d:\d\d)$/.test(m[4]))continue;const lo=F(m[1]),la=F(m[2]),u=ps.at(-1);ps.push({t:Math.floor(q/1000),km:u?u.km+hav(u.la,u.lo,la,lo):0,alt:F(m[3]),la,lo})}
 const n=ps.length;if(n<20||ps[n-1].km<.3)return null;const al=ps.map((_,i)=>{let q=0,c=0;for(let j=Math.max(0,i-6);j<=Math.min(n-1,i+6);j++){q+=ps[j].alt;c++}return q/c}),tot=ps[n-1].km,ate=k=>busca(n,j=>ps[j].km>=k),o=[],tr=[],pc=[];let i0=0;
 for(let k=1;k<=90;k++){const i=Math.min(ate(tot*k/90),n-1);if(i<=i0)continue;const dt=(ps[i].t-ps[i0].t)/3600,v=dt>0?(ps[i].km-ps[i0].km)/dt:0;o.push(`${fx(ps[i].km,2)},${fx(al[i],0)},${fx(mediaFC(s,ps[i0].t-4,ps[i].t+4),0)},${fx(v,1)}`);i0=i}
 i0=0;for(let k=0;k<=180;k++){const i=Math.min(ate(tot*k/180),n-1);if(k>0&&i<=i0)continue;const j=Math.max(0,i-8),l=Math.min(n-1,i+8),dt=(ps[l].t-ps[j].t)/3600,v=dt>0?(ps[l].km-ps[j].km)/dt:0;tr.push(`${fx(ps[i].la,5)},${fx(ps[i].lo,5)},${fx(al[i],1)},${fx(mediaFC(s,ps[i].t-8,ps[i].t+8),0)},${fx(v,1)},${fx(ps[i].km,2)}`);i0=i}
 i0=0;for(let k=1;;k++){let i=ate(k);const u=i>=n;if(u)i=n-1;const dk=ps[i].km-ps[i0].km;if(dk>.2){let sub=0,ref=al[i0];for(let j=i0;j<=i;j++){if(al[j]>ref+1){sub+=al[j]-ref;ref=al[j]}else if(al[j]<ref)ref=al[j]}pc.push(`${ps[i].t-ps[i0].t}/${fx(mediaFC(s,ps[i0].t,ps[i].t),0)}/${fx(sub,0)}/${fx(dk,2)}`)}if(u)break;i0=i}
 return [o.join('|'),pc.join('|'),tr.join('|')]}
/* em bocados, para o ecra poder ir mostrando o que ja se leu */
if(typeof importScripts=='function')onmessage=async e=>{let l=[];try{if(typeof DecompressionStream=='undefined')throw erro('Este iPhone precisa de uma versão mais recente do iOS para ler a exportação.');await importar(e.data.f,e.data.zonas,(...a)=>{l.push(a);if(l.length>4000){postMessage({l});l=[]}},p=>postMessage({p}));postMessage({l,fim:1})}catch(x){postMessage({erro:x.nosso?x.message:'Não consegui ler esse ficheiro.'})}};
if(typeof module!='undefined')module.exports={importar,indice,lisboa};
