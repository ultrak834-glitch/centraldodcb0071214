import sys,json,re
sys.path.insert(0,'/root/w/ferr')
import ri
from vig import n
P=dict(ri.artigos()); p='/root/w/b/fichas.json'
F=json.load(open(p,encoding='utf-8')); f=next(f for f in F['fichas'] if f['id']=='LEI-RI')
ALVO=[31,32,33,42,46,190,191,192,200,281,285]
for i,(rot,ps) in enumerate(f['arts']):
    m=re.fullmatch(r'Art\. (\d+)[º°]?',rot)
    if not m or int(m[1]) not in ALVO: continue
    k=(int(m[1]),''); novo=[]; velho={n(x[0]):x for x in ps}
    for t,nt in ri.paras(P[k]):
        t=t.replace('assunção dede competência','assunção de competência').replace('§ 1° As','§ 1º As'); nt=nt.replace('597/20266','597/2026').replace('pelo Assento nº','pelo Assento Regimental nº')
        rv=re.match(r'(Revogad|Suprimid)',nt)
        if rv: t=re.sub(r'[\s.–-]+$','',t).replace('°','º')+'. ('+('Revogado' if rv[1]=='Revogad' else 'Suprimido')+').'
        t=re.sub(r'^(§ \d+º?) - ',r'\1 ',t)
        y=velho.get(n(t)); novo.append(y if y else [t,nt if re.search(r'59[789]/2026',nt) else ''])
    print(rot,len(ps),'->',len(novo),'| novos',sum(1 for x in novo if x not in ps)); f['arts'][i][1]=novo
f['fonte']='Regimento Interno do Tribunal de Justiça de São Paulo, PDF do site do Tribunal, atualizado até 17/12/2026 (Assento Regimental nº 599/2026) e conferido em 01/01/2027. Extraído do PDF; em caso de dúvida de redação, confira no original.'
f['url']='https://www.tjsp.jus.br/Download/Portal/Biblioteca/Biblioteca/Legislacao/RegimentoInternoTJSP.pdf'
json.dump(F,open(p,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
