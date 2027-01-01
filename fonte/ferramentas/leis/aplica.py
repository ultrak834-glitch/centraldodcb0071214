#!/usr/bin/env python3
# Aplica ao texto guardado os artigos mudados, tirados da página oficial de hoje.
# uso: aplica.py LEI-CF cf.htm "5,7,15,..." "144-A,144-B" [--grava]
import sys,re,json
sys.path.insert(0,'/root/w/ferr')
from vig import n
from regen import pagina,chave
lei,f,alvos,novos=sys.argv[1:5]; grava='--grava' in sys.argv
p=f'/root/w/b/lei/{lei}.json'; d=json.load(open(p,encoding='utf-8')); pg={}
for k,l in pagina(f): pg.setdefault(k,l)
TIT=re.compile(r'^(CAP[IÍ]T|T[ÍI]TUL|Se[çc][ãa]o|SE[ÇC][ÃA]O|LIVRO|PARTE|Subse|SUBSE|D[AaOoEe][Ss]? [A-ZÁÉÍÓÚÂÊÔÃÕÇ])')
from regen import sep
base=lambda t: re.sub(r'(vigencia|producaodeefeito|regulamento)+$','',n(sep(t)[0]))
def num(s):
    m=re.match(r'(\d+)(-[A-Z]+)?$',s); return (m[1],m[2] or '')
def limpa(ps):
    while ps and (not ps[-1][0] or TIT.match(ps[-1][0])): ps=ps[:-1]
    return [x for x in ps if x[0]]
def conserta(x):
    t,nt=x
    t=re.sub(r'\s*\(Revogado\)\.+$',' (Revogado).',t)
    return [t,nt]
if __name__!="__main__": raise SystemExit
arts=d['arts']; ix={chave(a[0]):i for i,a in enumerate(arts) if chave(a[0])}
for a in [x for x in alvos.split(',') if x]:
    k=num(a); i=ix[k]; old=arts[i][1]; po={base(x[0]):x for x in old}
    novo=[]; ent=[]
    for x in limpa(pg[k]):
        y=po.get(base(x[0]))
        if y: novo.append(y)
        else: z=conserta(x); novo.append(z); ent.append(z)
    usados={base(x[0]) for x in novo}; saiu=[x for x in old if base(x[0]) not in usados]
    print('==',arts[i][0],len(old),'->',len(novo)); [print('   -',x[0][:150],'|',x[1][:60]) for x in saiu]; [print('   +',x[0][:150],'|',x[1][:70]) for x in ent]
    arts[i][1]=novo
for a in [x for x in novos.split(',') if x]:
    k=num(a); ps=[conserta(x) for x in limpa(pg[k])]
    # posição: depois do último artigo com número menor ou igual
    pos=max(i for i,x in enumerate(arts) if chave(x[0]) and (int(chave(x[0])[0]),chave(x[0])[1])<(int(k[0]),k[1]))+1
    arts.insert(pos,[f'Art. {int(k[0]):,}'.replace(',','.')+k[1],ps]); print('++ novo',arts[pos][0],len(ps),'depois de',arts[pos-1][0])
if grava and '--so-teste' not in sys.argv:
    json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':')); print('gravado',p)
