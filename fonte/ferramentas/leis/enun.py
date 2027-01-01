# enun.py <FI> [larg]: enunciado e certa das questões ativas de uma ficha
import json,sys
F=json.load(open('/root/w/b/fichas.json',encoding='utf-8')); L=int(sys.argv[2]) if len(sys.argv)>2 else 170
for q in F['questoes']:
    if q['fi']==sys.argv[1] and not q.get('x'): print(q['id'],'|',q['e'].replace('\n',' ')[:L],'=>',q['a']['ABCDE'.index(q['gab'])][:110])
