#!/usr/bin/env python3
# uso: vig2.py LEI-CP cp.htm  -> diferenças entre o guardado e a página de hoje
import sys, re, json
sys.path.insert(0,'/root/w/ferr')
from vig import ler, n
NOTA=re.compile(r'\((?:Reda[çc][ãa]o dada|Inclu[íi]d|Acrescent|Revogad|Vide|Vig[êe]ncia|Renumerad|Promulga|Regulamento|Express[ãa]o|Par[áa]grafo|Artigo|Inciso|Al[íi]nea|Produ[çc][ãa]o|Suprimid|Alterad|Restabelec|Partes? mantid|Mensagem|Vetad|NR|Convers|Del[íi]be|Declarad|Suspens|Revig|Efic[áa]cia|V[íi]de|Veto|Regulam|Texto|T[íi]tulo|Cap[íi]tulo|Se[çc][ãa]o|Reda[çc][ãa]o|Dada|Pena|Derrog|Prazo|Rejeit|Ver |C[óo]digo|ADI|ADPF|Medida|Decreto|Lei )[^()]*(?:\([^()]*\)[^()]*)*\)',re.I)
def limpa(s):
    notas=[m.group(0) for m in NOTA.finditer(s)]
    return NOTA.sub(' ',s), notas
def main(lei,f):
    d=json.load(open(f'/root/w/b/lei/{lei}.json',encoding='utf-8')); L=ler(f)
    pag=[]
    for v,m in L:
        if not v: continue
        t,nt=limpa(v); k=n(t)
        if k: pag.append((k,v,nt))
    K=''.join(k for k,_,_ in pag)
    g=[]
    for rot,ps in d['arts']:
        for p in ps:
            t,_=limpa(p[0]); k=n(t)
            if k: g.append((k,rot,p))
    G=''.join(k for k,_,_ in g)
    fora=[(rot,p) for k,rot,p in g if k not in K]
    novo=[(v) for k,v,nt in pag if k not in G and len(k)>6]
    print(f'{lei}: guardado {len(g)} dispositivos; página {len(pag)}')
    print('--- no guardado e não na página:',len(fora))
    for rot,p in fora[:60]: print('  ',rot,'|',p[0][:230],'|',(p[1] or '')[:120])
    print('--- na página e não no guardado:',len(novo))
    for v in novo[:80]: print('  ',v[:260])
if __name__=='__main__': main(sys.argv[1],sys.argv[2])
