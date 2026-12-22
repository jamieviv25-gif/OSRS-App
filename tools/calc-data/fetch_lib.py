import json, urllib.request, urllib.parse, sys, time
UA="osrs-dps-calc-prototype (personal project)"
def q(bucket, fields, out):
    rows=[];off=0
    while True:
        query=f"bucket('{bucket}').select({','.join(repr(f) for f in fields)}).limit(500).offset({off}).run()"
        url="https://oldschool.runescape.wiki/api.php?action=bucket&format=json&query="+urllib.parse.quote(query)
        d=json.load(urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":UA})))
        if 'error' in d: print(d); sys.exit(1)
        b=d['bucket']; rows+=b; print(bucket,off,len(b),file=sys.stderr)
        if len(b)<500: break
        off+=500; time.sleep(0.3)
    json.dump(rows,open(out,'w'))
