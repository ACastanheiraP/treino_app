'use strict';
/* Nome de ficheiro para um treino. Serve o iPhone, o iCloud e o Windows: o mais exigente e o Windows. */
function limpaNome(n){let s=String(n??'').normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,' ').replace(/[<>:"/\\|?*]+/g,' ').replace(/\s+/g,' ').trim().replace(/^\.+/,'');
 s=[...s].slice(0,80).join('').replace(/[. ]+$/,'').trim();if(/^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])(\..*)?$/i.test(s))s='Treino '+s;return s||'Treino'}
/* Dois treinos nunca podem dar o mesmo ficheiro. O Windows e o iCloud nao distinguem maiusculas. */
function nomesFicheiros(nomes,ocupados=[]){const u=new Set(ocupados.map(a=>a.toLowerCase()));return nomes.map(n=>{const b=limpaNome(n);let f=b+'.txt';for(let i=2;u.has(f.toLowerCase());i++)f=`${b} (${i}).txt`;u.add(f.toLowerCase());return f})}
