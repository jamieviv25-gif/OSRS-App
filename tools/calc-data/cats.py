import json,urllib.request,urllib.parse
UA="osrs-dps-calc-prototype (personal project)"
def members(cat,typ="page|subcat"):
    out=[];cont=None
    while True:
        u="https://oldschool.runescape.wiki/api.php?action=query&format=json&list=categorymembers&cmlimit=500&cmtype="+typ+"&cmtitle="+urllib.parse.quote("Category:"+cat)+(("&cmcontinue="+urllib.parse.quote(cont)) if cont else "")
        d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":UA})))
        out+=d['query']['categorymembers']
        cont=d.get('continue',{}).get('cmcontinue')
        if not cont: return out
def pages(cat,depth=1,seen=None):
    seen=seen if seen is not None else set();res=set()
    for m in members(cat):
        if m['ns']==0: res.add(m['title'])
        elif m['ns']==14 and depth>0:
            sc=m['title'].split(':',1)[1]
            if sc not in seen: seen.add(sc);res|=pages(sc,depth-1,seen)
    return res
q=pages("Quest monsters",0);b=pages("Bosses",2)
json.dump({"quest":sorted(q),"boss":sorted(b)},open('/tmp/wiki/cats.json','w'))
print(len(q),len(b))
print([x for x in q if x in('Vorkath','Elvarg','Zulrah','Dagannoth Mother','Galvek','The Inadequacy')])
print(sorted(b)[:60])
b0=pages("Bosses",0);quests=pages("Quests",0)
json.dump({"quest":sorted(q),"boss":sorted(b0),"quests":sorted(quests)},open('/tmp/wiki/cats.json','w'))
print(len(b0),len(quests))
