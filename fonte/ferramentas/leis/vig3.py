#!/usr/bin/env python3
# só as novidades com nota (fora títulos), texto inteiro, com o artigo em que estão
import sys, re, json
sys.path.insert(0,'/root/w/ferr')
from vig import ler, n
from vig2 import limpa
def main(lei,f,minlen=0):
    d=json.load(open(f'/root/w/b/lei/{lei}.json',encoding='utf-8')); L=ler(f); G=''
    for rot,ps in d['arts']:
        for p in ps: G+=n(limpa(p[0])[0])
    art='?'
    for v,m in L:
        a=re.match(r'Art(?:igo)?\.?\s*([\d.]+)\s*[º°o]?(-[A-Z]+)?',v or m)
        if a: art=a.group(0)
        if not v: continue
        t,nt=limpa(v); k=n(t)
        if k in G: 
            continue
        if re.match(r'(T[ÍI]TULO|CAP[ÍI]TULO|Se[çc][ãa]o|Subse|LIVRO|D[AOE]S? |Disposi|DISPOSI)',v): continue
        print(f'[{art}]',v[:int(minlen) or 2000]); print()
main(*sys.argv[1:])
