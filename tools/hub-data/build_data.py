# raw.json -> ca-hub/tasks.json (+ monsters meta). Strategy text extracted from each task's wiki page.
import json,re,sys
OUT=sys.argv[1]
r=json.load(open('/tmp/ca/raw.json'))
def clean(s):
    s=re.sub(r'<ref[^>]*/>','',s); s=re.sub(r'<ref.*?</ref>','',s,flags=re.S)
    s=re.sub(r'<!--.*?-->','',s,flags=re.S)
    s=re.sub(r'\{\|.*?\|\}','',s,flags=re.S)                      # tables
    s=re.sub(r'\[\[(?:File|Image):[^\[\]]*(?:\[\[[^\]]*\]\][^\[\]]*)*\]\]','',s)
    s=re.sub(r'\{\{ticks\|(\d+)[^{}]*\}\}',r'\1 ticks',s,flags=re.I)
    s=re.sub(r'\{\{(?:coins|nocoins)\|([^|{}]*)[^{}]*\}\}',r'\1 coins',s,flags=re.I)
    for _ in range(3):
        s=re.sub(r'\{\{(?:plink|plinkp|plinkt|SCP|NPC|chat|rsw|Plink)\|([^|{}]*)[^{}]*\}\}',r'\1',s,flags=re.I)
        s=re.sub(r'\{\{(?:wp|Wp)\|([^|{}]*)(?:\|([^{}]*))?\}\}',lambda m:m.group(2) or m.group(1),s)
        s=re.sub(r'\{\{[^{}]*\}\}','',s)
    s=re.sub(r'\[\[[^\]|]*\|([^\]]*)\]\]',r'\1',s); s=re.sub(r'\[\[([^\]]*)\]\]',r'\1',s)
    s=re.sub(r'\[https?://\S+ ([^\]]*)\]',r'\1',s); s=re.sub(r'\[https?://\S+\]','',s)
    s=re.sub(r"'''?",'',s); s=re.sub(r'<br\s*/?>','\n',s); s=re.sub(r'</?[a-z][^>]*>','',s)
    s=re.sub(r'^[*#:]+\s*','• ',s,flags=re.M)
    s=re.sub(r'^=+\s*(.*?)\s*=+\s*$',r'\1:',s,flags=re.M)
    s=re.sub(r'[ \t]+',' ',s); s=re.sub(r'\n\s*\n+','\n',s)
    return s.strip()
def strat(w):
    w=re.sub(r'^\{\{Infobox.*?\n\}\}\n','',w,flags=re.S)
    m=re.search(r'^==\s*Strateg(?:y|ies)\s*==\s*$(.*?)(?=^==[^=]|\Z)',w,re.S|re.M)
    intro=w.split('\n==')[0]
    intro='\n'.join(intro.split('\n')[1:])   # drop the "X is a ... achievement" sentence line
    t=clean((intro+'\n'+(m.group(1) if m else '')))
    return t[:1600]
TIER={'Easy':1,'Medium':2,'Hard':3,'Elite':4,'Master':5,'Grandmaster':6}
TYPE=['Kill Count','Mechanical','Restriction','Perfection','Speed','Stamina']
rows=[]
for t in sorted(r['tasks'],key=lambda t:t['id']):
    rows.append([t['id'],t['name'],t.get('monster') or 'None',t['task'],TIER[t['tier']],TYPE.index(t['type']),r['comp'].get(str(t['id']),0),strat(r['wt'].get(t['page_name'],''))])
json.dump(rows,open(OUT,'w'),ensure_ascii=False,separators=(',',':'))
print(len(rows),sum(1 for x in rows if x[7]))
