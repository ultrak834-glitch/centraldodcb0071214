# uso: python3 incisos.py LEI-CF "5,6,7" [--tudo]   inciso e parágrafo do recorte sem questão que os cite (mesma leitura da tela: mod_incisos.js)
# Só conta o que vem logo depois de "art. N" na citação (comentário ou enunciado): "V" ou "X" soltos no meio do texto não valem como inciso.
import json,re,sys
B='/root/w/b/'; L=sys.argv[1]; AR=sys.argv[2].split(','); tudo='--tudo' in sys.argv
F=json.load(open(B+'fichas.json',encoding='utf-8')); Q=[q for q in F['questoes'] if not q.get('arq') and (q['fi']==L or q['fi'] in sys.argv[3:])]
d=json.load(open(B+'lei/'+L+'.json',encoding='utf-8'))
V={'I':1,'V':5,'X':10,'L':50,'C':100}
def num(r): return sum(-V[a] if i+1<len(r) and V[r[i+1]]>V[a] else V[a] for i,a in enumerate(r))
def rom(n):
    s=''
    for v,r in [(100,'C'),(90,'XC'),(50,'L'),(40,'XL'),(10,'X'),(9,'IX'),(5,'V'),(4,'IV'),(1,'I')]:
        while n>=v: s+=r; n-=v
    return s
def art(t):
    m=re.match(r'Art(?:\.|igo) ?([\d.]+)\s*(?:º|°|o)?(-[A-Z]+)?',t); return (m.group(1).replace('.','')+(m.group(2) or '')) if m else None
def disp(tx,k):
    out=set(); t=re.sub(r'[“"‘][a-z][”"’]','',tx)
    for m in re.finditer(r'\b[Aa]rts?\.?\s*(\d[\d.]*)\s*(?:[º°]|o\b)?(-[A-Z]{1,2}\b)?',t):
        if m.group(1).replace('.','')+(m.group(2) or '')!=k: continue
        s=re.split(r'[:;“”"=()]| — | - |\.\s|\b[Aa]rts?\b',t[m.end():m.end()+90])[0]; i=re.search(r'§|[Pp]arágrafo único',s); antes=s[:i.start()] if i else s; n0=len(out)
        for x in re.finditer(r'(?<![^\W\d_])(?<!-)([IVXLC]+(?:-[A-Z])?)(?:\s+a\s+([IVXLC]+))?(?![^\W\d_]|-)',antes):
            out|={rom(n) for n in range(num(x.group(1)),num(x.group(2))+1)} if x.group(2) else {x.group(1)}
        for x in re.finditer(r'§§?\s*((?:\d+\s*[º°o]?(?:-[A-Z]\b)?\s*(?:(?:,|e|a)\s*(?=\d))?)+)',s):
            for y in re.split(r'\s*(?:,|\be\b)\s*',x.group(1)):
                z=re.search(r'(\d+)\s*[º°o]?(-[A-Z])?(?:\s*a\s*(\d+)\s*[º°o]?(-[A-Z])?)?',y)
                if z and z.group(2) and z.group(4): out|={'§ %s-%s'%(z.group(1),chr(c)) for c in range(ord(z.group(2)[1]),ord(z.group(4)[1])+1)}
                elif z: out|={'§ %d'%n for n in range(int(z.group(1)),int(z.group(3))+1)} if z.group(3) else {'§ '+z.group(1)+(z.group(2) or '')}
        if re.search(r'[Pp]arágrafo único',s): out.add('§ ú')
        if len(out)==n0: out.add('caput')
    return out
for t,ps in d['arts']:
    n=art(t)
    if n not in AR: continue
    C={}
    for q in Q:
        for k in disp(q.get('c','')[:260],n)|(disp(q['e'],n)-{'caput'}): C.setdefault(k,[]).append(q['id'])
    sem=[]; par=''; tot=0
    for p in ps:
        x=p[0]; f=p[3] if len(p)>3 else 0
        g=re.match(r'^§\s*(\d+)\s*[º°o]?\s*(-[A-Z])?',x); u=re.match(r'^Parágrafo único',x); r=re.match(r'^([IVXLC]+(?:-[A-Z](?=\s*[-–—]))?)\s*[-–—]',x)
        if g: par=k='§ '+g.group(1)+(g.group(2) or '')
        elif u: par=k='§ ú'
        elif r and not par: k=r.group(1)
        else: continue
        if f==1 or re.match(r'^(?:§\s*\d+\S*|[IVXLC]+(?:-[A-Z])?|Parágrafo único)\s*[-–—.]*\s*\(?(?:[Rr]evogad|[Vv]etad)',x): continue
        tot+=1
        if tudo or not C.get(k): sem.append(f'  {k:<8}{len(C.get(k,[])):>3}  {x[:170]}')
    nq=len({i for v in C.values() for i in v})
    if sem or tudo or not nq: print(f'\n== {t} · {nq} questões · {tot} itens'); print('\n'.join(sem))
