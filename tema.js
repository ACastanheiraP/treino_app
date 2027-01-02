'use strict';
/* A cor escolhida, antes do primeiro desenho: sem isto, o tema claro abria com um clarao escuro. A base de dados continua a mandar. */
try{document.documentElement.dataset.cor=localStorage.cor||'petroleo'}catch(e){}
const lembraCor=c=>{try{localStorage.cor=c}catch(e){}};
