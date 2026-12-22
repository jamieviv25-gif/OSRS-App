import json,os,urllib.parse,re
from PIL import Image
o=json.load(open('/tmp/wiki/joined.json'))
# propagate price across versions of the same base item
base=lambda n:re.sub(r'\s*\((Charged|Uncharged|Normal|Locked|Broken|Inactive|Active|Empty|Full|uncharged|charged)\)$','',n)
best={}
for x in o: best[base(x['n'])]=max(best.get(base(x['n']),0),x['p'])
for x in o:
    if not x['p']: x['p']=best[base(x['n'])]
names=sorted({x['img'] for x in o}); idx={};cells=[]
W,H=36,32
for n in names:
    fn='/tmp/wiki/img/'+urllib.parse.quote(n,safe='')
    try: im=Image.open(fn).convert('RGBA')
    except Exception: continue
    im.thumbnail((W,H),Image.LANCZOS)
    idx[n]=len(cells);cells.append(im)
cols=64;rows=(len(cells)+cols-1)//cols
A=Image.new('RGBA',(cols*W,rows*H),(0,0,0,0))
for i,im in enumerate(cells):
    x=(i%cols)*W+(W-im.width)//2;y=(i//cols)*H+(H-im.height)//2;A.paste(im,(x,y),im)
os.makedirs('/mnt/project-files/dps-calc/',exist_ok=True)
A.save('/mnt/project-files/dps-calc/atlas.png')
SL={'head':'head','cape':'cape','neck':'neck','ammo':'ammo','weapon':'weapon','2h':'weapon','body':'body','shield':'shield','legs':'legs','hands':'hands','feet':'feet','ring':'ring'}
out=[]
for x in o:
    if x['img'] not in idx: continue
    out.append([x['n'],SL[x['s']],x['s']=='2h',idx[x['img']],x['p'],*x['b'],x['md'],x['sp'],x['cs'],list(x['ids'])])
out.sort(key=lambda r:-r[4])
groups={};order=[]
def bn(n):
    while True:
        m=re.sub(r'\s*\((\d+|Charged|Uncharged|Partially charged|Normal|Locked|Broken|Soul Wars|Nightmare Zone|Inactive|Active|Empty|Full|Unpoisoned|Poisoned|Lit|Unlit|Restored|Damaged|Fixed|Deployed)\)$','',n,flags=re.I)
        if m==n or not m: return n
        n=m
for r in out:
    k=(bn(r[0]),r[1],tuple(r[5:16]))
    if k not in groups: groups[k]=[];order.append(k)
    groups[k].append(r)
ded=[]
for k in order:
    g=groups[k];r=list(g[0]);r[16]=sorted({i for q in g for i in q[16]})
    if len(g)>1: r[0]=k[0]
    ded.append(r)
out=ded
with open('/mnt/project-files/dps-calc/items.json','w') as f:
    f.write('[\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in out)+'\n]')
print(len(out),cols,rows)
