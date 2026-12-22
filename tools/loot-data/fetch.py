# Fetches wiki data for the Loot tab into /tmp/loot: drops.json (dropsline bucket), cl.json (collection log),
# items.json (infobox_item name/image), mapping.json + latest.json (GE prices), toa.txt (ToA chest page for divisors).
import json, urllib.request, urllib.parse, sys, time, os
O='/tmp/loot/';os.makedirs(O,exist_ok=True)
UA={"User-Agent":"osrs-pvm-hub build"}
def get(u):
    for t in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=90).read()
        except Exception as e: print(e,file=sys.stderr);time.sleep(3)
    raise SystemExit('fetch failed '+u)
def bucket(name,fields,out):
    rows=[];off=0
    while True:
        q=f"bucket('{name}').select({','.join(repr(f) for f in fields)}).limit(5000).offset({off}).run()"
        d=json.loads(get("https://oldschool.runescape.wiki/api.php?action=bucket&format=json&query="+urllib.parse.quote(q)))
        if 'error' in d: raise SystemExit(str(d))
        b=d['bucket'];rows+=b;print(name,off,len(b),file=sys.stderr)
        if len(b)<500: break
        off+=len(b);time.sleep(0.3)
    json.dump(rows,open(O+out,'w'))
bucket('dropsline',['page_name','item_name','drop_json'],'drops.json')
bucket('collection_log_source',['item_name','sources','kinds'],'cl.json')
bucket('infobox_item',['item_name','image','item_id','tradeable'],'items.json')
open(O+'mapping.json','wb').write(get('https://prices.runescape.wiki/api/v1/osrs/mapping'))
open(O+'latest.json','wb').write(get('https://prices.runescape.wiki/api/v1/osrs/latest'))
d=json.loads(get('https://oldschool.runescape.wiki/api.php?action=parse&page=Chest_(Tombs_of_Amascut)&prop=wikitext&format=json'))
open(O+'toa.txt','w').write(d['parse']['wikitext']['*'])
print('ok')

# collection log tabs per item (Module:Collection_log/data.json): decides what counts as a boss's "unique"
u="https://oldschool.runescape.wiki/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=Module:Collection_log/data.json"
_d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'osrs-pvm-hub build'}),timeout=60))
open(T+'cldata.json','w').write(list(_d['query']['pages'].values())[0]['revisions'][0]['slots']['main']['*'])

# boss pages' wikitext (for the wiki's stated "chance of rolling the unique drop table", see build_loot.py)
os.makedirs(O+'pages',exist_ok=True)
import re as _re
_hub=open('/mnt/project-files/ca-hub/src.html').read()
for _m in json.loads(_re.search(r'const MON=(\[.*?\]);\n',_hub).group(1)) if '/*MON*/[]' not in _hub else []:
    if not _m[4]: continue
    try:
        _d=json.loads(get("https://oldschool.runescape.wiki/api.php?action=parse&format=json&prop=wikitext&redirects=1&page="+urllib.parse.quote(_m[4])))
        open(O+'pages/'+_re.sub(r'\W','_',_m[4])+'.txt','w').write(_d['parse']['wikitext']['*'])
    except Exception as _e: print('page',_m[4],_e,file=sys.stderr)
