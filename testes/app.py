"""Testa a app num browser verdadeiro, em tamanho de iPhone, com dados inventados.

    python testes/app.py <motus-teste.exe> [dados|ecras|ginasio] [--imagens pasta]

Precisa do repositorio do painel ao lado (dados inventados e comparacao). Sem parte escolhida corre as tres ao mesmo tempo.
A folha de partilha do iPhone nao existe aqui: e trocada por uma que grava numa pasta temporaria, como o Atalho.
"""
import datetime, functools, http.server, json, os, pathlib, re, subprocess, sys, tempfile, threading, time, urllib.parse, urllib.request
from playwright.sync_api import sync_playwright
RAIZ = pathlib.Path(__file__).resolve().parent.parent; PAINEL = RAIZ.parent/'motus'; EXE = sys.argv[1]
IMG = sys.argv[sys.argv.index('--imagens')+1] if '--imagens' in sys.argv else None
PARTES = ['dados', 'ecras', 'ginasio', 'calendario', 'instala']; parte = next((a for a in sys.argv[2:] if a in PARTES), None)
if not parte:
    ps = [(q, subprocess.Popen([sys.executable, __file__, EXE, q, *(['--imagens', IMG] if IMG else [])], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding='utf-8', env={**os.environ, 'PYTHONIOENCODING': 'utf-8'})) for q in PARTES]
    for q, p in ps: print('==', q); print(p.communicate()[0].strip())
    sys.exit(any(p.returncode for _, p in ps))
