# Usage: python3 slayflag.py /tmp/wiki/slay.json  (run after monsters_out.py). slay.json = fetch_lib.q("infobox_monster",["page_name","page_name_sub","name","hitpoints","combat_level","slayer_experience"],...)
# adds "noslay" to monsters.json attrs for monsters the wiki gives no Slayer XP (wiki DPS calculator: is_slayer_monster)
import json,collections,sys,re
d=json.load(open(sys.argv[1]))
rows=[]
for x in d:
  if not x.get('hitpoints'): continue
  sub=x.get('page_name_sub') or x['page_name']; nm=x['page_name']
  if '#' in sub: nm=nm+' ('+sub.split('#',1)[1]+')'
  rows.append([nm,x.get('combat_level') or 0,bool(x.get('slayer_experience'))])
c=collections.Counter(r[0] for r in rows)
S={}
for r in rows:
  n=r[0]+(f" (level {r[1]})" if c[r[0]]>1 else '')
  S[n]=S.get(n,False) or r[2]
p='/mnt/project-files/dps-calc/monsters.json'
M=json.load(open(p)); n=0
for r in M:
  nm=r[0]
  if nm.startswith('Ocellus (Phase 4'): nm='Ocellus (Phase 3)'
  if nm.startswith('Tormented Demon ('): ok=True
  elif nm.startswith('Lizardman shaman (Chambers of Xeric)'): ok=True
  else: ok=S.get(nm,True)
  if 'Awakened' in r[0]: ok=False
  if re.search(r'\(Quest\b',r[0]): ok=False  # quest fights can't be done on a Slayer task
  a=[x for x in r[13].split(',') if x and x!='noslay']
  if not ok: a.append('noslay'); n+=1
  r[13]=','.join(a)
with open(p,'w') as f: f.write('[\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in M)+'\n]')
print('noslay',n,'of',len(M))
