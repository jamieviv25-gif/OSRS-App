# Fetch CA tasks (bucket), Comp% (All tasks page), per-task Strategy text. Output /tmp/ca/raw.json
import json,urllib.request,urllib.parse,re,os,sys
os.makedirs('/tmp/ca',exist_ok=True)
API='https://oldschool.runescape.wiki/api.php?'
def get(params):
    u=API+urllib.parse.urlencode({**params,'format':'json'})
    return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'osrs-ca-hub-build'}),timeout=90))
tasks=get(dict(action='bucket',query="bucket('combat_achievement').select('id','name','monster','task','tier','type','page_name').limit(5000).run()"))['bucket']
html=get(dict(action='parse',page='Combat_Achievements/All_tasks',prop='text'))['parse']['text']['*']
comp={int(a):float(b) for a,b in re.findall(r'data-ca-task-id="(\d+)".*?<td[^>]*>([\d.]+)%</td></tr>',html,re.S)}
wt={}
names=[t['page_name'] for t in tasks]
for i in range(0,len(names),50):
    j=get(dict(action='query',titles='|'.join(names[i:i+50]),prop='revisions',rvprop='content',rvslots='main',redirects=1))
    norm={n['to']:n['from'] for n in j['query'].get('normalized',[])}
    red={r['to']:r['from'] for r in j['query'].get('redirects',[])}
    for p in j['query']['pages'].values():
        t=p['title'];t=red.get(t,t);t=norm.get(t,t)
        try: wt[t]=p['revisions'][0]['slots']['main']['*']
        except Exception: pass
    print(i,len(wt),file=sys.stderr)
json.dump(dict(tasks=tasks,comp=comp,wt=wt),open('/tmp/ca/raw.json','w'))
