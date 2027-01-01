#!/usr/bin/env python3
# Regimento do TJ-SP: PDF atual (pdftotext -layout) x texto guardado na ficha LEI-RI, artigo por artigo, comparação exata
import re,sys,json,difflib
sys.path.insert(0,'/root/w/ferr')
from vig import n
NOTA=re.compile(r'\((?:Reda[çc][ãa]o|Inclu[íi]d|Revogad|Suprimid|Acrescentad|Renumerad|Alterad|Vide|Nova reda)[^()]*(?:\([^()]*\)[^()]*)*\)',re.I)
def artigos(f='/tmp/leg/ri.txt'):
    L=open(f,encoding='utf-8').read().replace('\f','\n').split('\n')
    i0=max(i for i,l in enumerate(L) if re.match(r'\s*Art\. 1º[. ]',l) and i<1200)
    A=[];cur=None
    for l in L[i0:]:
        s=re.sub(r'\s+',' ',l).strip()
        if not s or re.fullmatch(r'\d{1,3}',s): 
            if cur: cur[1].append('')
            continue
        m=re.match(r'Art\.\s*(\d+)\s*[º°o]?\s*(-[A-Z])?\s*[-.–]?\s',s+' ')
        if m and l.startswith(('  ','\t','Art')) : 
            k=(int(m[1]),m[2] or '')
            if not A or k>A[-1][0]: cur=(k,[]); A.append(cur)
        if cur: cur[1].append(s)
    return A
def guardado():
    F=json.load(open('/root/w/b/fichas.json',encoding='utf-8')); r=next(f for f in F['fichas'] if f['id']=='LEI-RI'); G={}
    for rot,ps in r['arts']:
        m=re.match(r'Art\. (\d+)[º°]?(-[A-Z])?',rot)
        if m: G[(int(m[1]),m[2] or '')]=ps
    return G
if __name__=='__main__':
    P=artigos(); G=guardado(); print(len(P),len(G),'só no PDF',[k for k,_ in P if k not in G],'só no guardado',[k for k in G if k not in dict(P)])
    d=0
    for k,ls in P:
        t=' '.join(x for x in ls if x)
        a=n(NOTA.sub(' ',t)); g=' '.join(x[0] for x in G.get(k,[])); b=n(NOTA.sub(' ',g))
        if a!=b:
            sm=difflib.SequenceMatcher(None,b,a,autojunk=False); op=[(o,b[i:j],a[p:q]) for o,i,j,p,q in sm.get_opcodes() if o!='equal']
            d+=1; print(k,[(o[0],o[1][:60],o[2][:90]) for o in op][:4],len(op))
    print('diferentes',d)
MARCA=re.compile(r'^(§\s*\d+\s*[º°o]?|Par[áa]grafo [úu]nico|[IVXL]+\s*[-–]|[a-z]\)|Art\.)')
TITULO=re.compile(r'^(Se[çc][ãa]o|Subse[çc][ãa]o|Cap[íi]tulo|T[íi]tulo)\s+([IVXL]+\b|[úÚ]nic)',re.I)
def paras(ls):
    P=[]; 
    for s in ls:
        if not s: continue
        if TITULO.match(s): break
        if MARCA.match(s) and not (P and re.search(r'(\bart\.|\barts\.|\be|\bdo|\bno|\bnº|\bdos|,)$',P[-1])): P.append(s)
        elif P: P[-1]+=' '+s
    out=[]
    for t in P:
        t=re.sub(r'\s+',' ',t); nt=[re.sub(r'\s+',' ',m[0][1:-1]).strip() for m in NOTA.finditer(t)]
        t=re.sub(r'\s+([;:.,])',r'\1',re.sub(r'\s+',' ',NOTA.sub(' ',t))).strip()
        out.append([t,'; '.join(nt)])
    return out
