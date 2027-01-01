# 31/12/2026: "por que cada alternativa cai" nas questões prontas (fichas.json).
# Preenche o campo p = {"A":"…", "C":"…"} de cada questão ativa, a partir de:
#   1) o próprio comentário, quando ele já fala das letras (o trecho sai de c e vai para a alternativa: a regra fica limpa e as letras não erram quando a ordem muda);
#   2) dev/porque.txt: explicações escritas à mão. Uma linha por questão: id|A|B|C|D|E (vazio na certa ou no que não precisa);
#   3) contraste automático: a alternativa errada é a resposta certa de outra questão da mesma lei ou matéria → mostra o caso em que ela seria a certa.
# Uso: python3 dev/porque.py (na raiz). Pode rodar de novo: só o que veio do contraste (campo px) é refeito.
import json,re,unicodedata,collections,os,sys
F=json.load(open('fichas.json',encoding='utf8')); Q=F['questoes']; fi={f['id']:f for f in F['fichas']}; L='ABCDE'
def sa(s): return ''.join(c for c in unicodedata.normalize('NFD',str(s).lower()) if unicodedata.category(c)!='Mn')
def nz(s): return re.sub(r'^(o|a|os|as|ao|aos|do|da|no|na|em|de|um|uma|pelo|pela|por|ate) ','',re.sub(r'[^a-z0-9%$,+=<>/ -]+',' ',sa(s)).strip().rstrip('.')).strip()
# ---------- 1) letras no comentário ----------
VB=r'(?:erra|erram|inverte|invertem|inclui|troca|trocam|trocou|confunde|confundem|traz|trazem|diz|dizem|fala|é|são|está|estão|exige|cita|usa|usam|põe|põem|soma|acerta|esquece|descreve|define|faz|nega|negam|negou|separa|separam|mistura|misturam|repete|amplia|restringe|limita|cria|criam|contraria|tira|tiram|extrapola|extrapolam|generaliza|exagera|atribui|atribuem|deixa|ignora|aplica|calcula|para|conta|multiplica|divide|subtrai|também|não|fica|seria|corresponde|afirma|supõe|omite|apresenta|dá|junta|juntam|transforma|mantém|manteve|muda|reduz|acrescenta|só|trata|vale|parte|partem|começa|fere|viola|prevê|permite|proíbe|dispensa|contradiz|sai|teria|pede|chama|coloca|falha|centra-se|explica|defende|desloca|leva|une|converte|cai|caem|reúne|admite|chega|reconhece|reproduz|tem|têm|coordena|compara|continua|inventa|combina|isola|informa|pode)'
SG=dict(x.split(':') for x in 'Trazem:Traz Caem:Cai Erram:Erra Usam:Usa Juntam:Junta Separam:Separa Invertem:Inverte Atribuem:Atribui Misturam:Mistura Negam:Nega Extrapolam:Extrapola Criam:Cria Tiram:Tira Dizem:Diz São:É Estão:Está Põem:Põe Trocam:Troca Têm:Tem Confundem:Confunde Partem:Parte Contradizem:Contradiz Relativos:Relativo'.split())
RL=re.compile(r'(?:^|(?<=[.;:!?”"\)] ))([A-E](?:(?:, [A-E])* e [A-E])?)(?=(: | \()|( '+VB+r'\b)| ([a-zà-ú“0-9]))')
def letras(q):
    c=q['c']; ms=[]
    for m in RL.finditer(c):
        so=len(m.group(1))==1
        if so and m.group(1) in 'AE' and not (m.group(2) or m.group(3)): continue   # "A" artigo e "E" conjunção
        if so and m.group(1)=='A' and m.group(3) and not m.group(2) and re.match(r' (?:só|não|também|para|parte)\b',m.group(3)) and False: continue
        ms.append(m)
    if len(ms)<2: return None
    p={}; ini=ms[0].start()
    for i,m in enumerate(ms):
        fim=ms[i+1].start() if i+1<len(ms) else len(c); t=c[m.end():fim].strip().strip(';').strip()
        t=re.sub(r'^: ?','',t).strip()
        if not t: continue
        t=re.sub(r'^Erra(?:m)?(?:,|:) ?(?=\w)','',t[0].upper()+t[1:]); w=t.split(' ')[0]; t=SG.get(w,w)+t[len(w):]; t=t[0].upper()+t[1:]; t=t if t[-1] in '.!?' else t+'.'
        for l in re.findall('[A-E]',m.group(1)): p[l]=t
    return c[:ini].strip(),p
