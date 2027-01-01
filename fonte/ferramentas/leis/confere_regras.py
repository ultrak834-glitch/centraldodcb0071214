# Aponta regra que cita artigo, inciso ou parágrafo cujo texto não fala do mesmo que ela.
# Uso: python3 confere_regras.py [erros.json]   (sem argumento, confere o banco em fichas.json)
# erros.json: lista de {id, regra, gatilho, fonte}. A saída é para LER: várias apontadas estão certas (regra que compara dois artigos).
import json,re,sys,unicodedata
R='/root/w/b/'
LEIS=[(r'\bCPC\b','LEI-CPC'),(r'\bCPP\b','LEI-CPP'),(r'\bCP\b','LEI-CP'),(r'\bCF\b|Constitui','LEI-CF'),(r'10\.261','LEI-SP10261'),(r'8\.429','LEI-8429'),(r'9\.099','LEI-9099'),(r'12\.153','LEI-12153'),(r'13\.146|\bLBI\b','LEI-13146')]
n=lambda s:unicodedata.normalize('NFD',str(s or '')).encode('ascii','ignore').decode().lower()
W=lambda s:{w[:6] for w in re.findall(r'[a-z]{5,}',n(s))}
ROT=re.compile(r'Art\.? ?([\d.]+)[ºo°]?-?([A-Z]?)'); MEM={}
def lei(l):
    if l not in MEM: MEM[l]={m[1].replace('.','')+m[2]:[x[0] for x in tr] for t,tr in json.load(open(R+f'lei/{l}.json'))['arts'] if (m:=ROT.match(t))}
    return MEM[l]
def perto(t,p): return min(((abs(m.start()-p),c) for r,c in LEIS for m in re.finditer(r,t or '')),default=(0,None))[1]   # a lei escrita mais perto do artigo
def confere(i,regra,gat='',fonte=''):
    for tx in (fonte,regra):
        m=re.search(r'arts?\. ?([\d.]+\d|\d)[ºo°]?(-[A-Z]\b)?(?:, ?(§§? ?\d+|[IVXLC]+\b))?',tx or ''); l=m and perto(tx,m.start()) or perto(f'{fonte} {regra}',0)
        if m and l: break
    else: return None
    k=m[1].replace('.','')+(m[2] or '').replace('-',''); a=lei(l).get(k); A=W(f'{regra} {gat}')
    if not a: return f'{i}: {l} não tem art. {k}'
    nota=lambda v:len(A&W(' '.join(v))); eu=nota(a); b=max((nota(v),q) for q,v in lei(l).items())
    if eu*2<b[0] and b[0]>=5: return f'{i}: cita {l} art. {k} ({eu}); parece o art. {b[1]} ({b[0]}) | {regra[:140]}'
    if m[3]:
        q=re.sub(r'§§','§',m[3]).replace(' ',''); L=[((re.match(r'§ ?\d+|[IVXLC]+(?:-[A-Z])?(?=[ –—-])',t) or [''])[0].replace(' ',''),t) for t in a]; ix=[j for j,x in enumerate(L) if x[0]==q]
        if not ix: return f'{i}: {l} art. {k} sem {q}'
        v=max(len(A&W(' '.join(a[j:j+6]))) for j in ix); b=max((len(A&W(t)),r) for r,t in L)
        if v*2<b[0] and b[0]>=4: return f'{i}: cita {l} art. {k}, {q} ({v}); parece {b[1] or "o caput"} ({b[0]}) | {regra[:140]}'
    return ''
if __name__=='__main__':
    its=json.load(open(sys.argv[1])) if len(sys.argv)>1 else [{'id':q['id'],'regra':q['c']} for q in json.load(open(R+'fichas.json'))['questoes'] if not q.get('arq')]
    r=[confere(x['id'],x.get('regra') or '',x.get('gatilho') or '',x.get('fonte') or '') for x in its]; ap=[x for x in r if x]
    print(f'{sum(x is not None for x in r)} com artigo citado, {len(ap)} para ler'); print('\n'.join(ap))
