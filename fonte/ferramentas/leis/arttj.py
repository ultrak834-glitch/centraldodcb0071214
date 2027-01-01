# arttj.py LEI-850 2,6,7 [larg]: mostra o texto dos artigos das normas do TJSP guardadas em fichas.json (campo arts)
import json,re,sys
f=json.load(open('/root/w/b/fichas.json',encoding='utf-8'))
l=sys.argv[1]; want=set(sys.argv[2].split(',')); larg=int(sys.argv[3]) if len(sys.argv)>3 else 700
def num(t):
    m=re.match(r'\s*(?:Art(?:igo)?\.?) ?([\d.]+)(?:º|°|o)?(-[A-Z]+)?',t); return (m.group(1).replace('.','')+(m.group(2) or '')) if m else None
for fi in f['fichas']:
    if fi.get('id')!=l: continue
    for a in fi['arts']:
        t=a[0] if isinstance(a,list) else a.get('t','')
        if num(t) in want or '*' in want:
            ps=a[1] if isinstance(a,list) else a.get('ps')
            print('\n'.join((p[0] if isinstance(p,list) else str(p))[:larg] for p in ps)); print()
