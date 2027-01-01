# novas.py <arquivo.txt>… [--grava]: questões novas em formato curto → fichas.json + dev/porque.txt
# # id fi as|- [!]      (! = manter a ordem escrita)
# enunciado (uma ou mais linhas)
# * certa
# - errada :: motivo
# = comentário
import json,re,sys,unicodedata,random,hashlib
from collections import Counter
R='/root/w/b/'; gr='--grava' in sys.argv; arqs=[a for a in sys.argv[1:] if not a.startswith('--')]
F=json.load(open(R+'fichas.json',encoding='utf-8')); Q=F['questoes']; G={'LEI':'LS','TJ':'TJ','RLM':'RLM','RLMV':'RLM','TI':'TI','TIV':'TI','LP':'LP','LPV':'LP'}
DIA='01/01/2027'; NOME={'LEI-CF':'Constituição Federal','LEI-CP':'Código Penal','LEI-CPP':'Código de Processo Penal','LEI-CPC':'Código de Processo Civil','LEI-13146':'Lei 13.146/2015','LEI-9099':'Lei 9.099/1995','LEI-12153':'Lei 12.153/2009','LEI-SP10261':'Lei 10.261/1968','LEI-8429':'Lei 8.429/1992'}
def nz(s): return re.sub(r'\s+',' ',re.sub(r'[^\w\s]',' ',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())).strip()
N=[]; cur=None
for a in arqs:
    for ln in open(a,encoding='utf-8'):
        ln=ln.rstrip('\n')
        if not ln.strip(): continue
        if ln.startswith('# '):
            p=ln[2:].split(); cur={'id':p[0],'fi':p[1],'as':p[2] if len(p)>2 and p[2]!='-' else '','fix':'!' in p,'e':'','alt':[],'c':''}; N.append(cur)
        elif ln.startswith('* '): cur['alt'].append((ln[2:].strip(),None))
        elif ln.startswith('- '):
            t=ln[2:].split(' :: '); assert len(t)==2,(cur['id'],ln); cur['alt'].append((t[0].strip(),t[1].strip()))
        elif ln.startswith('= '): cur['c']=ln[2:].strip()
        else: cur['e']=(cur['e']+'\n'+ln.strip()).strip()
err=[]; av=[]; ids=Counter(q['id'] for q in N); novos=set(ids)
err+=[i for i,n in ids.items() if n>1]; velhos={nz(q['e'])+nz(' '.join(sorted(q['a']))) for q in Q if q['id'] not in novos}; ve=Counter(nz(q['e']) for q in Q if q['id'] not in novos)
LEIS={}
def lei(fi):
    if fi not in LEIS:
        try: d=json.load(open(R+'lei/'+fi+'.json',encoding='utf-8')); LEIS[fi]=(nz(' '.join(p[0] for _,ps in d['arts'] for p in ps)),{re.sub(r'\D','',t.split('-')[0]) for t,ps in d['arts'] if re.match(r'Art',t)})
        except FileNotFoundError:
            k={'TJ-1':'LEI-963','TJ-2':'LEI-850','TJ-3':'LEI-NS2','TJ-4':'LEI-1111','TJ-5':'LEI-NS3A','TJ-6':'LEI-RI','TJ-7':'LEI-NS3B','TJ-8':'LEI-NS11'}.get(fi,fi); d=next((f for f in F['fichas'] if f['id']==k and f.get('arts')),None)
            LEIS[fi]=d and (nz(' '.join(p[0] for _,ps in d['arts'] for p in ps)),{re.sub(r'\D','',t.split('-')[0]) for t,ps in d['arts'] if re.match(r'Art',t)})
    return LEIS[fi]
pos=Counter(); out=[]; pq=[]; muito=0; maior=0
for q in N:
    i=q['id']; A=q['alt']; cer=[x for x in A if x[1] is None]
    if len(A)!=5 or len(cer)!=1 or not q['c'] or not q['e']: err.append((i,'forma',len(A),len(cer))); continue
    if len({x[0] for x in A})!=5: err.append((i,'alternativa repetida'))
    if nz(q['e'])+nz(' '.join(sorted(x[0] for x in A))) in velhos: err.append((i,'questão repetida'))
    if ve.get(nz(q['e'])): av.append((i,'enunciado já existe'))
    for t,m in A:
        if m is not None:
            if '|' in m or '|' in t: err.append((i,'barra'))
            if not 3<=len(m.split())<=16: av.append((i,'motivo',len(m.split()),m))
            if m[-1] not in '.!?”': err.append((i,'motivo sem ponto',m))
    l=sorted((len(x[0]) for x in A),reverse=True); k=len(cer[0][0])
    if k==l[0] and l[0]>l[1]: maior+=1
    if k==l[0] and l[0]>=1.3*l[1] and l[0]-l[1]>=12: err.append((i,'certa comprida',k,l[1]))
    if k==l[-1] and l[-2]>=1.5*k and l[-2]-k>=25: av.append((i,'certa muito curta',k,l[-2]))
    L=lei(q['fi'])
    if L:
        for z in re.findall(r'“([^”]{12,})”',q['c']):
            for pt in re.split(r'…|\[[^\]]*\]|\.\.\.',z):
                if len(nz(pt))>8 and nz(pt) not in L[0]: err.append((i,'citação fora do texto',pt))
        for n in re.findall(r'\barts?\. ?(\d[\d.]*)',q['c']):
            if n.replace('.','').strip() not in L[1]: err.append((i,'artigo não existe',n))
    if re.search(r'\b(no|do|ao|pelo) texto\b',q['e']) and q['fi'].startswith('LP'): av.append((i,'pede texto'))
    h=random.Random(hashlib.md5(i.encode()).hexdigest())
    if q['fix']: ordem=A
    else:
        er=[x for x in A if x[1] is not None]; h.shuffle(er); m=min(pos[c] for c in 'ABCDE'); pc=h.choice([c for c in 'ABCDE' if pos[c]==m]); ordem=er; ordem.insert('ABCDE'.index(pc),cer[0])
    g='ABCDE'[[x[1] is None for x in ordem].index(True)]; pos[g]+=1
    o={'id':i,'g':G[q['fi'].split('-')[0] if not q['fi'].startswith('LEI') else 'LEI'],'e':q['e'],'a':[x[0] for x in ordem],'gab':g,'c':q['c'],'fi':q['fi'],'src':(f"{NOME.get(q['fi'],'Texto oficial guardado na Central')}{' (texto oficial da Central)' if q['fi'] in NOME else ''}; item escrito para este treino em {DIA}" if L else f'Item escrito para este treino em {DIA}'+(', com a resposta conferida por cálculo' if q['fi'].startswith('RLM') else ''))}
    if q['as']: o['as']=q['as']
    o['p']={'ABCDE'[j]:x[1] for j,x in enumerate(ordem) if x[1]}
    out.append(o); pq.append('|'.join([i]+[x[1] or '' for x in ordem]))
print(len(out),'questões; gabaritos',dict(pos),'; certa é a maior em',maior)
print('ERROS',len(err)); [print('  ',e) for e in err]; print('avisos',len(av)); [print('  ',e) for e in av[:40]]
if gr and not err:
    F['questoes']=[q for q in Q if q['id'] not in novos]+out; json.dump(F,open(R+'fichas.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
    p=open(R+'dev/porque.txt',encoding='utf-8').read().rstrip('\n').split('\n'); p=[l for l in p if l.split('|')[0] not in novos]+pq; open(R+'dev/porque.txt','w',encoding='utf-8').write('\n'.join(p)+'\n'); print('gravado')
