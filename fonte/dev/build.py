#!/usr/bin/env python3
# Monta o index.html do Caderno de Erros (na raiz) a partir de dev/src/. Uso: python3 dev/build.py
import json, re, subprocess, sys, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))   # dev/
rd = lambda p: open(p, encoding='utf8').read()
plan = json.load(open('src/plan.json', encoding='utf8'))
if os.path.exists('src/plan_gcm.json'): plan += json.load(open('src/plan_gcm.json', encoding='utf8'))
if os.path.exists('src/plan_tjsp.json'): plan += json.load(open('src/plan_tjsp.json', encoding='utf8'))   # 19/10/2026: TJ-SP Escrevente (com Guarulhos até 29/11)
mods = ['src/app.js'] + sorted(f'src/{f}' for f in os.listdir('src') if f.startswith('mod_') and f.endswith('.js')) + ['src/boot.js']
js = '(function(){\n' + '\n'.join(rd(m) for m in mods) + '\n})();\n'
js = js.replace('\ufe0f', '')   # 21/12/2026: sem o seletor de emoji colorido; a fonte Noto Emoji embutida desenha todos no mesmo traço
# 25/12/2026 (v442): todos os módulos dividem um escopo só; função repetida em dois arquivos troca a do outro sem avisar
from collections import Counter
dup = [k for k, n in Counter(re.findall(r'^  (?:async )?(?:function|const|let) +([A-Za-z0-9_$]+)', js, re.M)).items() if n > 1]
assert not dup, 'nome repetido entre módulos: ' + ', '.join(dup)
# 31/12/2026 (v701): questão de comando solto não entra ("Assinale a correta.", "termos da lógica" sem dizer qual regra): quem responde tem de adivinhar o que é cobrado
solta = re.compile(r'^(assinale|indique|marque|aponte)( a| o)?( (alternativa|op[çc][ãa]o|frase|afirmativa|afirma[çc][ãa]o|item))?( que emprega corretamente os termos.{0,20}| com emprego adequado| (in)?corret[ao]| adequad[ao])?\W*$', re.I)
ruins = [q['id'] for q in json.load(open('../fichas.json', encoding='utf8'))['questoes'] if solta.match(q['e'].strip()) and not q.get('tx')] if os.path.exists('../fichas.json') else []
assert not ruins, 'questão de comando solto: ' + ', '.join(ruins)
inj = {
  'FICHAS': rd('src/fichas_idx.json'),
  'INCID': json.dumps(json.load(open('src/incid.json', encoding='utf8')), ensure_ascii=False, separators=(',', ':')),
  'ANCORAS': json.dumps({k: v for k, v in json.load(open('src/ancoras.json', encoding='utf8')).items() if k != '_'}, ensure_ascii=False, separators=(',', ':')),   # 21/10/2026: assunto do edital → artigos da lei
  'AULAS': rd('src/aulas.json'),   # 07/11/2026: aulas do Estratégia por assunto do TJ-SP e da PM SC (mod_aulas.js)
  'BIZUS': rd('src/bizus.json'),   # v725: só mnemônicos que existem, com fonte (dev/bizus.py, mod_bizu.js)
  'RESUMOS': rd('src/resumos.json'),   # v725: regra de uma linha e gatilho por artigo (lei seca e Cópia à mão)
  'MUDOU': rd('src/mudou.json').replace('</', '<\\/'),   # 01/01/2027: o que mudou na lei do edital (dev/mudou.py, mod_mudou.js)
  'GLOS': rd('src/glossario.json').replace('</', '<\\/'),   # 01/01/2027: Palavras (dev/glossario.py, mod_tela_palavras.js)
  'PROVAS': json.dumps(json.load(open('src/provas.json', encoding='utf8')), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'),
}
for k, v in inj.items():
    tag = '/*@%s@*/' % k
    assert tag in js, k
    js = re.sub(re.escape(tag) + r'(\[\]|\{\})', lambda m: v, js)
open('/tmp/_caderno_check.js', 'w', encoding='utf8').write(js)
r = subprocess.run(['node', '--check', '/tmp/_caderno_check.js'], capture_output=True, text=True)
if r.returncode: print(r.stderr[:3000]); sys.exit(1)
assert '</script' not in js.lower(), 'fecha-script dentro do JS'
pj = json.dumps(plan, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
# 21/12/2026 (Central 5): src/v5.css é a camada do visual atual. "V5L" e "V5" viram o prefixo com peso de três ids (ganha das camadas antigas).
v5 = ''
if os.path.exists('src/v5.css'):
    v5 = rd('src/v5_fontes.css') + rd('src/v5.css').replace('V5L', 'html.v5[data-theme="light"]:not(#v4):not(#v5):not(#c5)').replace('V5', 'html.v5:not(#v4):not(#v5):not(#c5)')
# 01/01/2027 (v721): o tamanho da letra vale na Central inteira: todo tamanho em px até 24 acompanha --tz (1 = nada muda). Número grande já se lê; quem não deve crescer redefine --tz:1 no contêiner
def tz(c):
    f = lambda m: m[0] if float(m[2]) > 24 else f'{m[1]}calc({m[2]}px*var(--tz,1))'
    return re.sub(r'(font:[^;}(]*?)(\d*\.?\d+)px(?=[/ ])', f, re.sub(r'(font-size:)(\d*\.?\d+)px', f, c))
html = rd('src/head.html') + '<style>' + tz(rd('src/style.css') + v5) + '</style>\n' + rd('src/markup.html') + \
    '<script type="application/json" id="plan">' + pj + '</script>\n<script>\n' + js + '</script>\n' + rd('src/extra.html')   # extra.html: bloco de estilo e script acrescentado em 07/10 (abas fixas, tamanho do texto, teclado, tela ligada)
# 31/10/2026: a página publicada por arquivo precisa do próprio esqueleto (doctype + charset utf-8); sem ele o navegador
# lê como windows-1252, o JS quebra (regex com acento) e a Central não abre. Era o que o servidor punha nas publicações antigas.
SKEL = '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>\n'
open('../index_corpo.html', 'w', encoding='utf8').write(html)   # 04/11/2026: corpo sem esqueleto, para a ferramenta Artifact (que embrulha sozinha)
html = SKEL + html + '\n</body></html>'
open('../index.html', 'w', encoding='utf8').write(html)
print('index.html', len(html.encode()), 'bytes;', len(js.splitlines()), 'linhas de JS;', len(plan), 'dias no plano')
