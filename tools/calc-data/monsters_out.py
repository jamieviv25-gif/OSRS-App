import json,collections
m=json.load(open('/tmp/wiki/monsters.json'))
c=json.load(open('/tmp/wiki/cats.json'));QS=set(c['quest']);BS=set(c['boss'])
rows=[];dropped=0
for x in m:
    # repeatable slayer/boss content that the wiki also files under quest monsters
    if x['page_name'] in QS and x['page_name'] not in {'Demonic gorilla'}:
        sub=(x.get('page_name_sub') or '').split('#',1)[1] if '#' in (x.get('page_name_sub') or '') else ''
        if not (x['page_name'] in BS and 'post' in sub.lower()): dropped+=1;continue
    hp=x.get('hitpoints')
    if not hp: continue
    sub=x.get('page_name_sub') or x['page_name']
    nm=x['page_name']
    if '#' in sub: nm=nm+' ('+sub.split('#',1)[1]+')'
    g=lambda k:x.get(k) or 0
    rows.append([nm,g('combat_level'),hp,g('defence_level'),g('magic_level'),g('magic_attack_bonus'),g('stab_defence_bonus'),g('slash_defence_bonus'),g('crush_defence_bonus'),g('magic_defence_bonus'),g('light_range_defence_bonus'),g('standard_range_defence_bonus'),g('heavy_range_defence_bonus'),','.join(x.get('attribute') or []),1 if x['page_name'] in BS else 0,x.get('size') or 1,(x.get('elemental_weakness') or '').lower(),x.get('elemental_weakness_percent') or 0,x.get('flat_armour') or 0])
c=collections.Counter(r[0] for r in rows)
for r in rows:
    if c[r[0]]>1: r[0]+=f" (level {r[1]})"
# drop exact duplicates
# drop versions that can't be attacked (asleep, defeated, hidden, invulnerable, unused...)
import re
UNATT=re.compile(r'\((?:[^()]*[ ,(])?(Asleep|Sleeping|Defeated|Invulnerable|Core-ejected|Idle|Hidden|Submerged|Whirlpool|Teleporting|First form|Tail \(broken\)|Unused|unused|unused NPC|Before confrontation)[),]')
rows=[r for r in rows if not UNATT.search(r[0])]
# The Smorks (Bork's room in the Fractured Archive) are missed by the filters above; add them by hand from the wiki bucket.
# Ocellus phase 4 (wiki: The Fractured Archive/Strategies, "Ocellus - phase 4"): starts when one of the 4 quadrants is left, Defence 166 (drain floor 150),
# ranged and magic defence +100, Deflect Melee. The wiki gives one 5,250 HP pool for phases 3-4; we split it 3/4 + 1/4 by quadrants (estimate).
for r in rows:
    if r[0]=='Ocellus (Phase 3)' and r[2]==5250:
        r[2]=3938
        # phase 4 alternates an aerial stance (Deflect Melee) and a ground stance (deflects ranged); half the HP each
        for st in ('Aerial','Ground'):
            if not any(x[0]==f'Ocellus (Phase 4, {st})' for x in rows): rows.append([f'Ocellus (Phase 4, {st})',r[1],656,166,r[4],r[5],r[6],r[7],r[8],100,100,100,100,r[13],1]+r[15:])
        break
if not any(r[0]=='The Smorks' for r in rows): rows.append(["The Smorks",640,650,220,185,185,220,170,160,400,80,150,80,"",1,3,"",0,0])

# Tormented demons: the four numbered versions share stats; the wiki DPS calculator instead splits them by shield phase
# (shielded: -20% damage unless demonbane/abyssal; unshielded: always hit, bonus damage, 1 tick faster).
td=[r for r in rows if r[0].startswith('Tormented Demon (')]
if td:
    base=td[0];rows=[r for r in rows if not r[0].startswith('Tormented Demon (')]
    for ph in ('Shielded','Unshielded'): rows.append([f'Tormented Demon ({ph})']+base[1:])
# Undead binder is undead (wiki DPS calculator data; the infobox lacks the attribute)
for r in rows:
    if r[0]=='Undead binder' and 'undead' not in r[13]: r[13]=','.join([a for a in r[13].split(',') if a]+['undead'])
# stats the wiki gives as a range, which the bucket leaves blank (wiki infobox): Vardorvis's Defence falls as he loses HP,
# so the full-HP value goes here and the page lerps it down (as the wiki DPS calculator, scaling/Vardorvis.ts); Yama's magic defence is -30
FIX={'Vardorvis (Post-quest)':{3:215},'Vardorvis (Awakened)':{3:268},'Vardorvis (Quest)':{3:180},'Yama (Normal)':{9:60}}  # magic def: +60 when you are its target and use magic (solo), -30 if the target melees (wiki: Yama)
for r in rows:
    for k,v in FIX.get(r[0],{}).items(): r[k]=v
seen=set();out=[]
for r in sorted(rows,key=lambda r:r[0].lower()):
    if r[0] in seen: continue
    seen.add(r[0]);out.append(r)
with open('/mnt/project-files/dps-calc/monsters.json','w') as f:
    f.write('[\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in out)+'\n]')
print(len(out),'dropped',dropped)
