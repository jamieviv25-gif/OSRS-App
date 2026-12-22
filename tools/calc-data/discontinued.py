# Drop items the wiki lists in Category:Discontinued content (event rewards such as Grid Master, removed items).
# Run after atlas.py. Rewrites /mnt/project-files/dps-calc/items.json in place.
import json,re,urllib.request,urllib.parse
def members(cat):
    out=[];cont={}
    while True:
        q={'action':'query','list':'categorymembers','cmtitle':'Category:'+cat,'cmlimit':'500','format':'json'};q.update(cont)
        d=json.load(urllib.request.urlopen(urllib.request.Request('https://oldschool.runescape.wiki/api.php?'+urllib.parse.urlencode(q),headers={'User-Agent':'dps-calc-build'})))
        out+=[m['title'] for m in d['query']['categorymembers']]
        if 'continue' in d: cont=d['continue']
        else: return out
D=set(members('Discontinued content'))
p='/mnt/project-files/dps-calc/items.json'
it=json.load(open(p))
base=lambda n:re.sub(r' \([^)]*\)$','',n)
# Gauntlet-only crystal/corrupted gear and Emir's Arena / Bounty Hunter loadout items can't be used in normal PvM
MINI=re.compile(r"^(Crystal|Corrupted) (halberd|bow|staff|sceptre|helm|body|legs) \((basic|attuned|perfected)\)|^(Vesta's|Statius's|Morrigan's|Zuriel's)[^(]*\(c\)|calamity|^Koriff's|\(wrapped\)|^Wristbands of the Arena",re.I)
# League-only gear (Demonic Pacts League echo weapons and relic items); they don't exist in the main game. Ornament kits (Echo virtus etc.) stay.
LEAGUE={"Shadowflame quadrant","Crystal blessing","Devil's element","Infernal tecpatl","Fang of the hound","V's helm","Crystal dagger (perfected)","Lithic sceptre","Nature's recurve","King's barrage","Arcane grimoire","Searing boots","Evil eye (item)","Demonic sceptre",
        "Silvthrill ballista","Silvthrill javelin"}  # last two: quest-only (The Blood Moon Rises), taken away after the quest
keep=[r for r in it if r[0] not in D and base(r[0]) not in D and not MINI.search(r[0]) and r[0] not in LEAGUE and base(r[0]) not in LEAGUE and not r[0].endswith('(broken)')]  # broken Barrows gear can't be worn
print(len(it),'->',len(keep))
with open(p,'w') as f: f.write('[\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in keep)+'\n]')
