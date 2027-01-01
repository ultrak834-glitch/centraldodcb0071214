import json,re,sys
l=sys.argv[1]; want=set(sys.argv[2].split(','))
d=json.load(open('/root/w/b/lei/'+l+'.json',encoding='utf-8'))
def num(t):
    m=re.match(r'Art\. ([\d.]+)(?:º|°|o)?(-[A-Z]+)?',t); return (m.group(1).replace('.','')+(m.group(2) or '')) if m else None
for t,ps in d['arts']:
    n=num(t)
    if n in want: print('\n'.join(p[0]+('  {'+p[1]+'}' if len(p)>1 and re.search('Revog|Vetad',p[1] or '') else '') for p in ps)); print()