sys.path.insert(0, str(PAINEL/'testes')); import exemplo, exportacao
falhas = []
def ok(c, t):
    print('ok   ' if c else 'FALHA', t, flush=True); c or falhas.append(t)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    lento = False; falha = ''; troca = None
    def do_GET(self):
        f = self.path.split('?')[0].lstrip('/')
        if self.falha and f == self.falha: return self.send_error(503)
        if self.troca and f == 'sw.js':
            b = (RAIZ/f).read_text(encoding='utf-8').replace(*self.troca).encode(); self.send_response(200); self.send_header('Content-Type', 'text/javascript'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b); return
        super().do_GET()
    def copyfile(self, a, b):
        try:
            if self.lento and self.path == '/bonecos.js':
                while (x := a.read(160000)): b.write(x); b.flush(); time.sleep(.12)
            else: super().copyfile(a, b)
        except ConnectionError: pass  # a pagina foi recarregada a meio
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(RAIZ))); threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{srv.server_port}/'
PARTILHA = """window.modo='grava';window.partilhas=[];navigator.canShare=d=>!!d.files&&d.files.every(f=>f instanceof File);
navigator.share=async d=>{if(!navigator.userActivation.isActive)throw new DOMException('','NotAllowedError');window.partilhas.push(Object.keys(d).join());if(window.modo=='cancela')throw new DOMException('','AbortError');
for(const f of d.files)await window.grava(f.name,[...new Uint8Array(await f.arrayBuffer())].reduce((a,b)=>a+String.fromCharCode(b),''))};"""
HOJE = datetime.date.today(); erros = []; fora = []
with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
    T = pathlib.Path(tmp); pasta = T/'icloud'; pasta.mkdir()
    try: b = p.chromium.launch(channel='msedge')
    except Exception: b = p.chromium.launch(channel='chrome')
    def telefone(w=390, h=844):
        c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True, reduced_motion='reduce'); g = c.new_page(); g.set_default_timeout(6000)
        g.on('pageerror', lambda e: erros.append(str(e))); g.on('console', lambda m: erros.append(m.text) if m.type == 'error' else None); g.on('request', lambda r: None if r.url.startswith((URL, 'data:', 'blob:')) else fora.append(r.url))
        g.expose_function('grava', lambda n, t: (pasta/n).write_bytes(t.encode('latin-1')) and None); g.add_init_script(PARTILHA); g.goto(URL, timeout=30000)
        try: g.wait_for_selector("#nv button", timeout=20000)
        except Exception: print('FALHA a app nao arranca:', ' | '.join(erros) or g.inner_text('body')[:300], flush=True); os._exit(1)
        g.click('[data-mv=fechaP]', timeout=30000)  # a app acabou de se descarregar
        return g
    def foto(g, n, tudo=False):
        if IMG: g.wait_for_timeout(700); g.screenshot(path=os.path.join(IMG, n+'.png'), full_page=tudo)
    aba = lambda g, a: (g.click(f'[data-aba1={a}]'), g.wait_for_timeout(250))
    gav = lambda g: g.inner_text('#movel')
    def espera(g, t): g.wait_for_function('t=>document.querySelector("#movel").innerText.includes(t)', arg=t, timeout=60000)
    def abre_gaveta(g): g.evaluate("$('#gav').open||document.querySelector('#tm [data-mv=copia]').click()"); g.wait_for_selector('#gav[open]')
    def carrega(g, f, junta=True):
        abre_gaveta(g); g.set_input_files('#fbase', str(f)); espera(g, 'Nada se apaga'); t = gav(g)
        if junta: g.click('[data-mv=junta]'); espera(g, 'Trazer para a app')
        else: g.click('[data-mv=nao]')
        return t
    def guarda(g): abre_gaveta(g); g.wait_for_function('()=>pac&&pac.v==nver'); g.click('#movel [data-mv=guardar]'); g.wait_for_function('()=>!ocup'); g.wait_for_timeout(150)
    fecha = lambda g: g.evaluate("$('#gav').close()")
    def painel(f, porta):
        """abre o ficheiro no programa do computador e devolve o que ele mostra"""
        s = subprocess.Popen([EXE, '-teste', '-porta', porta, '-escolher', str(f)], cwd=tmp); U = f'http://127.0.0.1:{porta}'; le = lambda u: json.load(urllib.request.urlopen(U+u))
        try:
            for _ in range(80):
                try: le('/api/estado'); break
                except OSError: time.sleep(.1)
            urllib.request.urlopen(urllib.request.Request(U+'/api/abrir', b'', {'Origin': U})).read()
            while le('/api/estado')['ocupado']: time.sleep(.1)
            return le('/api/dados')
        finally: s.kill(); s.wait()
    linhas = exemplo.gerar(HOJE); base = T/'base_dados.txt'; base.write_text('\r\n'.join(linhas+['FUTURO;2027-01-01 10:00;coisa nova;1'])+'\r\n', encoding='utf-8-sig', newline='')

    if parte == 'dados':
        g = telefone(); t = carrega(g, base); ok('registos novos' in t and '2 treinos programados' in t and '11 treinos de força' in t, 'resumo antes de juntar: '+' | '.join(t.split('\n')[1:4]))
        ok('Tudo guardado' in gav(g), 'o que veio da base de dados nao fica por guardar')
        D = painel(base, '47861'); J = g.evaluate("api('/api/dados')")
        for k in D: ok(D[k] == J[k], 'igual ao painel: '+k) if D[k] != J[k] or k in ('treinos', 'ginasio', 'planos', 'metas') else None
        t = carrega(g, base, False); ok('Não há nada novo' in t and 'diferente' not in t, 'carregar outra vez nao acrescenta nada')
        # exportacao da app Saude, com o mesmo resultado do painel
        z = T/'e.zip'; exportacao.gerar(z); G = T/'go'; (G/'Base de dados').mkdir(parents=True); (G/'Base de dados'/'base_dados.txt').write_bytes(base.read_bytes()); subprocess.run([EXE, '-dir', str(G), '-importar', str(z)], capture_output=True)
        n0 = g.evaluate('DB.recs.size'); abre_gaveta(g); g.set_input_files('#fzip', str(z)); espera(g, 'Não se repetem'); t = gav(g); ok(g.evaluate('DB.recs.size') == n0, 'nada muda antes do sim'); foto(g, 'app_importar'); g.click('[data-mv=juntaS]'); espera(g, 'Trazer para a app'); ok('registos novos' in t, 'importa a exportacao: '+' | '.join(t.split('\n')[1:3]))
        so = lambda t: sorted(l for l in t.lstrip('\ufeff').splitlines() if l and l[0] != '#' and l.split(';')[0] not in ('PLANO', 'GINASIO', 'EXERCICIO', 'SESSAO')); A = so(g.evaluate("Base.escrever({...DB,gin:[]})")); B = so((G/'Base de dados'/'base_dados.txt').read_text(encoding='utf-8'))
        ok(A == B, f'a mesma base de dados do painel depois de importar ({len(A)} linhas)'+('' if A == B else f' so na app {sorted(set(A)-set(B))[:3]} so no painel {sorted(set(B)-set(A))[:3]}'[:700]))
        g.set_input_files('#fzip', str(z)); espera(g, 'Não se repetem'); ok('Não há nada novo' in gav(g), 'importar outra vez acrescenta zero'); g.click('[data-mv=nao]')
        mau = T/'mau.zip'; mau.write_bytes(z.read_bytes()[:-3000]); g.set_input_files('#fzip', str(mau)); espera(g, 'Não alterei nada'); ok(True, 'recusa um .zip cortado'); g.click('[data-mv=nao]')
        mau = T/'mau.txt'; mau.write_text('compras; leite\n'); g.set_input_files('#fbase', str(mau)); espera(g, 'Não alterei nada'); ok(True, 'recusa um ficheiro que nao e do Motus'); g.click('[data-mv=nao]')
        # guardar
        g.evaluate("modo='cancela'"); guarda(g); ok('por guardar' in gav(g) and not list(pasta.iterdir()), 'cancelar a partilha nao conta como copia'); g.evaluate("modo='grava'"); guarda(g)
        ok({f.name for f in pasta.iterdir()} == {'base_dados.txt', 'Inferiores.txt', 'Superiores.txt'}, 'guarda a base de dados e um TXT por treino'); ok('Tudo guardado' in gav(g) and 'hoje' in gav(g), 'mostra a ultima copia'); ok(g.evaluate('partilhas.every(k=>k=="files")'), 'a partilha leva so ficheiros')
        ok('FUTURO;2027-01-01 10:00;coisa nova;1' in (pasta/'base_dados.txt').read_text(encoding='utf-8'), 'conserva as linhas que nao conhece')
        D = painel(pasta/'base_dados.txt', '47861'); J = g.evaluate("api('/api/dados')"); ok(D == J, 'o painel le a copia e mostra exatamente o mesmo')
        # telemovel novo
        antes = g.evaluate("Base.escrever({...DB,gin:Gin.linhas()})"); n = telefone(); carrega(n, pasta/'base_dados.txt'); ok(n.evaluate("Base.escrever({...DB,gin:Gin.linhas()})") == antes, 'num telemovel novo fica tudo igual, letra a letra'); ok('Tudo guardado' in gav(n), 'e nada fica por guardar')
        n.reload(); n.wait_for_selector('#nv button'); ok(n.evaluate("Base.escrever({...DB,gin:Gin.linhas()})") == antes, 'mantem-se depois de fechar e abrir')
        # registos
        fecha(n); aba(n, 'corpo'); n.click('[data-g=registar]'); n.fill('[name=peso]', '73,4'); n.fill('[name=sistolica]', '121'); n.click('#registar .p'); n.wait_for_function("()=>$('#fm').textContent"); ok('dois valores' in n.inner_text('#fm'), 'a tensao precisa dos dois valores')
        n.fill('[name=diastolica]', '78'); n.click('#registar .p'); n.wait_for_function("()=>$('#fm').textContent.includes('guardado')"); ok(n.evaluate("B.peso.some(a=>a[1]==73.4)") and n.evaluate("porGuardar().o") >= 2, 'regista o peso e a tensao'); fecha(n)
        n.click('[data-mv=metas]'); ok(n.input_value('#metas [name=peso]') == '74', 'as metas vem da base de dados'); n.fill('#metas [name=peso]', '72,5'); n.click('#metas .p'); n.wait_for_function("()=>!$('#gav').open"); ok(n.evaluate("meta('peso')") == 72.5, 'mudar uma meta')
        n.reload(); n.wait_for_selector('#nv button'); ok(n.evaluate("meta('peso')") == 72.5 and n.evaluate("B.peso.some(a=>a[1]==73.4)"), 'fica gravado'); t = carrega(n, pasta/'base_dados.txt', False); ok('1 diferente' in t and 'Não há nada novo' in t, 'a base antiga nao apaga o que o telemovel tem')

    if parte == 'ecras':
        g = telefone(); g.wait_for_function('()=>document.querySelector("#cv").dataset.ok', timeout=30000); ok('Falta a tua base de dados' in g.inner_text('#hj2') and g.locator('.cap [data-mv=base]').count() == 1, 'instala-se vazia e diz o que fazer'); foto(g, 'app_vazia')
        # o ecra de abertura: o que fica em cima em cada situacao, e trocar com um toque
        h = telefone(); carrega(h, base); fecha(h); aba(h, 'hoje'); h.wait_for_function('()=>document.querySelector("#cv")?.dataset.ok', timeout=30000)
        cima = lambda js: h.evaluate("js=>{window.D0??=doDia;window.P0??=Gin.planos;window.Q0??=Gin.proximo;window.T0??=Gin.treinos;doDia=D0;Object.assign(Gin,{planos:P0,proximo:Q0,treinos:()=>[]});emCima=null;const hj=iso(new Date()),am=maisD(hj,1),bic=(dia,x)=>({sp:'bicicleta',n:'Bicicleta',alvo:'20 km',dia,p:[['Esforço','40 min']],...x});if(js.includes('/*sem forca*/'))Object.assign(Gin,{planos:()=>[],proximo:()=>undefined});doDia=new Function('hj','am','bic','return ()=>('+js+')')(hj,am,bic);hoje2();const r=[$('.cap h2').textContent,$('.cap .qd')?.textContent||'',$('.cap .acao').textContent];return r.join('|')}", js)
        fp = h.evaluate('Gin.proximo().n'); sem = "/*sem forca*/{falta:[],%s}"
        for js, quer, diz in (("{falta:[],px:bic(hj)}", 'Bicicleta|Treino de hoje|Ver treino', 'dia com treino: o treino do dia'), ("{falta:[],px:bic(am)}", fp+'|Treino de força|Começar', 'dia sem treino marcado: a forca'), ("{falta:[],px:bic(am),feito:true}", 'Bicicleta|Próximo treino, amanhã|Ver treino', 'ja treinou hoje: o proximo do calendario'),
            ("{falta:[],px:bic(hj,{sp:'forca',n:'Força em casa',alvo:'20 min',ex:forca(4)})}", 'Força em casa|Treino de hoje|Começar', 'dia de forca do plano'), (sem % "px:bic(am)", 'Bicicleta|Próximo treino, amanhã|Ver treino', 'so bicicleta, sem treinos de forca'), (sem % "px:bic(am),pm:{seg:hj,ss:[{...bic(hj),e:'marcar'}]}", None, 'semana por marcar')):
            r = cima(js); ok(r == quer if quer else r.startswith('Marcar os treinos|') and r.endswith('|Marcar'), f'em cima, {diz} ({r})')
        # os bonecos andam para a frente: no crawl a mao puxa para tras por baixo e volta por cima; a correr e a pedalar o pe recua em baixo
        mal = h.evaluate("""()=>{const r=[],N=120;for(const [k,v,m,chao,alto] of [['nadar',3,'mao',-2.2,-1.35],['correr',7,'pe',-2.77,-1.7],['pedalar',7,'pe',-2.3,-1.75]])for(const l of ['E','D'])for(let i=0;i<N;i++){const a=X[k].pose(i/N/v)[m+l],b=X[k].pose((i+1)/N/v)[m+l],y=(a[1]+b[1])/2,d=b[2]-a[2];if(y<chao&&d>0||y>alto&&d<0)r.push([k,l,i,y.toFixed(2),d.toFixed(3)])}return r}"""); ok(not mal, f'os bonecos nadam, correm e pedalam para a frente {mal[:3]}')
        h.evaluate('()=>{doDia=D0;Object.assign(Gin,{planos:P0,proximo:Q0,treinos:T0});hoje2()}'); alvo = h.locator('[data-hj]').nth(1); nome = alvo.locator('b').inner_text(); antes = h.inner_text('.cap h2'); alvo.click(); h.wait_for_timeout(200)
        ok(h.inner_text('.cap h2') == nome and h.locator('.ot b').filter(has_text=antes.split()[0]).count() == 1 and h.locator('#hj2 .p').count() == 1, f'tocar em {nome} passa-o para cima, e o outro desce')
        a1 = h.evaluate("document.querySelector('#cv').toDataURL()"); h.wait_for_timeout(700); ok(a1 == h.evaluate("document.querySelector('#cv').toDataURL()") if h.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches") else a1 != h.evaluate("document.querySelector('#cv').toDataURL()"), 'o boneco mexe-se, ou fica parado para quem pede menos movimento')
        if h.locator('#hj2 [data-rot]').count(): v = h.is_checked('#hj2 [data-rot]'); h.click('#hj2 label'); h.wait_for_timeout(500); ok(h.is_checked('#hj2 [data-rot]') != v, 'marca a rotina da noite sem sair do ecra')
        h.close()
        for a in ('feitos', 'plano', 'corpo'): aba(g, a); foto(g, 'app_vazia_'+a)
        ok('Ainda não há treinos' in g.evaluate("$('#lista').textContent") and 'Ainda não há plano' in g.evaluate("$('#pl').textContent"), 'ecras vazios explicam-se')
        carrega(g, base); foto(g, 'app_guardar'); fecha(g); g.wait_for_function('()=>window.motorP&&window.boneco!==0', timeout=30000); g.wait_for_timeout(3000)
        for a in ('hoje', 'feitos', 'plano', 'corpo'): aba(g, a); g.wait_for_timeout(1500); foto(g, 'app_'+a, True)
        ok(g.evaluate('!!palco') and g.evaluate("!!boneco"), '3D do percurso e bonecos criados')
        aba(g, 'feitos')
        for f, n in (('corrida', 'corrida'), ('bicicleta', 'bicicleta'), ('natacao', 'natacao'), ('forca', 'ginasio')):
            g.click(f'[data-fil={f}]'); g.wait_for_timeout(1300); ok(g.evaluate("escol?.tipo") == f, 'feitos: '+n); foto(g, 'app_feito_'+n)
        ok(g.locator('#gin .ex1').count() == 5 and g.locator('#gin .su').count() > 0, 'o treino de ginasio mostra as series, com o que subiu')
        aba(g, 'plano'); g.click('[data-pg="1"]'); g.wait_for_timeout(900); ok(g.locator('#ginp .trg').count() == 2, 'treinos programados no plano'); foto(g, 'app_plano_ginasio'); g.click('[data-pg=""]')
        d = g.evaluate("(()=>{for(let i=0;i<7;i++){const k=iso(add(new Date(),-i));if(noiteDe(k))return k}})()"); g.evaluate("d=>vista('plano',d)", d); ab = g.locator('#pl [data-ab]'); ab.last.click() if ab.count() else None; g.wait_for_timeout(800); print(d, g.evaluate("JSON.stringify([abaP,diaP,semV,[...document.querySelectorAll('#pl [data-ab]')].map(b=>b.outerHTML),document.body.className])"), erros) if not g.locator(f'#pl [data-rot="{d}"]').count() else None; g.check(f'#pl [data-rot="{d}"]') if not g.is_checked(f'#pl [data-rot="{d}"]') else g.uncheck(f'#pl [data-rot="{d}"]'); g.wait_for_timeout(300); ok(g.evaluate("porGuardar().o") == 1, 'marca a rotina como feita'); foto(g, 'app_rotina', True)
        ok(g.evaluate("document.querySelectorAll('a[href]').length") == 0, 'sem ligacoes nem videos')
        aba(g, 'corpo'); nomes = g.inner_text('#corpoL')
        for n in ('Variabilidade', 'Pulsação em repouso', 'Recuperação', 'Passos', 'VO2', 'Peso', 'Massa gorda', 'Sono', 'Oxigénio', 'Respiração', 'Tensão'): ok(n.lower() in nomes.lower(), 'indicador: '+n)
        g.click('.sv[data-h="Peso"]'); g.wait_for_timeout(500); foto(g, 'app_gaveta'); ok(g.locator('#corpo svg').count() >= 8, 'graficos da gaveta'); fecha(g); g.click('[data-mv=metas]'); foto(g, 'app_metas'); fecha(g)
        # regras de toque e de largura, em todos os ecras e nas seis paletas
        PEQ = "r=>{const o=[];for(const e of r.querySelectorAll('button,input:not([type=file]),label.ck')){const c=e.getBoundingClientRect();if(!c.width||getComputedStyle(e).visibility=='hidden')continue;const k=e.matches('input[type=checkbox]')?e.closest('label'):e;const q=k.getBoundingClientRect();if(q.height<43.5)o.push((e.textContent||e.name||e.id).slice(0,30)+' '+Math.round(q.height))}return [...new Set(o)].join(', ')}"
        for w in (390, 360):
            g.set_viewport_size({'width': w, 'height': 780}); mal = []; peq = []
            for a in ('hoje', 'feitos', 'plano', 'corpo'):
                aba(g, a); g.wait_for_timeout(300); mal += [a] if g.evaluate('document.documentElement.scrollWidth>innerWidth') else []; x = g.evaluate(f"({PEQ})(document.querySelector('#ecra'))"); peq += [a+': '+x] if x else []
            ok(not mal, f'{w} px sem deslocacao horizontal {mal}'); ok(not peq, f'{w} px: alvos com 44 px {peq}')
        g.set_viewport_size({'width': 390, 'height': 844}); c = set()
        for k in ('cobalto', 'grafite', 'ameixa', 'lilas', 'papel', 'petroleo'): abre_gaveta(g); g.click(f"#movel [data-tema='{int(k in ('lilas', 'papel'))}']"); g.click(f'#movel [data-pal={k}]'); g.wait_for_timeout(250); c.add(g.evaluate("getComputedStyle(document.body).backgroundColor")); fecha(g); aba(g, 'feitos'); k in ('papel', 'cobalto') and foto(g, 'app_cor_'+k)
        ok(len(c) == 6, 'seis paletas')
        # tema: escuro ou claro
        cor = lambda: g.evaluate("[document.documentElement.dataset.cor,getComputedStyle(document.body).backgroundColor,document.activeElement?.dataset.tema]")
        abre_gaveta(g); g.click('#movel [data-pal=grafite]'); g.focus("#movel [data-tema='1']"); g.keyboard.press('Enter'); g.wait_for_timeout(250); ok(cor() == ['papel', 'rgb(238, 241, 243)', '1'] and g.locator('#movel .pal button').count() == 2, f'tema claro, com as suas duas cores e sem perder o foco {cor()}'); foto(g, 'app_tema')
        g.click("#movel [data-tema='0']"); g.wait_for_timeout(250); ok(cor()[0] == 'grafite', 'o tema escuro volta a ultima cor escura'); g.click("#movel [data-tema='1']"); g.wait_for_timeout(300)
        g.add_init_script("new MutationObserver((l,o)=>{if(document.body){o.disconnect();window.corI=document.documentElement.dataset.cor}}).observe(document,{childList:true,subtree:true})")
        g.reload(); g.wait_for_selector('#nv button'); ok(g.evaluate('corI') == 'papel' and cor()[0] == 'papel', 'abre logo no tema claro, sem clarao escuro'); ok('OPCAO' in g.evaluate("Base.escrever({...DB,gin:[]}).split('\\n').filter(l=>/cores;papel/.test(l)).join()"), 'o tema fica na base de dados')
        aba(g, 'corpo'); g.evaluate("document.querySelectorAll('.sv .va i').forEach(x=>x.textContent='habitual 15125–22345')"); ok(g.evaluate('document.documentElement.scrollWidth<=innerWidth'), 'um valor comprido no Corpo nao alarga o ecra'); abre_gaveta(g); g.click("#movel [data-tema='0']"); g.click('#movel [data-pal=petroleo]'); g.wait_for_timeout(250); fecha(g)
        # sem rede
        g.evaluate('navigator.serviceWorker.ready.then(()=>1)'); g.wait_for_timeout(500); g.reload(); g.wait_for_selector('#nv button'); srv.shutdown(); srv.server_close(); g.reload(); g.wait_for_selector('#nv button'); g.wait_for_function('()=>window.motorP&&bEst==2', timeout=30000); ok(g.evaluate("document.fonts.ready.then(()=>document.fonts.check('16px \"Familjen Grotesk\"'))&&tr.length>10"), 'abre sem rede, com os dados e os bonecos')
        L = set(re.findall(r"'([^']+\.\w+)'", (RAIZ/'sw.js').read_text(encoding='utf-8').split('FICHEIROS=')[1].split(';')[0])); F = {f.name for f in RAIZ.iterdir() if f.is_file() and f.suffix in ('.js', '.css', '.html', '.woff2', '.png', '.webmanifest')}-{'sw.js'}; ok(L == F, f'a lista do sw.js esta completa {L ^ F}')

    if parte == 'instala':
        s = (RAIZ/'sw.js').read_text(encoding='utf-8'); L = re.findall(r"'([^']+)'", s.split('FICHEIROS=')[1].split(';')[0]); le = lambda f: (RAIZ/('index.html' if f == './' else f)).read_bytes()
        n = sum(len(x if b'\0' in x else x.replace(b'\r\n', b'\n')) for x in map(le, L)); ok(f'TAMANHO={n};' in s, f'o tamanho no sw.js bate certo ({n})')
        VE = "window.bar=[];new MutationObserver(()=>{const d=document.querySelector('#dsc'),b=d?.querySelector('b');if(b&&!d.hidden){const n=parseInt(b.textContent);if(bar.at(-1)!=n)bar.push(n);if(document.querySelector('#pdsc').open)window.cedo=1}}).observe(document,{subtree:true,childList:true,characterData:true,attributes:true})"
        def novo():
            c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, reduced_motion='reduce'); g = c.new_page(); g.set_default_timeout(20000); g.on('pageerror', lambda e: erros.append(str(e))); g.add_init_script(VE); return g
        # internet lenta: a barra sobe e so no fim aparece o aviso
        H.lento = True; g = novo(); g.goto(URL); g.wait_for_function('()=>window.bar.at(-1)>=45'); ok(not g.evaluate("$('#pdsc').open") and g.is_visible('#dsc .pg1'), 'a meio: barra a vista e nenhum aviso'); foto(g, 'app_barra')
        g.wait_for_selector('#pdsc[open]'); B1 = g.evaluate('bar'); ok(len(B1) > 6 and B1 == sorted(B1) and B1[-1] == 100, f'a barra so sobe, ate ao fim {B1[:4]}...{B1[-3:]}'); ok('Toda a informação necessária já foi descarregada' in g.inner_text('#pdsc') and not g.is_visible('#dsc') and not g.evaluate('window.cedo'), 'no fim: aviso, e a barra desaparece'); foto(g, 'app_completa')
        g.click('[data-mv=fechaP]'); ok(not g.evaluate("$('#pdsc').open"), 'o aviso fecha-se'); g.evaluate('navigator.serviceWorker.ready.then(()=>1)'); g.wait_for_timeout(400); g.context.set_offline(True); g.reload(); g.wait_for_selector('#nv button'); g.wait_for_timeout(900)
        ok(not g.is_visible('#dsc') and not g.evaluate("$('#pdsc').open"), 'depois disso abre sem internet e nao volta a avisar'); g.context.set_offline(False); H.lento = False
        # versao nova: avisa em baixo, sem janela
        H.troca = ("const VERSAO='", "const VERSAO='motus-nova-"); g.reload(); g.wait_for_function("()=>document.querySelector('#dsc').innerText.includes('Versão nova pronta')"); ok(not g.evaluate("$('#pdsc').open"), 'versao nova: diz para fechar e abrir'); foto(g, 'app_versao'); g.click('[data-mv=fechaD]')
        H.troca = ('const VERSAO=\'', 'const VERSAO=\'motus-outra-'); g.add_init_script("const le=IDBFactory.prototype.open;IDBFactory.prototype.open=function(...a){if(!window.esp)window.esp=new Promise(r=>addEventListener('versao',()=>setTimeout(r,300)));const q=le.apply(this,a);return new Proxy(q,{set(o,k,f){o[k]=k=='onsuccess'?e=>esp.then(()=>f.call(o,e)):f;return true},get:(o,k)=>{const v=o[k];return typeof v=='function'?v.bind(o):v}})}"); g.reload(); g.wait_for_function("()=>document.querySelector('#dsc')?.innerText.includes('Versão nova pronta')"); ok(True, 'versao nova que chega antes de a app estar pronta: avisa na mesma'); H.troca = None
        # a internet falha a meio: diz que nao ficou completa e deixa tentar outra vez
        H.falha = 'casa.js'; g = novo(); g.goto(URL); g.wait_for_selector('#dsc [data-mv=instala]'); ok('não ficou completa' in g.inner_text('#dsc') and not g.evaluate("$('#pdsc').open"), 'falha: nunca diz que esta completa'); foto(g, 'app_falhou'); H.falha = ''; g.click('#dsc [data-mv=instala]'); g.wait_for_selector('#pdsc[open]'); ok(True, 'tentar outra vez completa a app')
        ok(all(x >= 43.5 for x in g.evaluate("[...document.querySelectorAll('#pdsc button')].map(x=>x.getBoundingClientRect().height)")), 'botao com 44 px')

    if parte == 'calendario':
        seg = HOJE-datetime.timedelta(HOJE.weekday()-7); dia = lambda n: (seg+datetime.timedelta(n)).isoformat(); cal = exemplo.calendario(HOJE); W = lambda n, t: ((T/n).write_text(t, encoding='utf-8', newline=''), T/n)[1]
        def previa(g, f, onde='#fcal'): abre_gaveta(g); g.set_input_files(onde, str(f)); g.wait_for_function("()=>/Juntar calend|Voltar/.test(document.querySelector('#movel').innerText)"); return gav(g)
        junta = lambda g: (g.click('[data-mv=juntaC]'), g.wait_for_selector('.cm'), g.wait_for_timeout(400))
        P = lambda g, n=1: g.evaluate("n=>plano(agoraS()+n).at(-1).ss.map(s=>[s.id,s.dia||'',s.e,s.av.length,s.alvo])", n)
        g = telefone(); carrega(g, base); antes = g.evaluate('JSON.stringify(plano(agoraS()+6))')
        t = previa(g, W('mau.txt', cal.replace('5 km;leve', '5 quilos;leve', 1).replace('natação', 'natassão', 1))); ok('Linha 3' in t and 'quilos' in t and 'natassão' in t and not g.locator('[data-mv=juntaC]').count(), 'ficheiro com erros: diz as linhas'); g.click('[data-mv=nao]')
        t = previa(g, W('cort.txt', cal.replace('# FIM', ''))); ok('incompleto' in t, 'ficheiro cortado e recusado'); g.click('[data-mv=nao]'); ok(g.evaluate('JSON.stringify(plano(agoraS()+6))') == antes, 'os erros nao mudam o plano')
        t = previa(g, W('semano.txt', cal.replace(f' de {seg.isocalendar()[0]}', '', 1))); ok('falta o ano' in t, 'semana sem ano: pergunta em vez de adivinhar'); g.click('[data-mv=nao]')
        t = previa(g, W('cal.txt', cal), '#fbase'); ok('15 treinos em 3 semanas' in t and '10 treinos sem dia' in t and '5 treinos com dia' in t, 'calendario reconhecido tambem em «Carregar base de dados»'); foto(g, 'app_cal_previa'); junta(g)
        ok(g.locator('.cm').count() == 5 and 'Definir o dia' in g.locator('.cm').first.inner_text(), 'sem dia: cartoes por definir'); ok(all(a[1] for a in P(g, 3)), 'com data: ja marcados'); foto(g, 'app_cal')
        g.locator('.cm', has_text='4 km').click(); g.click(f'[data-md="{dia(1)}"]'); g.wait_for_timeout(400); g.locator('.cm', has_text='5,5 km').click() if g.locator('.cm[aria-pressed=true]', has_text='5,5 km').count() == 0 else None; g.click(f'[data-md="{dia(2)}"]'); g.wait_for_timeout(400)
        ok([a[3] for a in P(g) if a[0].startswith('corrida')] == [0, 1] and g.locator('.cavi').count() == 1, 'duas corridas seguidas: so a segunda fica a amarelo'); foto(g, 'app_cal_amarelo')
        g.evaluate("document.querySelectorAll('.cr')[3].scrollIntoView();scrollBy(0,-90)"); g.wait_for_timeout(300); a = g.locator('.cm', has_text='Natação').bounding_box(); cd = g.context.new_cdp_session(g); tq = lambda k, x=0, y=0: cd.send('Input.dispatchTouchEvent', {'type': k, 'touchPoints': [] if k == 'touchEnd' else [{'x': x, 'y': y}]})
        z = g.locator(f'.cc[data-dia="{dia(4)}"]').bounding_box(); tq('touchStart', a['x']+60, a['y']+30); g.wait_for_timeout(400)
        for i in range(1, 9): tq('touchMove', a['x']+60+(z['x']+20-a['x']-60)*i/8, a['y']+30+(z['y']+20-a['y']-30)*i/8); g.wait_for_timeout(20)
        tq('touchEnd'); g.wait_for_timeout(600); ok(['natacao-1', dia(4)] in [x[:2] for x in P(g)] and len([x for x in P(g) if x[1]]) == 3, 'arrastar com o dedo marca o dia, so desse treino')
        t = previa(g, T/'cal.txt'); ok('Já o tens, igual' in t, 'carregar o mesmo outra vez nao faz nada'); g.click('[data-mv=nao]')
        previa(g, W('novo.txt', cal.replace('Corrida calma;4 km', 'Corrida calma;4,2 km', 1))); g.click('[data-mv=juntaC]'); g.wait_for_timeout(600); ok(['corrida-1', dia(1), 'fazer', 0, '4,2 km'] in P(g), 'um calendario corrigido mantem os dias marcados')
        g.reload(); g.wait_for_selector('#nv button'); g.wait_for_timeout(500); ok(['corrida-1', dia(1), 'fazer', 0, '4,2 km'] in P(g), 'fica guardado depois de fechar a app')
        previa(g, W('velho.txt', exemplo.calendario(HOJE-datetime.timedelta(21), 2, False))); g.click('[data-mv=juntaC]'); g.wait_for_timeout(600); aba(g, 'plano'); v = g.evaluate("plano(agoraS()).slice(0,-1).filter(w=>w.cal).flatMap(w=>w.ss.map(s=>s.e))")
        ok(v and 'marcar' not in v and 'nao' in v and g.locator('.cnf .ie, .cmau').count() > 0, 'semana acabada: o que nao foi feito fica a vermelho'); foto(g, 'app_cal_vermelho')
        guarda(g); d = painel(pasta/'base_dados.txt', '47834'); J = g.evaluate('({c:B.calendario,d:B.dias})'); ok(d['calendario'] == J['c'] and d['dias'] == J['d'] and len(d['dias']) == 3, 'o computador le o mesmo calendario e os mesmos dias'); fecha(g)
        g.click('[data-g=regras]'); g.click('[data-tiracal]'); g.click('[data-tiracal]'); g.wait_for_function('()=>!CAL.size&&!DMK.size'); ok(g.evaluate('JSON.stringify(plano(agoraS()+6))') == antes, 'tirar o calendario devolve o plano calculado')
        v = telefone(); previa(v, T/'cal.txt'); junta(v); ok(v.evaluate("plano(5).map(w=>w.ss.length).join()") == '5,5,5,0,0,0', 'numa app vazia o calendario basta, sem treinos inventados'); [aba(v, a) for a in ('hoje', 'feitos', 'corpo', 'plano')]; foto(v, 'app_cal_vazia')
    if parte == 'ginasio':
        v1 = T/'antigo.txt'; x = ['EXERCICIO;Prancha;abdominais;tempo', 'PLANO;Treino A;1;Agachamento;pernas;2;10;;60;;50;;', 'PLANO;Treino A;2;Prancha;abdomen;2;30;;;;;;', 'GINASIO;2026-12-20 19:00;Treino A;Agachamento;pernas;1;50;10', 'GINASIO;2026-12-20 19:00;Treino A;Agachamento;pernas;2;50;9', 'GINASIO;2026-12-20 19:00;Treino A;Prancha;abdomen;1;0;40']
        v1.write_text('\r\n'.join(['# Treino de ginásio, versão 1', *x, f'# FIM;{len(x)}'])+'\r\n', encoding='utf-8'); g = telefone(); t = carrega(g, v1); ok('1 treino de força' in t and '1 treino programado' in t, 'le os ficheiros da app antiga'); fecha(g)
        R = lambda s: g.locator('#gy '+s); aba(g, 'hoje'); ok('Treino A' in g.inner_text('#hj2'), 'mostra o treino a seguir'); g.wait_for_function('()=>window.Gin&&document.querySelector("#gy").shadowRoot.querySelector("#cx").className.includes("3d")', timeout=30000); g.click('.acao[data-mv=treinar]'); g.wait_for_timeout(1500); ok(R('.se').count() == 4, 'comeca o treino com as series da ultima vez'); foto(g, 'app_treino')
        R('.se[data-e="0"][data-s="0"] [data-a=mais]').click(); R('.se[data-e="0"][data-s="0"] .ok').click(); ok(R('.se.f.su').count() == 1, 'mais carga do que na ultima vez aparece como subida')
        g.reload(); g.wait_for_selector('#nv button'); ok(g.inner_text('.cap h2') == 'Treino A' and g.inner_text('.cap .acao') == 'Continuar', 'fechar a app a meio nao perde o treino'); g.click('.acao[data-mv=continua]')
        for i in ((0, 1), (1, 0), (1, 1)): R(f'.se[data-e="{i[0]}"][data-s="{i[1]}"] .ok').click(); g.wait_for_timeout(120)
        g.evaluate("Gin.aMeio().t0-=42*6e4"); R('[data-a=fim]').click(); g.wait_for_timeout(700); ok('terminado' in R('main').inner_text() and '42 min' in R('main').inner_text(), 'termina o treino'); foto(g, 'app_fim')
        ok(any(l.startswith('SESSAO;') and ';42;' in l for l in g.evaluate('Gin.linhas()')), 'a duracao fica na base de dados'); R('[data-a=copia]').click(); g.wait_for_function('()=>!ocup'); g.wait_for_timeout(200); ok((pasta/'Treino A.txt').exists() and 'GINASIO;'+HOJE.isoformat() in (pasta/'base_dados.txt').read_text(encoding='utf-8'), 'guarda logo a seguir ao treino'); R('[data-a=fecha]').click(); g.wait_for_timeout(300)
        ok(g.evaluate('porGuardar().n') == 0 and g.locator('#gy').is_hidden(), 'volta aos ecras, sem nada por guardar')
        # o mesmo treino gravado pelo relogio e um so
        d = g.evaluate("Gin.treinos().at(-1).d"); f = datetime.datetime.strptime(d, '%Y-%m-%d %H:%M'); i = f-datetime.timedelta(minutes=45); rel = T/'relogio.txt'; rel.write_text(f'TREINO;{i:%Y-%m-%d %H:%M};forca;47;0;310;118;151;0;0;40/7/0/0;Relogio;{f+datetime.timedelta(minutes=2):%Y-%m-%d %H:%M}\r\n', encoding='utf-8'); n0 = g.evaluate('tr.length'); carrega(g, rel); fecha(g); ok(g.evaluate('tr.length') == n0, 'sessao da app e do relogio: um so treino'); aba(g, 'feitos'); g.click('[data-fil=forca]'); g.wait_for_timeout(900); t = g.inner_text('#gra')+g.inner_text('#tn'); ok('118' in t and 'Treino A' in t and g.locator('#gin .ex1').count() == 2, 'com a pulsacao do relogio e as series da app'); foto(g, 'app_ligado')
        # programar
        aba(g, 'plano'); g.click('[data-pg="1"]'); g.click('[data-mv=novo]'); R('[data-a=juntaEx]').click(); R('#pq').fill('supino'); R('.es').first.click(); R('#pn').fill('Peito/Costas: força'); R('#pn').press('Enter'); g.wait_for_timeout(200); foto(g, 'app_editar'); ok(any(l.startswith('PLANO;Peito/Costas: força;1;') for l in g.evaluate('Gin.linhas()')), 'programar um treino entra logo na base de dados'); ok(g.evaluate("document.documentElement.scrollWidth<=innerWidth"), 'editar cabe na largura'); R('[data-a=volta]').click(); g.reload(); g.wait_for_selector('#nv button'); ok(g.evaluate('Gin.planos().length') == 2 and g.evaluate('porGuardar().p') == 1, 'e fica gravado, por guardar')
        guarda(g); ok((pasta/'Peito Costas força.txt').exists(), 'nome do ficheiro sem os caracteres proibidos'); n0 = g.evaluate('Gin.treinos().length')
        # carregar treinos
        o = (pasta/'Treino A.txt').read_text(encoding='utf-8'); (T/'muda.txt').write_text(o.replace(';2;10;;60', ';4;8;;90'), encoding='utf-8', newline=''); (T/'novo.txt').write_text(o.replace('Treino A', 'Pernas'), encoding='utf-8', newline=''); (T/'lixo.txt').write_text('ola', encoding='utf-8')
        def tre(*fs): abre_gaveta(g); g.set_input_files('#ftre', [str(f) for f in fs]); espera(g, 'não mudam'); return gav(g)
        t = tre(pasta/'Treino A.txt'); ok('Já o tens, igual' in t and g.locator('[data-mv=juntaP]').count() == 0, 'um treino igual nao se repete'); g.click('[data-mv=nao]')
        t = tre(T/'muda.txt', T/'novo.txt', T/'lixo.txt'); foto(g, 'app_carregar'); ok(g.is_disabled('[data-mv=juntaP]') and 'Novo, 2' in t and 'lixo.txt' in t, 'nome repetido: pergunta o que fazer'); g.click('[data-q=outro]'); g.click('[data-mv=juntaP]'); espera(g, 'Trazer para a app'); ok(g.evaluate('Gin.planos().map(p=>p.n).sort().join()') == 'Peito/Costas: força,Pernas,Treino A,Treino A (2)', 'cria outro com o nome livre')
        tre(T/'muda.txt'); g.click('[data-q=troca]'); g.click('[data-mv=juntaP]'); espera(g, 'Trazer para a app'); ok(g.evaluate("Gin.planos().find(p=>p.n=='Treino A').ex[0].s") == 4 and g.evaluate('Gin.planos().length') == 4, 'ou substitui'); ok(g.evaluate('Gin.treinos().length') == n0, 'o historico nao muda')
        t = tre(pasta/'base_dados.txt'); g.click('[data-mv=nao]'); ok(g.evaluate('Gin.treinos().length') == n0, 'nem com uma base de dados inteira'); cort = T/'cort.txt'; cort.write_text(o[:-30], encoding='utf-8'); ok('incompleto' in tre(cort), 'recusa um TXT cortado'); g.click('[data-mv=nao]'); fecha(g)
        # evolucao, exercicios, corrigir e apagar
        aba(g, 'feitos'); g.click('[data-fil=forca]'); g.wait_for_timeout(500); g.locator('#gin .ex1').first.click(); g.wait_for_timeout(1200); ok('Evolução' in R('main').inner_text(), 'evolucao de cada exercicio'); foto(g, 'app_evolucao'); R('[data-a=volta]').click(); g.wait_for_timeout(200); aba(g, 'plano'); g.evaluate("document.body.classList.contains('pgin')||$('[data-pg=\"1\"]').click()"); g.click('[data-mv=exercicios]'); g.wait_for_timeout(900); ok(R('.lx').count() > 200, 'lista de exercicios'); foto(g, 'app_exercicios'); R('[data-a=volta]').click()
        aba(g, 'feitos'); g.click('[data-mv=sessao]'); R('[data-a=corrige]').click(); R('.kg').first.fill('60'); R('.kg').first.press('Enter'); R('[data-a=fim]').click(); R('[data-a=fecha]').click(); g.wait_for_timeout(300); ok('60 kg' in g.inner_text('#gin') and any(';42;' in l for l in g.evaluate('Gin.linhas()') if l.startswith('SESSAO')), 'corrige um treino feito, sem perder a duracao'); g.click('[data-mv=sessao]'); R('[data-a=apaga]').click(); R('[data-a=apagaSim]').click(); g.wait_for_timeout(300); ok(g.evaluate('Gin.treinos().length') == n0-1, 'apaga um treino feito, com confirmacao')
        # dados de quem ja tinha a app antiga
        # arranque lento: o ultimo ficheiro chega depois dos 1,5 s e os bonecos aparecem na mesma
        x = b.new_context(**p.devices['iPhone 13'], service_workers='block'); l = x.new_page(); el = []; l.on('pageerror', lambda e: el.append(str(e))); l.route('**/movel.js', lambda r: (time.sleep(2.5), r.continue_())); l.goto(URL); l.wait_for_selector('#nv button'); l.wait_for_function('()=>bEst>1', timeout=30000); ok(not el and l.evaluate('bEst') == 2, 'arranque lento: bonecos sem erros '+' '.join(el)); x.close()
        # forca do plano: comeca logo, fica registada como forca, e cada exercicio de casa tem o seu boneco
        c = telefone(); carrega(c, base); fecha(c); c.wait_for_function('()=>window.movEx&&bEst==2', timeout=30000); ok(c.evaluate("[...EM_CASA].filter(n=>{const e=EXD.find(a=>a[0]==n);return !e||!X[e[2]]||!DICA[e[2]]}).length") == 0 and c.evaluate('EM_CASA.size') > 100, 'todos os exercicios de casa tem boneco e explicacao')
        H = lambda s: c.locator('#gy '+s); nt = c.evaluate('Gin.treinos().length'); c.evaluate("Gin.doPlano('Força em casa',forca(4))"); c.wait_for_timeout(600); ok(H('.se').count() == 15 and 'Flexões com mochila' in H('main').inner_text() and H('.se[data-e="1"] .kg').first.input_value() == '10', 'forca do plano: exercicios, series e mochila certos'); H('.se[data-e="0"][data-s="0"] .ok').click(); H('[data-a=volta]').click(); aba(c, 'hoje'); ok(c.locator('#ecra .p:visible').count() == 1 and c.inner_text('.cap h2') == 'Força em casa' and c.inner_text('.cap .acao') == 'Continuar', 'uma so acao principal: continuar'); c.click('[data-mv=continua]')
        H('[data-a=fim]').click(); c.wait_for_timeout(200); H('[data-a=fim]').click() if H('[data-a=fim]').count() else None; c.wait_for_timeout(500); H('[data-a=fecha]').click(); c.wait_for_timeout(400); ok(c.evaluate('Gin.treinos().length') == nt+1 and c.evaluate("tr.some(x=>x.tipo=='forca'&&x.gin?.p=='Força em casa')"), 'fica registada como treino de forca')
        c.evaluate("Gin.abre('escolhe',{bib:1})"); c.wait_for_timeout(300); a = H('.lx').count(); H('[data-casa]').check(); c.wait_for_timeout(300); b2 = H('.lx').count(); H('#pq').fill('mochila'); c.wait_for_timeout(300); ok(b2 < a and b2 == c.evaluate('EM_CASA.size') and H('.lx').count() >= 12, f'so em casa: {b2} de {a} exercicios'); H('[data-a=volta]').click()
        n = telefone(); n.evaluate("localStorage.setItem('treino-1',JSON.stringify({v:1,q:Date.now()+1e6,planos:[{id:'a',n:'Velho',ex:[{n:'Agachamento',g:'pernas',s:3,r:10}]}],treinos:[{d:'2026-12-01 19:00',p:'Velho',ex:[{n:'Agachamento',g:'pernas',s:[[40,10]]}]}],meus:[],ras:null,auto:1,som:1,copia:0,mud:5}))"); n.reload(); n.wait_for_selector('#nv button'); ok('Velho' in n.inner_text('#hj2') and n.evaluate('tr.length') == 1, 'quem ja tinha a app nao perde nada')
        g.close()
    ok(not fora, 'nenhum pedido para fora '+' '.join(fora[:3])); ok(not erros, 'sem erros '+' | '.join(dict.fromkeys(erros))[:600]); b.close()
print('Tudo certo' if not falhas else f'{len(falhas)} falhas: '+'; '.join(falhas)); sys.exit(bool(falhas))
