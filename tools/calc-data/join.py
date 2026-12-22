import json,re
b=json.load(open('/tmp/wiki/bonuses.json'));it=json.load(open('/tmp/wiki/items.json'))
m=json.load(open('/tmp/wiki/mapping.json'));lat=json.load(open('/tmp/wiki/latest.json'))['data']
byname={}
for x in it: byname.setdefault(x.get('page_name_sub'),x)
skip=re.compile(r'Last Man Standing|\(beta\)|Deadman|\(bh|\(nz\)|\(Wilderness Wars\)|\(historical\)|\(Leagues\)|\(deadman\)|\(or\)$|Emir|\(Barbarian Assault\)',re.I)
out=[];miss=0;imgs=set()
for x in b:
    n=x.get('page_name_sub') or x['page_name']
    if skip.search(n) or not x.get('equipment_slot'): continue
    i=byname.get(n)
    if not i: miss+=1;continue
    img=(i.get('image') or [None])[0]
    if not img: miss+=1;continue
    ids=[int(v) for v in (i.get('item_id') or []) if str(v).isdigit()]
    price=0
    for id_ in ids:
        p=lat.get(str(id_))
        if p:
            vals=[v for v in (p.get('high'),p.get('low')) if v]
            if vals: price=max(price,sum(vals)//len(vals))
    nm=n if '#' not in n else (lambda a,b:a+' '+(b if b.startswith('(') else '('+b+')'))(*n.split('#',1))
    out.append(dict(n=nm,s=x['equipment_slot'],img=img[5:],p=price,ids=ids,
      b=[x.get(k) or 0 for k in ['stab_attack_bonus','slash_attack_bonus','crush_attack_bonus','range_attack_bonus','magic_attack_bonus','strength_bonus','ranged_strength_bonus','prayer_bonus']],
      md=x.get('magic_damage_bonus') or 0,sp=x.get('weapon_attack_speed') or 0,cs=x.get('combat_style') or ''))
    imgs.add(img[5:])
print(len(out),miss,len(imgs))
from collections import Counter;print(Counter(o['s'] for o in out))
json.dump(out,open('/tmp/wiki/joined.json','w'))
for o in out:
  if o['n'] in('Rune scimitar','Abyssal whip','Twisted bow','Scythe of vitur (Charged)','Tumeken\'s shadow (Charged)'):print(o)
