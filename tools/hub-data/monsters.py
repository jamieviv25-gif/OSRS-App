# Monster icons (hiscore "X icon.png", else page image) -> /tmp/ca/mon/*.png, plus /Strategies page existence -> /tmp/ca/mon.json
import json,urllib.request,urllib.parse,os
API='https://oldschool.runescape.wiki/api.php?'
def get(p):
    u=API+urllib.parse.urlencode({**p,'format':'json'})
    return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'osrs-ca-hub-build'}),timeout=90))
d=json.load(open('/tmp/ca/raw.json'))['tasks']
ms=sorted(set(x.get('monster') or 'None' for x in d)-{'None'})
os.makedirs('/tmp/ca/mon',exist_ok=True)
ALT={"Phosani's Nightmare":"Phosani's Nightmare","Leviathan":"The Leviathan","Whisperer":"The Whisperer"}
info={}
def chunks(l):
    for i in range(0,len(l),40): yield l[i:i+40]
for c in chunks(ms):
    j=get(dict(action='query',titles='|'.join(f'File:{m} icon.png' for m in c),prop='imageinfo',iiprop='url'))
    for p in j['query']['pages'].values():
        m=p['title'][5:-9]
        if p.get('imageinfo'): info.setdefault(m,{})['icon']=p['imageinfo'][0]['url']
    j=get(dict(action='query',titles='|'.join(ALT.get(m,m) for m in c),prop='pageimages',pithumbsize=72,redirects=1))
    back={ALT.get(m,m):m for m in c}
    for r in j['query'].get('redirects',[]): back[r['to']]=back.get(r['from'],r['from'])
    for n in j['query'].get('normalized',[]): back[n['to']]=back.get(n['from'],n['from'])
    for p in j['query']['pages'].values():
        m=back.get(p['title'],p['title'])
        if 'thumbnail' in p: info.setdefault(m,{})['thumb']=p['thumbnail']['source']
    j=get(dict(action='query',titles='|'.join(f'{ALT.get(m,m)}/Strategies' for m in c),redirects=1))
    for p in j['query']['pages'].values():
        if 'missing' not in p: info.setdefault(p['title'][:-11],{})['strat']=p['title']
for m in ms:
    i=info.setdefault(m,{}); url=i.get('icon') or i.get('thumb')
    if url:
        fn=f'/tmp/ca/mon/{ms.index(m)}.png'
        open(fn,'wb').write(urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'osrs-ca-hub-build'})).read())
        i['file']=fn
json.dump({'list':ms,'info':info},open('/tmp/ca/mon.json','w'),indent=0)
print([m for m in ms if 'file' not in info[m]], [m for m in ms if 'strat' not in info[m]])
