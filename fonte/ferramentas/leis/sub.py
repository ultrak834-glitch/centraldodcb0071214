# sub.py <arquivo> <pares.txt>: troca trechos exatos (cada par: linha "< velho" e linha "> novo"); falha se o velho não aparecer 1 vez
import sys
s=open(sys.argv[1],encoding='utf-8').read(); v=None; n=0
for ln in open(sys.argv[2],encoding='utf-8'):
    ln=ln.rstrip('\n')
    if ln.startswith('< '): v=ln[2:]
    elif ln.startswith('> '):
        assert s.count(v)==1,(s.count(v),v); s=s.replace(v,ln[2:]); n+=1
open(sys.argv[1],'w',encoding='utf-8').write(s); print(n,'trocas')
