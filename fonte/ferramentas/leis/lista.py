import json,re,sys
sys.argv=[sys.argv[0]]+sys.argv[1:]
fi=sys.argv[1]; rs=[tuple(map(int,x.split('-'))) for x in sys.argv[2].split(',')]
fd=json.load(open('/root/w/b/fichas.json',encoding='utf-8'))
def first(q):
    m=re.search(r'\barts?\. ?(\d[\d.]*)',q['c']); return int(m.group(1).replace('.','')) if m else 0
L=[(first(q),q) for q in fd['questoes'] if q['fi']==fi and not q.get('arq')]
for n,q in sorted(L,key=lambda x:x[0]):
    if any(a<=n<=b for a,b in rs): print(n,'|',re.sub(r'(De acordo com|Nos termos d|Segundo|Conforme) ?[oa]? ?(Código de Processo (Penal|Civil)|CPP|CPC),? ?','',q['e'])[:105].replace('\n',' '),'>',q['a']['ABCDE'.index(q['gab'])][:70])
