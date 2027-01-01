#!/usr/bin/env python3
# 01/01/2027 (v720): Palavra no contexto. Lê dev/vocab/*.txt e refaz, em fichas.json, as questões zv-<palavra>-1 e -2. Uso: python3 dev/vocab.py [--seco]
#   verbos.txt e nomes.txt: palavra|frase A com *palavra*|sentido A|erradas A|frase B com *palavra*|sentido B|erradas B (cada frase vira uma questão "sig"; a 5ª alternativa é o sentido da outra frase)
#   sinonimos.txt: palavra|frase|sinônimo|antônimo|erradas (a 1ª questão pede o mesmo sentido, a 2ª o contrário; "s:" só entra na 1ª, "a:" só na 2ª)
#   erradas, separadas por ";": x=motivo | !x = diz o contrário | @x = forma do outro sentido, quando a flexão muda
# O id não muda: é a chave da agenda da ferramenta (mod_tela_contexto.js) e das respostas dadas. Palavra nova vai no fim do arquivo dela.
import json, os, random, re, sys, unicodedata
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
sem = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if not unicodedata.combining(c))
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', sem(s)).strip('-')
SRC, er, S, vis = 'Item escrito para este treino em 01/01/2027', [], [], set()
def linhas(a):
    for i, l in enumerate(open(f'dev/vocab/{a}.txt', encoding='utf8').read().split('\n'), 1):
        if l and l[0] != '#': yield f'{a}:{i}', l.split('|')
def frase(o, f):   # a palavra em maiúsculas, aspas de dentro simples
    if len(re.findall(r'\*[^*]+\*', f)) != 1: er.append(f'{o}: falta *palavra*'); return f, ''
    w = re.search(r'\*([^*]+)\*', f).group(1); return re.sub(r'\*[^*]+\*', w.upper(), f).replace('“', '‘').replace('”', '’'), w
def erradas(o, t):
    L = []
    for x in filter(None, (y.strip() for y in t.split(';'))):
        k = ''
        if x[:2] in ('s:', 'a:'): k, x = x[0], x[2:]
        if x[0] == '!': L.append((x[1:], 'Diz o contrário.', k)); continue
        if x[0] == '@': L.append((x[1:], '@', k)); continue
        if '=' not in x: er.append(f'{o}: sem motivo em "{x}"'); continue
        a, b = x.split('=', 1); L.append((a.strip(), b.strip().rstrip('.') + '.', k))
    return L
def junta(o, ident, e, certa, L, c, as_):
    if len(L) != 4: er.append(f'{o}: {len(L)} erradas em {ident}'); return
    S.append({'id': ident, 'e': e, 'certa': certa, 'L': L, 'c': c, 'as': as_, 'o': o})
sp = lambda f: f[:-1] if f.endswith('.') else f
def dois(a):
    for o, f in linhas(a):
        if len(f) != 7: er.append(f'{o}: {len(f)} campos'); continue
        k = slug(f[0])
        if k in vis: er.append(f'{o}: palavra repetida {k}'); continue
        vis.add(k); (fa, wa), (fb, wb) = frase(o, f[1]), frase(o, f[4])
        for n, (x, w, s, t, y, v, z) in enumerate([(fa, wa, f[2], f[3], fb, wb, f[5]), (fb, wb, f[5], f[6], fa, wa, f[2])], 1):
            L = erradas(o, t); mt = f'Seria esse o sentido em “{sp(y.replace(v.upper(), v))}”.'
            if any(m == '@' for _, m, _ in L): L = [(a_, mt if m == '@' else m, k_) for a_, m, k_ in L]
            else: L.append((z, mt, ''))
            e = f'Em “{sp(x)}”, o termo destacado significa, no contexto,' if (len(S) // 2 + n) % 2 else f'Considere a frase: “{x}” No contexto, a palavra destacada tem o sentido de'
            junta(o, f'zv-{k}-{n}', e, s, [q[:2] for q in L], f'“{w[0].upper() + w[1:]}”, aqui, quer dizer “{s}”. Já em “{sp(y.replace(v.upper(), v))}”, é “{z}”.', 'sig')
dois('verbos'); dois('nomes')
for o, f in linhas('sinonimos'):
    if len(f) != 5: er.append(f'{o}: {len(f)} campos'); continue
    k = slug(f[0])
    if k in vis: er.append(f'{o}: palavra repetida {k}'); continue
    vis.add(k); x, w = frase(o, f[1]); L = erradas(o, f[4]); c = f'“{w[0].upper() + w[1:]}” é o mesmo que “{f[2]}”. O contrário é “{f[3]}”.'
    junta(o, f'zv-{k}-1', f'Em “{sp(x)}”, a palavra destacada tem o mesmo sentido de', f[2], [(f[3], 'Diz o contrário.')] + [q[:2] for q in L if q[2] != 'a'], c, 'sin')
    junta(o, f'zv-{k}-2', f'Considere a frase: “{x}” Um antônimo da palavra destacada é', f[3], [(f[2], 'É sinônimo, e a questão pede o contrário.')] + [q[:2] for q in L if q[2] != 's'], c, 'sin')
# gabaritos equilibrados, ordem fixa por semente; a certa não pode se entregar pelo tamanho
rnd = random.Random(720); G = []; Q = []
while len(G) < len(S): b = list('ABCDE'); rnd.shuffle(b); G += b
comp = lac = 0
for g, s in zip(G, S):
    L = s['L'][:]; random.Random(s['id']).shuffle(L); i = 'ABCDE'.index(g); ops = [a for a, _ in L[:i]] + [s['certa']] + [a for a, _ in L[i:]]; mot = {a: m for a, m in L}
    if len({sem(x) for x in ops}) != 5: er.append(f'{s["o"]}: alternativa repetida em {s["id"]}: {ops}')
    t = sorted((len(x) for x in ops if x != s['certa']), reverse=True); n = len(s['certa']); comp += n > t[0]
    if n >= t[0] * 1.3 and n >= t[0] + 8: er.append(f'{s["o"]}: a certa se entrega pelo tamanho em {s["id"]}: {ops}')
    if len(s['e']) > 210: er.append(f'{s["o"]}: enunciado longo ({len(s["e"])})')
    Q.append({'id': s['id'], 'g': 'LP', 'e': s['e'], 'a': [x + '.' for x in ops], 'gab': g, 'c': s['c'], 'fi': 'LPV-6', 'src': SRC, 'as': s['as'], 'p': {'ABCDE'[j]: mot[x] for j, x in enumerate(ops) if x != s['certa']}})
if comp > .3 * len(S): er.append(f'a certa é a mais comprida em {comp} de {len(S)}')
if er: print('\n'.join(er)); sys.exit('VOCABULÁRIO COM FALHA')
F = json.load(open('fichas.json', encoding='utf8')); velhas = {q['id']: q for q in F['questoes'] if q['id'].startswith('zv-')}
sumiu = set(velhas) - {q['id'] for q in Q}
if sumiu: print('saíram:', ' '.join(sorted(sumiu)[:20]))
F['questoes'] = [q for q in F['questoes'] if not q['id'].startswith('zv-')] + Q
if '--seco' not in sys.argv: json.dump(F, open('fichas.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(len(vis), 'palavras;', len(Q), 'questões;', sum(len(json.dumps(q, ensure_ascii=False).encode()) for q in Q) // 1024, 'KB; certa mais comprida em', comp)
