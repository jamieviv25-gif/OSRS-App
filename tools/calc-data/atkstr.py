# Usage: python3 atkstr.py /tmp/wiki/atkstr.json  (run after monsters_out.py and slayflag.py).
# atkstr.json = fetch_lib.q("infobox_monster",["page_name","page_name_sub","name","hitpoints","combat_level","attack_level","strength_level","ranged_level"],...)
# Adds columns [19] Attack level and [20] Strength level to monsters.json (null when unknown). The page uses them so a Bandos godsword
# spec's leftover damage drains Defence, then Strength, Attack and Magic in order (wiki DPS calculator, DefenceReduction.ts).
import json,collections,sys
d=json.load(open(sys.argv[1]))
rows=[]
for x in d:
  if not x.get('hitpoints'): continue
  sub=x.get('page_name_sub') or x['page_name']; nm=x['page_name']
  if '#' in sub: nm=nm+' ('+sub.split('#',1)[1]+')'
  rows.append([nm,x.get('combat_level') or 0,x.get('attack_level'),x.get('strength_level')])
c=collections.Counter(r[0] for r in rows)
A={}
for r in rows:
  n=r[0]+(f" (level {r[1]})" if c[r[0]]>1 else '')
  if n not in A and isinstance(r[2],(int,float)) and isinstance(r[3],(int,float)): A[n]=(int(r[2]),int(r[3]))
p='/mnt/project-files/dps-calc/monsters.json'
M=json.load(open(p)); n=0
for r in M:
  nm=r[0]
  if nm.startswith('Ocellus (Phase 4'): nm='Ocellus (Phase 3)'
  v=A.get(nm)
  while len(r)<19: r.append(0)
  r[19:]=[v[0],v[1]] if v else [None,None]
  n+=bool(v)
with open(p,'w') as f: f.write('[\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in M)+'\n]')
print('attack/strength known for',n,'of',len(M))
