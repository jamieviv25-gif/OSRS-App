# Makes a loot.json for a small PC-app update: keeps the item indices (and items.png) the installed app already has,
# appends new items, and puts every icon beyond the old items.png in a data-URL atlas (fields x, xi; see loot.html icoPos).
# Usage: python3 pc_loot.py <installed loot.json> <new site loot.json> <new site items.png> <out loot.json>
import json,sys,io,base64
from PIL import Image
old=json.load(open(sys.argv[1]));new=json.load(open(sys.argv[2]));A=Image.open(sys.argv[3]);C=new['cell'];cols=new['cols']
x=old.get('x',len(old['items']))
oi={n[0]:k for k,n in enumerate(old['items'])};items=[list(i) for i in old['items']];nidx={n[0]:k for k,n in enumerate(new['items'])};m={}
for k,(n,pr) in enumerate(new['items']):
    if n in oi: m[k]=oi[n];items[oi[n]][1]=pr
    else: m[k]=len(items);oi[n]=len(items);items.append([n,pr])
extra=items[x:]
X=Image.new('RGBA',(cols*C,max(1,(len(extra)+cols-1)//cols)*C))
for j,(n,_) in enumerate(extra):
    k=nidx.get(n)
    if k is None: continue  # no longer used
    X.paste(A.crop(((k%cols)*C,(k//cols)*C,(k%cols)*C+C,(k//cols)*C+C)),((j%cols)*C,(j//cols)*C))
b=io.BytesIO();X.save(b,'PNG')
E=json.loads(json.dumps(new['e']))
for e in E:
    for r in e['t']: r[0]=m[r[0]]
    if 'ii' in e: e['ii']=m[e['ii']]
out=dict(built=new['built'],cell=C,cols=cols,items=items,e=E,x=x,xi='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode())
open(sys.argv[4],'w').write(json.dumps(out,separators=(',',':')))
print('items',len(items),'extra icons',len(extra))
