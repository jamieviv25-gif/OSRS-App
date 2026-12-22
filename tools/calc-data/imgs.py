import json,urllib.request,urllib.parse,os,concurrent.futures as cf
UA="osrs-dps-calc-prototype (personal project)"
o=json.load(open('/tmp/wiki/joined.json'));os.makedirs('/tmp/wiki/img',exist_ok=True)
names=sorted({x['img'] for x in o})
def get(n):
    fn='/tmp/wiki/img/'+urllib.parse.quote(n,safe='')
    if os.path.exists(fn):return 1
    url='https://oldschool.runescape.wiki/images/'+urllib.parse.quote(n.replace(' ','_'))
    try:
        d=urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":UA}),timeout=30).read()
        open(fn,'wb').write(d);return 1
    except Exception as e: return 0
with cf.ThreadPoolExecutor(6) as ex: r=list(ex.map(get,names))
print(sum(r),len(r))
