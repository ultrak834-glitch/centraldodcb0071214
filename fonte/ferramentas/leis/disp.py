# uso: python3 disp.py LEI-X "ART" "regex do parágrafo" [LEI ART regex]...   imprime os parágrafos literais guardados
import json,re,sys
B='/root/w/b/'; F=None
def arts(l):
    global F
    try: return json.load(open(f'{B}lei/{l}.json',encoding='utf-8'))['arts']
    except FileNotFoundError:
        if F is None: F={f['id']:f for f in json.load(open(B+'fichas.json',encoding='utf-8'))['fichas']}
        return F[l]['arts']
def nk(s): return re.sub(r'[º°o\s.]','',s.lower().replace('artigo','').replace('art','').strip())
def acha(l,a):
    for r,ps in arts(l):
        m=re.match(r'^(?:Art(?:igo)?\.?\s*)(\d[\d.]*)\s*[º°o]?\s*(-[A-Z](?:-[A-Z])?)?',r)
        if m and (m[1].replace('.','')+(m[2] or ''))==a: return r,ps
    return None,[]
if __name__=='__main__':
    v=sys.argv[1:]
    for i in range(0,len(v),3):
        l,a,rx=v[i:i+3]; r,ps=acha(l,a); print('==',l,a,r)
        for j,p in enumerate(ps):
            if re.search(rx,p[0]): print(f'  [{j}]',p[0][:900],'  ##',(p[1] if len(p)>1 else '')[:120])