# ---------- 3) contraste ----------
def lei(q):
    m=re.match(r'^((?:CPC|CPP|CP|CF)|Lei(?: nº)? ?[\d./]+|Regimento Interno|Normas da Corregedoria|Res(?:olução)?[^,]*)',q['c']); return m.group(1) if m else fi[q['fi']]['d']
def art(q): m=re.search(r'art(?:s)?\. ?(\d[\d.]*)',q['c']); return int(m.group(1).replace('.','')) if m else None
def frase(c,n=170):   # primeira ou primeiras frases do comentário, sem passar de n letras
    ps=re.split(r'(?<=[.!?])\s+(?=[A-ZÀ-Ú“])',re.sub(r'\b(arts?|p|inc|Ex|ex|sr|dr|nº)\. ',lambda m:m.group(1)+'.\u00a0',c)); o=ps[0]
    for x in ps[1:]:
        if len(o)+len(x)+1>n: break
        o+=' '+x
    return o.replace('\u00a0',' ')
def roda():
    n=collections.Counter(); mao={}
    if os.path.exists('dev/porque.txt'):
        for ln in open('dev/porque.txt',encoding='utf8'):
            ln=ln.rstrip('\n')
            if not ln or ln[0]=='#': continue
            z=ln.split('|'); mao[z[0]]=z[1:]
    ids={q['id'] for q in Q}; assert not set(mao)-ids,('id que não existe',sorted(set(mao)-ids)[:5])
    AT=[q for q in Q if not q.get('arq')]
    for q in AT:
        for l in q.pop('px',''): q.get('p',{}).pop(l,None)
        r=letras(q)
        if r and (r[0] or r[1].get(q['gab'])):   # a regra fica em c; se o comentário só falava das letras, a explicação da certa vira a regra
            q['c']=r[0] or r[1].pop(q['gab']); q.setdefault('p',{}).update(r[1]); n['letras']+=len(r[1])
        z=mao.get(q['id'])
        if z:
            assert len(z)==len(q['a']),(q['id'],len(z),'partes'); 
            for i,t in enumerate(z):
                t=t.strip()
                if t: assert L[i]!=q['gab'] or t.startswith('Certa'),(q['id'],'explicação de erro na certa'); q.setdefault('p',{})[L[i]]=t; n['mao']+=1
    C=collections.defaultdict(list)
    for q in AT:
        if q.get('tx') or fi[q['fi']]['d'].startswith('Raciocínio') or fi[q['fi']]['d']=='Estatística': continue
        C[(lei(q),q.get('as') if fi[q['fi']]['d']=='Língua Portuguesa' else '',nz(q['a'][L.index(q['gab'])]))].append(q)
    for q in AT:
        d=fi[q['fi']]['d']
        if d.startswith('Raciocínio') or d=='Estatística' or q.get('tx'): continue
        a0=art(q); px=''
        for i,a in enumerate(q['a']):
            l=L[i]
            if l==q['gab'] or (q.get('p') or {}).get(l): continue
            k=nz(a)
            if len(k)<2 or re.fullmatch(r'\d+',k): continue
            o=[x for x in C.get((lei(q),q.get('as') if d=='Língua Portuguesa' else '',k),[]) if x['id']!=q['id'] and x['c']!=q['c'] and len(x['c'])>24]
            if not o: continue
            pal=[w for w in re.findall(r'[a-z0-9]{3,}',sa(a))]; num=bool(re.search(r'\b(dias?|horas?|meses|mes|anos?|minutos)\b',k))
            o=[x for x in o if any(w[:5] in sa(x['c']) for w in pal) and len(re.sub(r'^[^:]{0,60}: ','',x['c']))>24]   # o comentário tem de falar da própria alternativa e explicar algo
            if num and a0: o=[x for x in o if art(x) and abs(art(x)-a0)<=40]   # prazo de outro capítulo não ajuda a separar
            if not o: continue
            ar=collections.Counter(art(x) for x in o)
            o.sort(key=lambda x:(-sum(w[:5] in sa(x['c']) for w in pal),abs((art(x) or 9999)-a0) if num and a0 else 0,-ar[art(x)],'§' in x['c'].split(':')[0],len(x['c'])))
            x=o[0]
            q.setdefault('p',{})[l]='Cabe em outro caso. '+frase(x['c']); px+=l; n['contraste']+=1
        if px: q['px']=px
    for q in AT:
        if 'p' in q and not q['p']: del q['p']
    n['questoes com p']=sum('p' in q for q in AT); return n
if __name__=='__main__':
    n=roda()
    if '--seco' not in sys.argv: json.dump(F,open('fichas.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
    print(dict(n))
