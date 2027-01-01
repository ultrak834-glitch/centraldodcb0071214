# cit.py <pares.json>: [[id, velho, novo]…] troca um trecho do comentário (c) de questões de fichas.json; falha se o trecho não aparecer 1 vez
import json,sys
P='/root/w/b/fichas.json'; F=json.load(open(P,encoding='utf-8')); Q={q['id']:q for q in F['questoes']}
for i,v,n in json.load(open(sys.argv[1],encoding='utf-8')):
    q=Q[i]; assert q['c'].count(v)==1,(i,v,q['c']); q['c']=q['c'].replace(v,n)
open(P,'w',encoding='utf-8').write(json.dumps(F,ensure_ascii=False,separators=(',',':'))); print('ok')
