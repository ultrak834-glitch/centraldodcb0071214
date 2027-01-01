#!/usr/bin/env python3
# 01/01/2027 (v718): Palavras. Lê dev/glossario/*.txt e grava dev/src/glossario.json (mod_tela_palavras.js). Uso: python3 dev/glossario.py [--seco]
# Linha: id|Termo|formas|definição|exemplo|ref|par|diferença. Cabeçalho do arquivo: "# sigla|Nome do grupo".
#   formas: ";" separa alternativas, "/" é a alternância dentro dos parênteses, o resto é regex normal; "-" = aparece só na lista, não é marcada no texto
#   ref: "LEI-XXX N" (o artigo tem de existir no texto guardado); par: id do termo que se confunde; diferença: uma frase, de um dos dois lados
# onde.txt: em que lei a palavra tem este sentido. Confere sozinho; qualquer falha interrompe.
import glob, json, os, re, sys, unicodedata, random
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
F = json.load(open('fichas.json', encoding='utf8')); TJ = {f['id']: f.get('arts') or [] for f in F['fichas']}
REC = {'CPC': [(144, 155), (188, 275), (294, 311), (318, 538), (994, 1026)], 'CPP': [(251, 258), (261, 267), (274, 274), (351, 372), (394, 497), (531, 538), (541, 548), (574, 667)],
       'CP': [(293, 305), (307, 308), (311, 317), (319, 333), (336, 347), (357, 359)], 'CF': [(5, 13), (37, 41), (92, 92)], 'SP10261': [(1, 86), (171, 175), (239, 323)], '9099': [(3, 19), (60, 89)], '13146': [(1, 13), (34, 38)]}
LEIS = 'CPC CPP CP CF SP10261 8429 9099 12153 13146 1111 850 963 NS2 NS3A NS3B NS11 RI'.split(); _c = {}
def lei(i):
    if i not in _c:
        p = f'lei/LEI-{i}.json'; _c[i] = json.load(open(p, encoding='utf8'))['arts'] if os.path.exists(p) else TJ.get('LEI-' + i, [])
    return _c[i]
tx = lambda p: p[0] if isinstance(p, list) else p
def num(t):
    m = re.match(r'\s*(?:Art(?:igo)?s?\.?) ?([\d.]+)(?:º|°|o)?\s?(?:-([A-Z]+))?', t); return (m.group(1).replace('.', '') + ('-' + m.group(2) if m.group(2) else '')) if m else ''
def chave(a): return num(a[0]) or (num(tx(a[1][0])) if a[1] else '')
forma = lambda f: '|'.join('(?:' + x.replace('/', '|') + ')' if '/' in x or '|' in x else x for x in f.split(';'))
rx = lambda f: re.compile(r'(?<![A-Za-zÀ-ÿ])(?:' + forma(f) + r')(?![A-Za-zÀ-ÿ])', re.I)
sem = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if not unicodedata.combining(c))
VAZIAS = set('para pela pelo pelos pelas como quem quando sobre entre mais menos porque esse essa este esta isso cada outro outra outros outras ainda depois antes tambem sera pode podem deve muito pouco seja foram estao sempre nunca algo alguem aquele aquela qual quais seus suas dele dela deles delas uma umas num numa sem com por dos das nos nas que nao ato parte caso processo'.split())
raiz = lambda s: {w[:5] for w in re.findall(r'[a-z]{4,}', sem(s)) if w not in VAZIAS}
er, G, T = [], [], {}
for p in sorted(glob.glob('dev/glossario/[0-9]*.txt')):
    for i, l in enumerate(open(p, encoding='utf8').read().split('\n'), 1):
        if not l: continue
        if l[0] == '#': G.append(l[2:].split('|')); continue
        f = l.split('|')
        if len(f) != 8: er.append(f'{p}:{i} tem {len(f)} campos'); continue
        if f[0] in T: er.append(f'{p}:{i} id repetido {f[0]}'); continue
        T[f[0]] = dict(zip('id t f d e r p x'.split(), f), g=len(G) - 1)
P, O = {}, {}
for l in open('dev/glossario/onde.txt', encoding='utf8').read().split('\n'):
    if not l or l[0] == '#': continue
    k, *v = l.split(); (P if k[0] == '@' else O)[k.lstrip('@')] = ' '.join(v)
    if k[0] != '@' and k not in T: er.append('onde.txt: termo que não existe: ' + k)
    er += [f'onde.txt: lei {x} em {k}' for x in v if x != '*' and x.split(':')[0] not in LEIS]
