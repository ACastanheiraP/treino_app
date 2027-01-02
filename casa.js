'use strict';
/* Forca em casa: movimentos que se fazem sem maquinas, e qual o boneco de cada exercicio.
   Junta-se aos movimentos de bonecos.js. O app.py leva este ficheiro e o dados.js para a app do telemovel. */
(()=>{const X=window.X||={},XP=window.XP||{},li=(a,b,t)=>a+(b-a)*t,sn=a=>Math.sin(a*Math.PI/180),cs=a=>Math.cos(a*Math.PI/180),sv=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)},CH=-3.06,TOR=CH+.26,nada=()=>{};
if(!X.agachamento)return;
const br=(ab,fl,l=1.80)=>[.62+sn(ab)*l,1.70-cs(ab)*cs(fl)*l,-.14+cs(ab)*sn(fl)*l];
const DEPE={pos:[0,.05,-.06],pe:[.34,TOR,-.17],pes:0,abre:6,maoCorpo:1,mao:br(8,4),cotovelo:[.2,0,-1],palma:90};
/* mochila as costas (O[2] e o torax) ou nas maos */
const V3=(O,a)=>{const v=O.pega(1).clone();v.set(...a);return O[2].ap(v)};
const costas=(T,O,t,P)=>{const c=V3(O,[0,1.28,-.72]);T.caixa([c.x,c.y,c.z],[.78,1.05,.42],(P.bacia||0)+(P.lomb||0)+(P.torax||0),'h')};
const maos=(dy=-.55,dz=0)=>(T,O)=>{const m=O.pega(1).clone().add(O.pega(-1)).multiplyScalar(.5);T.caixa([m.x,m.y+dy,m.z+dz],[.70,.92,.42],0,'h')};
const junto=(b,x,eq,v)=>({...X[b],v:{...X[b].v,...v},pose:t=>{const P=X[b].pose(t);return {...P,mao:[x,P.mao[1],P.mao[2]]}},eq});
const garrafas=(T,O)=>{for(const s of [1,-1]){const c=O.pega(s),d=c.clone().set(1,0,0).applyQuaternion(O[7+(s>0?0:8)].q);T.pega(c.clone().addScaledVector(d,-.28),c.clone().addScaledVector(d,.28),.1)}};
/* mesmo movimento, outro peso. As maos vao para as alcas da mochila */
const alcas={mao:[.44,1.28,.34],maoCorpo:1,cotovelo:[.35,-1,-.15],palma:120,dedos:70};
const com=(b,eq,o={})=>({...X[b],pose:t=>({...X[b].pose(t),...o}),eq:(T,O,t,P)=>eq(T,O,t,P)});
const mais=(b,eq,o)=>({...com(b,eq,o),eq:(T,O,t,P)=>{X[b].eq?.({...T,barra:nada,halter:nada},O,t,P);eq(T,O,t,P)}});
const troca=P=>{const o={};for(const k in P)o[/E$/.test(k)?k.slice(0,-1)+'D':/D$/.test(k)?k.slice(0,-1)+'E':k]=P[k];return o};
const N={
/* movimentos que o plano ja usava */
cadeira:XP.agacha,degrau:XP.calc,ponte1:XP.ponte,remMochila:XP.remada,pike:XP.pike,rotElast:XP.rext,
/* com mochila ou garrafas */
mochAg:com('agachamento',costas,alcas),mochAf:com('afundo',costas,alcas),mochBul:mais('bulgaro',costas,alcas),mochStep:mais('step',costas,alcas),mochGem:{...mais('gemeosP',costas,alcas),v:{az:128,z:3.85,c:[0,.05,0]}},
mochRom:junto('romeno',.42,maos(-.45,.08),{az:58}),mochPress:junto('ombrosB',.46,maos(.12,.1),{z:4.3}),mochBic:junto('curl',.42,maos(-.3,.18)),mochTri:junto('frances',.24,maos(-.1,-.12)),
mochHip:mais('hip',(T,O,t,P)=>{const c=O.pega(1).clone().set(0,.12,.52).sub(O[0].p0).applyQuaternion(O[0].q).add(O[0].p1);T.caixa([c.x,c.y,c.z],[.95,.66,.42],P.bacia||0,'h')}),
mochFlex:{...X.flexoes,eq:costas},garLat:com('lateral',garrafas),garFront:com('frontal',garrafas),
/* so com o corpo */
pistola:{p:['quadriceps'],s:['gluteos','posteriores'],v:{az:64,z:3.5,c:[0,-.4,.2]},pose:t=>({pos:[.16*t,.02-1.50*t,-.06-.72*t],bacia:li(3,42,t),torax:4*t,cab:-26*t,peE:[.26,TOR,-.17],pesE:0,joelhoE:[.15,.1,1],peD:[.28,li(TOR+.35,TOR+.72,t),li(.55,1.95,t)],pesD:null,pontaD:0,joelhoD:[0,1,.3],mao:[.34,li(.5,2.35,t),li(.9,1.45,t)],maoCorpo:1,cotovelo:[.4,-1,-.2],palma:180,dedos:12}),eq:nada},
pontaPe:{p:['gemeos'],s:[],v:{az:58,z:3.5,c:[0,-.3,0]},pose:t=>({pos:[0,-.10,-.02],bacia:-3,pe:[.26,TOR,.42],pes:li(0,-30,t),joelho:[0,0,1],mao:br(7,2),maoCorpo:1,cotovelo:[.2,0,-1],palma:90,dedos:20}),eq:T=>T.caixa([0,-.5,-.62],[2.4,5.1,.14])},
corda:{seq:1,p:['gemeos'],s:['quadriceps','ombros'],v:{az:34,z:3.7,c:[0,.05,0]},pose:u=>{const k=(u*5)%1,h=.34*Math.sin(Math.PI*k);return {pos:[0,-.06+h,-.06],bacia:3,pe:[.20,TOR+.14+h,-.17],pes:24+14*h,joelho:[.05,0,1],mao:[1.28,.42,.30],maoCorpo:1,cotovelo:[.3,-.3,-1],palma:120,corda:k}},eq:(T,O,t,P)=>{const a=O.pega(1),b=O.pega(-1),w=P.corda*2*Math.PI-Math.PI/2,r=2.75,c=[];for(let i=0;i<=14;i++){const f=i/14,q=a.clone().lerp(b,f),s=Math.sin(Math.PI*f)**.6;q.y+=-Math.cos(w-Math.PI/2)*r*s*(-Math.cos(w-Math.PI/2)>0?1.02:1);q.z+=Math.sin(w-Math.PI/2)*r*s;c.push(q)}for(let i=0;i<14;i++)T.pega(c[i],c[i+1],.022)}},
polichinelo:{seq:1,p:['gemeos'],s:['ombros','quadriceps','adutores'],v:{az:14,z:3.9,c:[0,.35,0]},pose:u=>{const k=(u*3)%1,a=.5-.5*Math.cos(2*Math.PI*k),h=.16*Math.abs(Math.sin(2*Math.PI*k));return {pos:[0,.02-.16*a+h,-.06],pe:[li(.20,.98,a),TOR+.08+h,-.17],pes:14,abre:10*a,joelho:[.2,0,1],mao:br(li(10,164,a),4,1.72),maoCorpo:1,cotovelo:[.3,-.2,-1],palma:li(90,0,a),dedos:10}},eq:nada},
joelhoAlto:{seq:1,p:['quadriceps'],s:['abdominais','gemeos'],v:{az:60,z:3.6,c:[0,-.05,.1]},pose:u=>{const k=(u*3)%1,f=k<.5,b=Math.sin((f?k*2:k*2-1)*Math.PI),P={pos:[0,.03+.06*b,-.06],bacia:2,cab:0,peE:[.24,li(TOR,TOR+1.42,b),li(-.17,.55,b)],pesE:li(0,18,b),peD:[.24,TOR,-.17],pesD:0,joelho:[.05,.5,1],maoE:[.66,li(.55,.50,b),li(.45,-.55,b)],maoD:[.66,li(.55,1.30,b),li(.45,1.05,b)],maoCorpo:1,cotovelo:[.15,-.5,-1],palma:90,dedos:80};return f?P:troca(P)},eq:nada},
burpee:{seq:1,p:['abdominais'],s:['peito','quadriceps','triceps'],v:{az:66,z:3.9,c:[0,-.6,.2]},pose:u=>{
  const K=[[0,{y:.05,z:-.06,b:2,fz:-.17,fy:TOR,p:0,mx:.85,my:-.05,mz:.05,c:0}],[.18,{y:-1.72,z:-.55,b:78,fz:-.35,fy:TOR+.10,p:24,mx:.55,my:CH+.18,mz:.95,c:-20}],[.32,{y:CH+.42+cs(70)*2.86,z:-2.2+sn(70)*2.86,b:70,fz:-2.2,fy:CH+.42,p:42,mx:.72,my:CH+.16,mz:1.72,c:-14}],[.46,{y:CH+.42+cs(84)*2.86,z:-2.2+sn(84)*2.86,b:84,fz:-2.2,fy:CH+.42,p:56,mx:.86,my:CH+.16,mz:1.72,c:-14}],[.58,{y:CH+.42+cs(70)*2.86,z:-2.2+sn(70)*2.86,b:70,fz:-2.2,fy:CH+.42,p:42,mx:.72,my:CH+.16,mz:1.72,c:-14}],[.72,{y:-1.72,z:-.55,b:78,fz:-.35,fy:TOR+.10,p:24,mx:.55,my:CH+.18,mz:.95,c:-20}],[.88,{y:.55,z:-.06,b:0,fz:-.17,fy:TOR+.55,p:44,mx:.72,my:3.9,mz:.1,c:-6}],[1,{y:.05,z:-.06,b:2,fz:-.17,fy:TOR,p:0,mx:.85,my:-.05,mz:.05,c:0}]];
  let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const a=K[i],b=K[i+1],q=sv((u-a[0])/(b[0]-a[0])),v=k=>li(a[1][k],b[1][k],q),fr=i>=1&&i<=4;
  return {pos:[0,v('y'),v('z')],bacia:v('b'),cab:v('c'),pe:[.28,v('fy'),v('fz')],pes:v('p'),joelho:[.12,-.1,1],mao:[v('mx'),v('my'),v('mz')],cotovelo:fr?[.7,.3,-.8]:[.6,.1,-1],palma:180,punho:fr?-70:i==0?-70*q:i==5?-70*(1-q):0,dedos:5}},eq:nada},
urso:{seq:1,p:['abdominais'],s:['ombros','quadriceps'],v:{az:-64,z:3.1,c:[0,-1.5,-.1]},pose:u=>{const f=u<.5,b=Math.sin((f?u*2:u*2-1)*Math.PI),P={pos:[0,CH+1.95,-.50],bacia:94,cab:-20,peE:[.30,li(CH+.46,CH+.74,b),li(-1.72,-1.30,b)],pesE:58,peD:[.30,CH+.46,-1.72],pesD:58,joelho:[.05,-.2,1],maoE:[.62,CH+.18,1.05],maoD:[.62,li(CH+.18,CH+.5,b),li(1.05,1.35,b)],cotovelo:[.3,0,-1],palma:180,punhoE:-70,punhoD:li(-70,-30,b),dedos:5};return f?P:troca(P)},eq:nada},
aduz:{p:['adutores'],s:[],v:{az:18,z:3.3,c:[.3,-1.7,.1]},pose:t=>({pos:[-.1,CH+.60,0],lado:-90,peE:[-2.90,li(CH+.26,CH+1.02,t),.16],pesE:null,joelhoE:[0,.05,1],peD:[-1.05,CH+.34,1.02],pesD:null,joelhoD:[0,1.2,.7],ponta:0,maoE:[2.75,CH+.2,.25],maoD:[1.05,CH+.2,1.15],cotoveloE:[0,-1,.6],cotoveloD:[0,1,.3],palma:90,dedos:10}),eq:nada},
ipsilon:{esconde:['trapezio'],p:['trapezio','ombros'],s:['lombar'],v:{az:126,el:22,z:3.3,c:[0,-2.0,.4]},pose:t=>({pos:[0,CH+.36,-.1],bacia:90,torax:-5*t,cab:-4,pe:[.26,CH+.26,-2.85],pes:null,ponta:32,joelho:[0,-.3,1],mao:[1.42,CH+li(.18,.98,t),2.95],cotovelo:[1,.2,0],palma:90,dedos:10}),eq:nada},
desliza:{p:['posteriores'],s:['gluteos'],v:{az:62,z:3.0,c:[0,-1.85,.4]},pose:t=>{const a=li(-112,-121,t),L=1.55,y=CH+.36+L*Math.max(0,-cs(a));return {pos:[0,y,-1.55-sn(a)*L],bacia:a,torax:li(14,20,t)*.6,cab:12,pe:[.30,CH+.24,li(2.62,1.35,t)],pes:li(-50,-8,t),joelho:[.05,1,.3],mao:[.95,CH+.16,-.25],cotovelo:[1,0,0],palma:180,dedos:8}},eq:(T,O,t)=>T.caixa([0,CH+.04,li(2.66,1.45,t)],[1.25,.07,.62],0,'h')},
pino:{p:['ombros'],s:['triceps','trapezio'],v:{az:52,z:4.5,c:[0,.55,0]},pose:t=>{const y=CH+li(4.02,3.18,t);return {pos:[0,y,-.02],bacia:180,cab:li(-10,-26,t),pe:[.24,y+2.84,-.42],pes:null,ponta:30,joelho:[0,0,-1],mao:[.82,CH+.16,.14],cotovelo:[.9,.2,.5],palma:0,punho:72,dedos:5}},eq:T=>T.caixa([0,-.1,-.80],[2.6,5.9,.14])},
copenhaga:{p:['adutores'],s:['obliquos'],v:{az:14,z:3.5,c:[-.5,-1.35,0]},pose:t=>{const u=.08*Math.sin(t*Math.PI);return {pos:[-.1,CH+1.28+u,0],lado:-84,peE:[-2.55,CH+.62,.20],peD:[2.90,CH+1.62,-.05],pes:null,ponta:0,joelhoE:[0,.05,1],joelhoD:[0,.05,1],maoE:[1.66,CH+.22,1.02],maoD:[.05,CH+1.95+u,.12],cotoveloE:[0,-1,-.1],cotoveloD:[0,1,-.4],palma:90,dedosD:20}},eq:T=>T.caixa([-2.75,CH+.66,0],[.9,1.32,1.1])},
sissy:{p:['quadriceps'],s:[],v:{az:64,z:3.5,c:[0,-.3,.1]},pose:t=>({pos:[0,li(.02,-1.02,t),li(-.06,-.10,t)],bacia:li(0,-36,t),cab:li(0,16,t),pe:[.28,TOR+.24*t,li(-.17,-.42,t)],pes:44*t,abre:4,joelho:[.05,0,1],mao:[.44,1.35,.55],maoCorpo:1,cotovelo:[.6,-1,0],palma:150,dedos:20}),eq:nada},
toalha:{p:['costas'],s:['biceps','trapezio'],v:{az:118,z:3.5,c:[0,-.3,.5]},pose:t=>({pos:[0,-.22,li(-1.15,-.45,t)],bacia:li(-22,-10,t),cab:li(14,4,t),pe:[.32,TOR,.55],pes:0,joelho:[.1,.2,1],mao:[.34,.95,li(1.28,.92,t)],cotovelo:[.35,-.5,-1],palma:90,dedos:90}),eq:(T,O)=>{T.caixa([0,-.2,1.75],[.16,5.7,1.1]);for(const s of [1,-1])T.pega(O.pega(s),O.pega(s).clone().set(.08*s,.95,1.42),.05)}}
};
for(const k in N)if(N[k])X[k]=N[k];
/* correr, pedalar e nadar: o boneco do treino do dia, no ecra de abertura do telemovel. Ele olha para +z.
   Cada volta passa por posicoes-chave, com passagem suave entre elas */
{const TAU=Math.PI*2,CH=TOR-.26,LAD=[['E',0],['D',.5]],volta=(K,u)=>{const n=K.length,f=((u%1)+1)%1*n,i=Math.floor(f),t=f-i,p=j=>K[(i+j+n)%n];return K[0].map((_,c)=>{const a=p(-1)[c],b=p(0)[c],d=p(1)[c],e=p(2)[c];return .5*(2*b+(d-a)*t+(2*a-5*b+4*d-e)*t*t+(3*b-a-3*d+e)*t*t*t)})};
/* passada: altura e avanco do tornozelo, e inclinacao do pe. Assenta a frente, empurra atras, sobe o calcanhar, leva o joelho a frente */
const PAS=[[.03,.62,-10],[0,.16,0],[.02,-.36,10],[.24,-.92,48],[.98,-1.38,84],[1.44,-.86,70],[1.10,.16,26],[.44,.80,-6]];
X.correr={seq:1,p:['quadriceps','gemeos'],s:['gluteos','posteriores'],v:{az:66,z:3.45,c:[0,-.3,0]},pose:t=>{const u=t*7,o={pos:[0,-.10-.08*Math.cos((u-.12)*TAU*2),-.06],bacia:10,torax:-2,cab:-7,vira:-11*Math.cos((u-.04)*TAU),joelho:[.04,.25,1],maoCorpo:1,cotovelo:[.22,-.5,-1],palma:90,dedos:85};
 for(const [l,d] of LAD){const [y,z,p]=volta(PAS,u+d),b=.5-.5*Math.cos((u+d-.04)*TAU);o['pe'+l]=[.17,TOR+y,z];o['pes'+l]=p;o['mao'+l]=[li(.80,.40,b),li(.36,1.30,b),li(-.66,1.02,b)]}return o},eq:nada};
let quadroE;
X.pedalar={seq:1,p:['quadriceps'],s:['gluteos','gemeos','posteriores'],v:{az:74,z:3.7,c:[0,-.95,.55]},pose:t=>{const u=t*7,o={pos:[.015*Math.sin(u*TAU),.10,-.35],bacia:40,torax:12,cab:-42,vira:3*Math.sin(u*TAU),incl:1.5*Math.sin(u*TAU),mao:[.42,.0,1.98],cotovelo:[.55,-.8,-.5],joelho:[.02,.35,1],palma:70,dedos:85,punho:0,fase:u};
 for(const [l,d] of LAD){const a=(u+d)*TAU;o['pe'+l]=[.22,-2.02+.42*Math.cos(a),.08+.42*Math.sin(a)];o['pes'+l]=10-14*Math.cos(a+.9)}return o},
 eq:(T,O,t,P)=>{const base=O.pega(1),V=p=>base.clone().set(...p),claro=/papel|lilas/.test(document.documentElement.dataset.cor||''),R=1.12,y=CH+R,B=[0,-2.28,.28],D=[0,-.42,1.72],F=[0,y,2.5],A=[0,y,-1.45],J=[0,-.62,-.53];
  const g=(a,b,r=.035)=>{const o=T.pega(V(a),V(b),r);if(claro&&o){if(!quadroE){quadroE=o.material.clone();quadroE.uniforms.c.value.set('#35606f')}o.material=quadroE}},roda=(c,q,r=R,x=0)=>[x,c[1]+r*Math.sin(q),c[2]+r*Math.cos(q)],aro=(c,r,n,e,x=0)=>{for(let i=0;i<n;i++)g(roda(c,i/n*TAU,r,x),roda(c,(i+1)/n*TAU,r,x),e)};
  for(const c of [A,F]){aro(c,R,30,.045);for(let i=0;i<10;i++)g(c,roda(c,i/10*TAU-P.fase*TAU/5*3),claro?.012:.008);g([-.12,c[1],c[2]],[.12,c[1],c[2]],.06)}
  /* quadro, forquetas aos pares, guiador de estrada e selim */
  g(B,[0,-.30,-.62],.04);g(B,[0,-.72,1.8],.045);g(J,D,.04);for(const x of [-.1,.1]){g([x,B[1],B[2]],[x,A[1],A[2]],.022);g([x*.5,J[1],J[2]],[x,A[1],A[2]],.02);g([x,-.62,1.79],[x,F[1],F[2]],.03)}g([0,-.72,1.8],[0,-.08,1.62],.045);g([0,-.08,1.62],[0,-.08,1.90],.035);g([-.42,-.08,1.90],[.42,-.08,1.90],.032);
  for(const x of [-.42,.42]){const C=[[-.08,1.90],[-.08,2.10],[-.20,2.22],[-.40,2.16],[-.46,1.96]];for(let i=0;i<4;i++)g([x,...C[i]],[x,...C[i+1]],.032)}
  T.caixa([0,-.23,-.62],[.34,.09,.36]);T.caixa([0,-.24,-.28],[.13,.08,.42]);
  /* pedaleira, corrente e pedais */
  aro(B,.20,14,.018,.13);g([.13,B[1]+.20,B[2]],[.13,A[1]+.09,A[2]],.011);g([.13,B[1]-.20,B[2]],[.13,A[1]-.09,A[2]],.011);
  for(const [l,d] of LAD){const a=(P.fase+d)*TAU,x=l=='E'?.15:-.15,k=[x,B[1]+.42*Math.cos(a),B[2]+.42*Math.sin(a)];g([x,B[1],B[2]],k,.032);g(k,[x*2.2,k[1],k[2]],.05)}}};
/* bracada de crawl, [afastamento, altura, avanco] da mao: entra a frente, estica, agarra a agua, puxa por baixo, empurra ate a coxa, sai e volta por cima com o cotovelo alto */
const AG=-1.62,BRA=[[.50,-.10,3.10],[.50,-.24,3.16],[.56,-.72,2.86],[.46,-1.16,2.10],[.40,-1.14,1.18],[.56,-.76,.24],[.82,.02,-.30],[1.06,.52,.62],[.84,.44,2.10]].map(([x,y,z])=>[x,AG+y,z]);
X.nadar={seq:1,p:['costas','ombros'],s:['triceps','peito'],v:{az:62,el:14,z:3.05,c:[0,-1.75,.05]},pose:t=>{const u=t*3,o={pos:[0,AG-.10,-.35],bacia:89,torax:-3,cab:-12,vira:30*Math.cos((u-.02)*TAU),palma:170,dedos:4,pes:null,ponta:26};
 for(const [l,d] of LAD){const k=((u+d)%1+1)%1,acima=Math.max(0,Math.sin((k-.62)/.38*Math.PI))*(k>.62?1:0),f=(u*3+d)*TAU;o['mao'+l]=volta(BRA,u+d);o['cotovelo'+l]=[li(.75,.55,acima),li(.55,1,acima),li(.35,-.1,acima)];o['pe'+l]=[.17,AG-.10+.30*Math.sin(f),-3.12+.05*Math.cos(f)];o['joelho'+l]=[.02,-1,.1]}return o},eq:nada}}
})();
/* o movimento de um exercicio da lista, com o musculo principal dele. Sem movimento proprio, o corpo parado com o musculo aceso */
window.movEx=f=>{let x=f.a&&window.X?.[f.a];if(!x){const b={...(window.X?.corpoF||{}),p:[f.m],s:[]};if(['gluteos','posteriores','gemeos','costas','trapezio','lombar','triceps'].includes(f.m)&&b.v)b.v={...b.v,az:148};return b}if(f.q&&x.eq&&(f.t!='k'||/haltere|kettlebell/i.test(f.n))){const eq=x.eq,c=f.t!='k';x={...x,eq:(T,...a)=>eq({...T,barra:c?()=>{}:p=>T.halter(p,[1,0,0],.26),halter:c?()=>{}:T.halter},...a)}}return x.p.includes(f.m)?x:{...x,p:[f.m],s:[...new Set([...x.p,...x.s])].filter(m=>m!=f.m)}};
