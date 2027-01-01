#!/usr/bin/env python3
# lista, no recorte do edital, os parágrafos com nota de 2023 em diante (guardado)
import json,re,sys
B='/root/w/b/'
REC={'LEI-CP':'293-305,307-308,311-A,312-317,319-333,336-337,339-347,357,359','LEI-CPP':'251-258,261-267,274,351-372,394-497,531-538,541-548,574-667','LEI-CPC':'144-155,188-275,294-311,318-538,994-1026','LEI-CF':'5-13,37-41,92','LEI-9099':'3-19,60-83,88-89','LEI-12153':'1-28','LEI-SP10261':'1-86,171-175,239-323','LEI-8429':'1-25','LEI-13146':'1-13,34-38','LEI-1111':'1-60','LEI-850':'1-60','LEI-963':'1-60','LEI-RI':'1-300'}
def dentro(l,rot):
    m=re.match(r'Art\. ([\d.]+)[º°]?(-[A-Z]{1,2})?$',rot)
    if not m: return False
    n=int(m[1].replace('.','')); s=m[2] or ''
    for p in REC[l].split(','):
        if '-' in p and not re.search(r'[A-Z]',p):
            a,b=map(int,p.split('-'))
            if a<=n<=b: return True
        elif p==f'{n}{s}' : return True
        elif p==str(n): return True
    return False
def arts(l):
    import os
    if os.path.exists(B+f'lei/{l}.json'): return json.load(open(B+f'lei/{l}.json',encoding='utf-8'))['arts']
    return next(f for f in json.load(open(B+'fichas.json',encoding='utf-8'))['fichas'] if f['id']==l)['arts']
if __name__=='__main__':
    for l in (sys.argv[1].split(',') if len(sys.argv)>1 else REC):
        for rot,ps in arts(l):
            if not dentro(l,rot): continue
            for x in ps:
                if re.search(r'(202[3-7])\b',x[1] or ''): print(l,rot,'|',x[0][:int(sys.argv[2]) if len(sys.argv)>2 else 330],'|',x[1][:120])
