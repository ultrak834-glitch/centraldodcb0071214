# faltam.py <LEI> <FI>: artigos de uma norma do TJSP sem questão (pelo comentário), contando fichas.json e /root/w/novas3
import json,re,sys,glob
F=json.load(open('/root/w/b/fichas.json',encoding='utf-8')); L,FI=sys.argv[1],sys.argv[2]
def chave(s): return re.sub(r'[^\dA-Z]','',s.replace('º','').replace('°','').upper())
cit=set()
def soma(c):
    for m in re.finditer(r'\b[Aa]rts?\. ?((?:\d[\d.]*º?(?:-[A-Z])?(?:, §+ [^,;:]*?| *, | e | a |, )?)+)',c):
        for n in re.findall(r'\d[\d.]*(?:-[A-Z])?',m.group(1)): cit.add(chave(n.rstrip('.')))
for q in F['questoes']:
    if not q.get('x') and q['fi'] in (FI,L): soma(q['c'])
for a in glob.glob('/root/w/novas3/*.txt'):
    fi=None
    for ln in open(a,encoding='utf-8'):
        if ln.startswith('# '): fi=ln.split()[2]
        elif ln.startswith('= ') and fi in (FI,L): soma(ln[2:])
d=next(f for f in F['fichas'] if f['id']==L)
falt=[]
for t,ps in d['arts']:
    m=re.search(r'(\d[\d.]*)(?:º|°)?(-[A-Z])?',t)
    if not m: continue
    k=chave(m.group(1)+(m.group(2) or ''))
    tx=' '.join(p[0] for p in ps)
    if k in cit: continue
    if re.search(r'^.{0,30}(Revogado|REVOGADO)',tx): continue
    falt.append((t,len(tx)))
print(len(falt),'de',len(d['arts'])); print(' '.join(f'{t}({n})' for t,n in falt))
