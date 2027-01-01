#!/usr/bin/env python3
# Compara o texto guardado (lei/*.json) com a página oficial baixada hoje (/tmp/leg/*.htm): o que apareceu, o que sumiu, notas novas
import re, sys, json, html, unicodedata
from html.parser import HTMLParser
SP = re.compile(r'\s+')
class P(HTMLParser):
    BL = {'p','div','tr','li','h1','h2','h3','h4','h5','blockquote','table','br','td','hr'}
    def __init__(s):
        super().__init__(convert_charrefs=True); s.out=[]; s.cur=[]; s.st=0; s.skip=0; s.stk=[]
    def fl(s):
        if s.cur: s.out.append(s.cur); s.cur=[]
    def handle_starttag(s,t,a):
        a=dict(a)
        if t in('script','style'): s.skip+=1
        if t in s.BL and t!='br': s.fl()
        if t=='br': s.cur.append((' ',s.st>0))
        strike = t in('strike','s','del') or 'line-through' in (a.get('style') or '').lower()
        if t not in('br','img','hr','meta','link','input','col','base','area','wbr'):
            s.stk.append((t,strike)); s.st+=strike
    def handle_endtag(s,t):
        if t in('script','style'): s.skip=max(0,s.skip-1)
        # fecha até achar a etiqueta
        for i in range(len(s.stk)-1,-1,-1):
            if s.stk[i][0]==t:
                # só fecha as de dentro se forem do mesmo bloco: html do Planalto vem torto; fecha só esta
                s.st-=s.stk[i][1]; del s.stk[i]; break
        if t in s.BL: s.fl()
    def handle_data(s,d):
        if not s.skip and d: s.cur.append((d,s.st>0))
def ler(f):
    b=open(f,'rb').read()
    for enc in ('utf-8','windows-1252'):
        try: t=b.decode(enc); break
        except UnicodeDecodeError: continue
    p=P(); p.feed(t); p.fl(); L=[]
    for c in p.out:
        viv=SP.sub(' ',''.join(x for x,k in c if not k)).strip(); mor=SP.sub(' ',''.join(x for x,k in c if k)).strip()
        if viv or mor: L.append((viv,mor))
    return L
def n(s):
    s=unicodedata.normalize('NFD',s).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+','',s)
if __name__=='__main__':
    L=ler(sys.argv[1]); print(len(L))
    for v,m in L[:int(sys.argv[2]) if len(sys.argv)>2 else 40]: print('V:',v[:200],'|| M:',m[:120])
