import sys,re
cur=None; L=[]
for ln in open(sys.argv[1],encoding='utf-8'):
    ln=ln.rstrip('\n')
    if ln.startswith('# '): cur=[ln[2:].split()[0],None,[]]; L.append(cur)
    elif ln.startswith('* '): cur[1]=ln[2:]
    elif ln.startswith('- '): cur[2].append(ln[2:].split(' :: ')[0])
for i,c,e in L:
    m=max(e,key=len)
    if len(c)>len(m): print(i,len(c),len(m),'|',c,'|',m)
