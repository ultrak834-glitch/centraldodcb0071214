import re,glob,os,sys
sys.path.insert(0,'/root/w/ferr')
from stf import LE,VB
out=[]
for a in sorted(glob.glob('/tmp/stf/txt/*.txt')):
    n=os.path.basename(a)[:-4]; s=re.sub(r'\s+',' ',open(a,encoding='utf-8').read())
    s=s.replace('art. ','art.~').replace('arts. ','arts.~').replace('Min. ','Min.~').replace('n. ','n.~').replace('p. ex.','p.~ex.')
    for f in re.split(r'(?<=[.;:])\s+(?=[A-ZÉÁÍÓÚ(“"])',s):
        if re.search(LE,f) and re.search(VB,f,re.I) and re.search(r'art',f): out.append((n,f.replace('~',' ')))
vis=set(); k=0
for n,f in out:
    c=f[:90]
    if c in vis: continue
    vis.add(c); k+=1
    print(n,'|',f[:420])
print(k)
