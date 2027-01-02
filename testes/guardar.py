"""Testa o ecra minimo de guardar e carregar (teste/) num browser verdadeiro, em tamanho de iPhone.

    python testes/guardar.py [pasta para imagens]

A folha de partilha do iPhone nao existe aqui: e trocada por uma que grava os ficheiros numa
pasta temporaria, como o Atalho. O iPhone verdadeiro continua a ter de ser testado a mao.
"""
import functools, http.server, os, pathlib, sys, tempfile, threading
from playwright.sync_api import sync_playwright
RAIZ = pathlib.Path(__file__).resolve().parent.parent
IMG = sys.argv[1] if len(sys.argv) > 1 else None
falhas = []

def ok(c, t):
    print('ok   ' if c else 'FALHA', t)
    if not c: falhas.append(t)

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

PARTILHA = """
window.modo='grava';window.partilhas=[];
navigator.canShare=d=>!!d.files&&d.files.every(f=>f instanceof File);
navigator.share=async d=>{if(!navigator.userActivation.isActive)throw new DOMException('','NotAllowedError');
 window.partilhas.push(Object.keys(d).join());if(window.modo=='cancela')throw new DOMException('','AbortError');
 for(const f of d.files)await window.grava(f.name,[...new Uint8Array(await f.arrayBuffer())].reduce((a,b)=>a+String.fromCharCode(b),''))};
"""
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(RAIZ)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/teste/'

def lanca(p):
    try: return p.chromium.launch(channel='msedge')
    except Exception: return p.chromium.launch(channel='chrome')

with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
    b = lanca(p); c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, reduced_motion='reduce')
    erros = []; fora = []; pasta = pathlib.Path(tmp)
    g = c.new_page(); g.on('pageerror', lambda e: erros.append(str(e))); g.on('console', lambda m: erros.append(m.text) if m.type == 'error' else None)
    g.on('request', lambda r: None if r.url.startswith(URL.rsplit('/teste', 1)[0]) else fora.append(r.url))
    g.expose_function('grava', lambda n, t: (pasta/n).write_bytes(t.encode('latin-1')) and None)
    g.add_init_script(PARTILHA)
    pronto = lambda: g.wait_for_selector('button.p:not([disabled])')
    def guardar(): n = g.evaluate('S.n'); g.click('button.p'); g.wait_for_function('n=>S.n==n+1&&!ocup&&pronto?.n==n+2', arg=n)
    def confirmar(fs): g.evaluate('res=null;pinta()'); g.set_input_files('#fich', [str(f) for f in fs]); g.wait_for_selector('#res'); return g.inner_text('#res + div')
    foto = lambda n: IMG and g.screenshot(path=os.path.join(IMG, n+'.png'), full_page=True)
    g.goto(URL); pronto()

    ok(g.evaluate("""JSON.stringify([['Inferiores','Inferiores'],['Peito/Costas: força','Peito Costas força'],['a<b>c"d|e?f*g\\\\h','a b c d e f g h'],['  Pernas.  ','Pernas'],['...','Treino'],['','Treino'],['CON','Treino CON'],['com1.x','Treino com1.x'],['Abdo\\u0301men','Abdómen'],['x\\n y','x y'],['a'.repeat(200),'a'.repeat(80)]].filter(([a,b])=>limpaNome(a)!=b))""") == '[]', 'nomes limpos para ficheiros')
    ok(g.evaluate("JSON.stringify(nomesFicheiros(['Pernas','pernas?','base_dados'],['base_dados.txt']))") == '["Pernas.txt","pernas (2).txt","base_dados (2).txt"]', 'dois treinos nunca dao o mesmo ficheiro')
    ok('2 treinos por guardar' in g.inner_text('main') and 'Ainda não há nenhuma cópia' in g.inner_text('main'), 'avisa que ha treinos por guardar'); foto('guardar_1_inicio')

    g.evaluate("modo='cancela'"); guardar()
    ok('2 treinos por guardar' in g.inner_text('main') and not list(pasta.iterdir()), 'cancelar nao conta como copia'); g.evaluate("modo='grava'")
    n = g.evaluate('partilhas.length'); g.dblclick('button.p'); g.wait_for_function('()=>!ocup&&pronto&&S.copia&&pronto.n==S.n+1')
    ok(g.evaluate('partilhas.length') == n+1, 'dois toques seguidos dao uma so partilha'); fs = sorted(pasta.iterdir())
    ok({f.name for f in fs} == {'Inferiores.txt', 'Superiores.txt', 'base_dados.txt'}, 'base de dados e um TXT por treino')
    ok(3e6 < (pasta/'base_dados.txt').stat().st_size < 6e6, 'base de dados com tamanho realista')
    ok('Nenhum treino por guardar' in g.inner_text('main') and 'Última cópia' in g.inner_text('main'), 'mostra a ultima copia')
    ok(g.evaluate('partilhas.every(k=>k=="files")'), 'a partilha leva so ficheiros')
    ok('Está tudo certo' in confirmar(fs), 'carregar de volta confirma que esta tudo igual'); foto('guardar_2_certo')

    velha = (pasta/'base_dados.txt').read_bytes()
    g.click('[data-a=mais]'); pronto(); ok('1 treino por guardar' in g.inner_text('main'), 'treino novo fica por guardar')
    guardar(); fs = sorted(pasta.iterdir())
    ok(len(fs) == 4 and (pasta/'Peito Costas força.txt').exists(), 'guardar outra vez substitui e junta o novo')
    ok('Está tudo certo' in confirmar(fs), 'segunda copia confirmada')
    g.reload(); pronto(); ok('Nenhum treino por guardar' in g.inner_text('main'), 'o estado mantem-se ao reabrir')
    nova = (pasta/'base_dados.txt').read_bytes()
    (pasta/'base_dados.txt').write_bytes(velha); t = confirmar(fs); ok('Há diferenças' in t and 'não a substituiu' in t, 'deteta uma copia antiga que nao foi substituida')
    (pasta/'base_dados.txt').write_bytes(nova.replace(b'\r\n', b'\n')); ok('mudou pelo caminho' in confirmar(fs), 'deteta conteudo alterado')
    (pasta/'base_dados.txt').write_bytes(nova); ok('Falta' in confirmar([f for f in fs if f.name != 'Superiores.txt']), 'deteta um ficheiro em falta')
    (pasta/'Inferiores 2.txt').write_bytes((pasta/'Inferiores.txt').read_bytes()); ok('o nome mudou' in confirmar([pasta/'Inferiores 2.txt']+[f for f in fs if f.name != 'Inferiores.txt']), 'deteta um nome mudado'); foto('guardar_3_diferencas')
    ok(g.evaluate('document.documentElement.scrollWidth<=innerWidth'), 'sem deslocacao horizontal a 390 px')
    ok(g.evaluate("[...document.querySelectorAll('button')].every(b=>b.offsetHeight>=44)"), 'botoes com pelo menos 44 px')

    g.evaluate('navigator.serviceWorker.ready.then(()=>1)'); g.reload(); pronto(); srv.shutdown(); srv.server_close()
    g.reload(); pronto(); ok(g.evaluate("document.fonts.ready.then(()=>document.fonts.check('16px \"Familjen Grotesk\"')&&getComputedStyle(document.body).backgroundColor=='rgb(7, 24, 31)')"), 'abre sem rede depois de instalado')
    ok(not fora, 'nenhum pedido para fora '+' '.join(fora[:3])); ok(not erros, 'sem erros '+' | '.join(erros[:3])); b.close()
print('Tudo certo' if not falhas else f'{len(falhas)} falhas'); sys.exit(bool(falhas))
