#!/usr/bin/env python3
# Refaz os artigos de uma lei a partir da página oficial de hoje, no formato guardado [[rotulo, [[texto, nota], ...]], ...]
# uso: regen.py LEI-CPP cpp.htm [--grava]   -> lista os artigos que mudaram; com --grava troca só esses
import sys,re,json
sys.path.insert(0,'/root/w/ferr')
from vig import ler,n
NT=re.compile(r'\(((?:Reda[çc][ãa]o dada|Inclu[íi]d|Acrescent|Revogad|Vide|V[íi]de|Vig[êe]ncia|Renumerad|Promulga|Regulamento|Suprimid|Alterad|Restabelec|Declarad|Produ[çc][ãa]o|Convers|Revig|Regulam|Suspens)[^()]*(?:\([^()]*\)[^()]*)*)\)',re.I)
ART=re.compile(r'^Art\.?\s*(\d[\d.]*)\s*([º°o])?\s*(-[A-Z]{1,2})?')
def chave(s):
    m=ART.match(s.replace('\u00a0',' '))
    return (m[1].replace('.',''),m[3] or '') if m else None
def sep(v):
    nt=[]; 
    def f(m):
        x=re.sub(r'\s+',' ',m[1]).strip()
        if re.match(r'(?i)revogad[oa]?\.?$',x): return m[0]
        nt.append(x); return ' '
    t=NT.sub(f,v); t=re.sub(r'\s+([;:.,])',r'\1',re.sub(r'\s+',' ',t)).strip()
    return [t,'; '.join(nt)]
def pagina(f,fim=None):
    A=[];cur=None
    for v,m in ler(f):
        k=chave(v) if v else None
        if v and re.match(r'(ATO DAS DISPOSI|ADCT)',v): break
        if k: cur=(k,[]); A.append(cur)
        if cur and v: cur[1].append(sep(v))
    return A
def main(lei,f,grava=False):
    p=f'/root/w/b/lei/{lei}.json'; d=json.load(open(p,encoding='utf-8')); pg={}
    for k,l in pagina(f): pg.setdefault(k,l)
    igual=0;dif=[];semp=[]
    for i,(rot,ps) in enumerate(d['arts']):
        k=chave(rot)
        if not k: continue
        if k not in pg: semp.append(rot); continue
        a=[n(x[0]) for x in ps]; b=[n(x[0]) for x in pg[k]]
        # a página traz títulos depois do último parágrafo: compara como conjunto na ordem
        fa=[x for x in a if x not in set(b)]; fb=[y for x,y in zip(b,pg[k]) if x and x not in set(a) and not re.match(r'^(CAP|T[ÍI]T|Se[çc]|SE[ÇC]|LIVRO|PARTE|D[AOE]S? [A-ZÁÉÍÓÚÂÊÔÃÕÇ]|Subse|SUBSE|Disposi|DISPOSI)',y[0])]
        if fa or fb: dif.append((i,rot,fa,fb))
        else: igual+=1
    print(lei,'iguais',igual,'diferentes',len(dif),'sem na página',semp[:10])
    novos=[k for k in pg if not any(chave(r)==k for r,_ in d['arts'])]; print('artigos novos:',novos[:20])
    return d,pg,dif,p
if __name__=='__main__':
    d,pg,dif,p=main(sys.argv[1],sys.argv[2])
    for i,rot,fa,fb in dif[:60]: print(' ',rot,'| saiu:',[x[:90] for x in fa],'| entrou:',[(y[0][:110],y[1][:70]) for y in fb])