TEM = {g[0]: P.get(g[0], '') for g in G}   # lp, ti e rl não têm lei: valem só na matéria delas
corpus = {}
def textos(w):   # textos do edital em que a palavra vale
    for x in (LEIS if w == '*' else w.split()):
        l, _, fx = x.partition(':'); a, b = (map(int, fx.split('-')) if fx else (0, 99999))
        for at in lei(l):
            k = chave(at); n = int(re.match(r'\d*', k).group(0) or 0)
            if a <= n <= b and (l not in REC or any(s <= n <= e for s, e in REC[l])): yield '\n'.join(tx(p) for p in at[1])
DIS = {'lp': 'LP', 'ti': 'TI', 'rl': 'RLM'}; QS = {v: '\n'.join(' '.join([q['e'], q['c']]) for q in F['questoes'] if not q.get('arq') and q['fi'].startswith(v)) for v in DIS.values()}
for k, o in T.items():
    g = G[o['g']][0]; par = T.get(o['p']); o['o'] = O.get(k, '')
    if o['p'] and not par: er.append(f'{k}: par {o["p"]} não existe'); continue
    if par and not o['x']:
        if par['p'] == k and par['x']: o['x'] = par['x']
        else: er.append(f'{k}: falta a diferença para {o["p"]}')
    if len(o['d']) > 165: er.append(f'{k}: definição longa ({len(o["d"])})')
    if o['r']:
        l, n = o['r'].split(' ')
        if not any(chave(a) == n for a in lei(l[4:])): er.append(f'{k}: artigo {o["r"]} não achado')
    o['n'] = 0
    if o['f'] == '-': continue
    try: r = rx(o['f'])
    except re.error as e: er.append(f'{k}: regex {e}'); continue
    o['n'] = len(r.findall(QS[DIS[g]])) if g in DIS else sum(len(r.findall(t)) for t in textos(o['o'] or TEM[g]))
if er: print('\n'.join(er)); sys.exit('GLOSSÁRIO COM FALHA')
# outras respostas do treino: o par, depois a família (nome parecido), depois o resto do grupo, sempre com definição que não se parece com a certa
IDS = list(T); rnd = random.Random(718); cl = lambda t: (re.search(r'(ar|er|ir|or)(-se)?$', sem(t).split(' ')[0]) or [''])[0][:2]
for k, o in T.items():
    me, nm = raiz(o['d']), raiz(o['t']); L = [x for x in IDS if x != k and x != o['p'] and T[x]['g'] == o['g']]
    fam = [x for x in L if raiz(T[x]['t']) & nm and len(raiz(T[x]['d']) & me) <= max(1, len(me) // 3)]
    res = [x for x in L if x not in fam and not raiz(T[x]['d']) & me and not raiz(T[x]['t']) & me and T[x]['p'] != k and cl(T[x]['t']) == cl(o['t']) and .45 < len(T[x]['d']) / len(o['d']) < 2.2]
    if len(res) < 4: res += [x for x in L if x not in fam + res and not raiz(T[x]['d']) & me]
    rnd.shuffle(fam); rnd.shuffle(res); o['z'] = [IDS.index(x) for x in ([o['p']] if o['p'] else []) + fam[:3] + res[:6]][:7]
    if len(o['z']) < 4: er.append(f'{k}: poucas respostas erradas ({len(o["z"])})')
if er: print('\n'.join(er)); sys.exit('GLOSSÁRIO COM FALHA')
S = {'g': [[g[0], g[1], TEM[g[0]]] for g in G], 't': [[k, o['g'], o['t'], '' if o['f'] == '-' else forma(o['f']), o['d'], o['e'], o['r'].replace(' ', '#'), IDS.index(o['p']) if o['p'] else -1, o['x'], o['o'], o['n'], o['z']] for k, o in T.items()]}
j = json.dumps(S, ensure_ascii=False, separators=(',', ':'))
if '--seco' not in sys.argv: open('dev/src/glossario.json', 'w', encoding='utf8').write(j)
print(len(T), 'palavras;', len(j.encode()) // 1024, 'KB;', 'sem ocorrência no edital:', ' '.join(k for k, o in T.items() if o['f'] != '-' and not o['n']))
