# varre os Informativos do STF baixados (/tmp/stf/inf/*.htm) atrás de dispositivos do recorte
import re,html,glob,os,sys
def tx(a):
    b=open(a,'rb').read()
    try: s=b.decode('utf-8')
    except UnicodeDecodeError: s=b.decode('cp1252','replace')
    s=re.sub(r'(?is)<(script|style).*?</\1>','',s)
    s=re.sub(r'(?i)</(p|div|h\d|li|tr)>','\n',s)
    s=html.unescape(re.sub(r'<[^>]+>',' ',s)); s=re.sub(r'[ \t\xa0]+',' ',s); return re.sub(r'\n\s*\n+','\n',s)
LE=r'(CPC(?:/2015)?|CPP(?:/1941)?|CP(?:/1940)?|Código de Processo (?:Civil|Penal)|Código Penal|Lei (?:federal )?(?:n[º°.]* ?)?(?:9\.099|12\.153|8\.429|13\.146|10\.261|14\.230)(?:/\d+)?|Lei Complementar (?:estadual )?(?:n[º°.]* ?)?1\.111|Estatuto da Pessoa com Deficiência|LIA)'
VB=r'(inconstitucional|interpretação conforme|redução de texto|não (?:foi |foram )?recep|nulidade parcial|sem redução|invalid|suspend(?:eu|er) a (?:eficácia|expressão))'
if __name__=='__main__':
    for a in sorted(glob.glob('/tmp/stf/inf/*.htm')):
        n=os.path.basename(a)[:-4]
        if os.path.getsize(a)<20000: print(n,'PEQUENO'); continue
        o=f'/tmp/stf/txt/{n}.txt'
        if not os.path.exists(o): open(o,'w',encoding='utf-8').write(tx(a))
