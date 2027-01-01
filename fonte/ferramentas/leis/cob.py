import json,re,sys
from collections import Counter,defaultdict
fd=json.load(open('/root/w/b/fichas.json',encoding='utf-8')); Q=[q for q in fd['questoes'] if not q.get('arq')]
LEI={'LEI-CP':[(293,305),(307,308),(311,311),(312,317),(319,333),(336,337),(339,347),(357,357),(359,359)],
'LEI-CPP':[(251,258),(261,267),(274,274),(351,372),(394,497),(531,538),(541,548),(574,667)],
'LEI-CPC':[(144,155),(188,275),(294,311),(318,538),(994,1026)],
'LEI-CF':[(5,13),(37,41),(92,92)],'LEI-9099':[(3,19),(60,83),(88,89)],'LEI-12153':[(1,28)],'LEI-SP10261':[(1,86),(171,175),(239,323)],'LEI-8429':[(1,25)],'LEI-13146':[(1,13),(34,38)]}
def arts(q):
    t=' '.join(str(q.get(k) or '') for k in ('src','c','e'))
    L=[]
    for m in re.finditer(r'\b[Aa]rts?\.?\s*((?:\d[\d.]*(?:-[A-Z])?\s*[º°o]?(?:\s*,\s*§+\s*[\dº°, e]+|\s*,\s*[IVXLC]+\b)?(?:\s*(?:,|e|a|c/c)\s*)?)+)',t):
        for n in re.finditer(r'(?<![§\d.])(\d[\d.]*)(-[A-Z])?',m.group(1)): 
            try: L.append((int(n.group(1).replace('.','').strip() or 0),n.group(2) or ''))
            except: pass
    return L
C=defaultdict(Counter)
for q in Q:
    if q['fi'] in LEI:
        s=set(arts(q)); 
        for a,x in s: C[q['fi']][(a,x)]+=1
import os
for l,rs in LEI.items():
    lei=json.load(open('/root/w/b/lei/'+l+'.json',encoding='utf-8'))
    # estrutura
    if l=='LEI-CP' and len(sys.argv)>1: print(str(lei)[:600])
    tot=0; z=[]
    for a,b in rs:
        for n in range(a,b+1):
            tot+=1; c=sum(v for (k,x),v in C[l].items() if k==n)
            if c==0: z.append(n)
    print(l,'questões',sum(1 for q in Q if q['fi']==l),'artigos',tot,'sem questão',len(z),z)
print()
IT={'CP 293-305 (30,8)':('LEI-CP',[(293,305)]),'CP 307,308,311-A (28,8)':('LEI-CP',[(307,308),(311,311)]),'CP 312-317 (15,4)':('LEI-CP',[(312,317)]),'CP 319-327 (7,7)':('LEI-CP',[(319,327)]),'CP 328-337 (5,8)':('LEI-CP',[(328,337)]),'CP 339-359 (11,5)':('LEI-CP',[(339,359)]),
'CPP 251-258,274 (17,7)':('LEI-CPP',[(251,258),(274,274)]),'CPP 261-267 (11,3)':('LEI-CPP',[(261,267)]),'CPP 351-372 (16,1)':('LEI-CPP',[(351,372)]),'CPP 394-405 (22,6)':('LEI-CPP',[(394,405)]),'CPP 406-497 (6,5)':('LEI-CPP',[(406,497)]),'CPP 531-548 (0)':('LEI-CPP',[(531,548)]),'CPP 574-646 (8,1)':('LEI-CPP',[(574,646)]),'CPP 647-667 (1,6)':('LEI-CPP',[(647,667)]),
'CPC 144-155 (9,7)':('LEI-CPC',[(144,155)]),'CPC 188-235 (11,3)':('LEI-CPC',[(188,235)]),'CPC 236-275 (4,8)':('LEI-CPC',[(236,275)]),'CPC 294-311 (9,7)':('LEI-CPC',[(294,311)]),'CPC 318-357 (4,8)':('LEI-CPC',[(318,357)]),'CPC 358-508 (3,2)':('LEI-CPC',[(358,508)]),'CPC 509-538 (8,1)':('LEI-CPC',[(509,538)]),'CPC 994-1026 (16,1)':('LEI-CPC',[(994,1026)]),
'CF 5 dir':('LEI-CF',[(5,5)]),'CF 6-11':('LEI-CF',[(6,11)]),'CF 12-13':('LEI-CF',[(12,13)]),'CF 37-38':('LEI-CF',[(37,38)]),'CF 39-41':('LEI-CF',[(39,41)]),'CF 92':('LEI-CF',[(92,92)])}
for k,(l,rs) in IT.items():
    ids=set()
    for q in Q:
        if q['fi']==l:
            A=arts(q)
            if A and any(a<=A[0][0]<=b for a,b in rs): ids.add(q['id'])
    c={n:sum(v for (x,_),v in C[l].items() if x==n) for a,b in rs for n in range(a,b+1)}
    print(k,len(ids),' poucas:',[n for n,v in c.items() if v==1][:40])
