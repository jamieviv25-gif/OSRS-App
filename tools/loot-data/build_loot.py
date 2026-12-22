# Builds the hub's Loot tab data: <out>/loot.json and <out>/items.png (item icon atlas, 36px cells, 32 cols).
# Inputs: /tmp/loot/* from fetch.py, the hub's MON list (boss names, groups, atlas index) from site/index.html.
# Usage: python3 build_loot.py /mnt/project-files/ca-hub/site/loot
import json,re,sys,os,io,collections,urllib.request,urllib.parse,concurrent.futures as cf,time
from PIL import Image
T='/tmp/loot/';OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
H='/mnt/project-files/ca-hub/'
D=json.load(open(T+'drops.json'));CL=json.load(open(T+'cl.json'))
INFO=json.load(open(T+'items.json'));MAP=json.load(open(T+'mapping.json'));LATEST=json.load(open(T+'latest.json'))['data']
hub=open(H+'src.html').read() if '/*MON*/[]' not in open(H+'src.html').read() else open(H+'site/index.html').read()
MON=json.loads(re.search(r'const MON=(\[.*?\]);\n',hub).group(1))
# raids the combat achievements list doesn't have (2026-12-18: the Fractured Archive was missing)
_k=next(i for i,m in enumerate(MON) if m[1]=='Tombs of Amascut: Expert Mode')+1
MON[_k:_k]=[["","The Fractured Archive","Raids",-1,"Chest (The Fractured Archive)","",[],{}]]
for big,small in (('Callisto','Artio'),('Venenatis','Spindel'),("Vet'ion","Calvar'ion")):  # 2026-12-18
    _k=next(i for i,m in enumerate(MON) if m[1]==big)
    MON[_k+1:_k+1]=[["",small,MON[_k][2],MON[_k][3],small,"",[],{}]]
MI={m[1]:m for m in MON}

# ---- loot entries: name -> sources. Variants come from '#Variant' suffixes on the wiki ("Dropped from").
# kind: 'drop' (plain), 'cox' / 'tob' / 'toa' / 'tfa' (raid chests, modelled in the page), 'cum' (Colosseum: leaving after wave N = waves 1..N)
MERGE={'Chambers of Xeric: Challenge Mode':None,'Theatre of Blood: Entry Mode':None,'Theatre of Blood: Hard Mode':None,
       'Tombs of Amascut: Entry Mode':None,'Tombs of Amascut: Expert Mode':None,'Corrupted Hunllef':None}
SPECIAL={
 'Chambers of Xeric':dict(src=['Ancient chest'],kind='cox'),
 'Theatre of Blood':dict(src=['Monumental chest'],kind='tob'),
 'Tombs of Amascut':dict(src=['Chest (Tombs of Amascut)'],kind='toa'),
 'The Fractured Archive':dict(src=['Chest (The Fractured Archive)'],kind='tfa',skip=['Junk'],skipit=["Archivist's folio (inert)",'Fragment of whispering wind','Fragment of deep water','Fragment of living earth','Fragment of burning fire'],icon="Archivist's folio (inert)"),
 'Crystalline Hunllef':dict(name='The Gauntlet',src=['Reward Chest (The Gauntlet)'],only=['Regular','Corrupted']),
 'Moons of Peril':dict(src=['Lunar Chest']),
 'Fortis Colosseum':dict(src=['Rewards Chest (Fortis Colosseum)'],kind='cum'),
 'Royal Titans':dict(src=['Branda the Fire Queen','Eldric the Ice King'],asvar=True,skip=['Take pages']),
 'Barrows':dict(src=['Chest (Barrows)']),
 'Wintertodt':dict(src=['Reward Cart']),
 'Tempoross':dict(src=['Reward pool']),
 'Yama':dict(src=['Yama'],skip=['Junk','Contract']),
 'The Mimic':dict(src=['The Mimic']),
 'Thermonuclear Smoke Devil':dict(src=['Thermonuclear smoke devil']),
}
MANUAL={ # rewards the wiki keeps outside drop tables
 'TzTok-Jad':[{'Dropped item':'Fire cape','Rarity':'Always'},{'Dropped item':'Tokkul','Rarity':'Always','Drop Quantity':'8032'}],
 'TzKal-Zuk':[{'Dropped item':'Infernal cape','Rarity':'Always'},{'Dropped item':'Tokkul','Rarity':'Always','Drop Quantity':'16440'}]}
MANUAL_U={('Scorpia','Dragon 2h sword'),('Chaos Elemental','Dragon pickaxe')}  # 2026-12-18
ONCE={'Slepey tablet','Strangled tablet','Frozen tablet','Sirenic tablet','Scarred tablet','Temple key (Desert Treasure II)','Odd key'}  # one-time untradeable rolls (don't show)
SKIPMON={'TzHaar-Ket-Rak\'s Challenges','Galvek','Glough','Fragment of Seren','Giants','Thralls'}
lc=lambda s:s.lower()
rows_by=collections.defaultdict(list)
for r in D:
    j=json.loads(r['drop_json']);f=(j.get('Dropped from') or r['page_name'] or '').strip()
    base,_,var=f.partition('#');rows_by[lc(base.strip())].append((var.strip(),j))

def rate(s):
    s=(s or '').replace(',','').strip()
    if s.lower()=='always': return 1.0
    m=re.match(r'^~?([\d.]+)\s*/\s*([\d.]+)',s)
    if not m: return None
    a,b=float(m.group(1)),float(m.group(2))
    return a/b if b>0 else None
def qty(s,lo,hi):
    s=re.sub(r'\(noted\)|\(.*?\)','',str(s or '')).replace('–','-').replace('—','-')
    out=[]
    for part in re.split(r'[,;]',s):
        part=part.strip().replace(' ','')
        m=re.match(r'^(\d+)(?:-(\d+))?$',part)
        if m: a=int(m.group(1));out.append([a,int(m.group(2) or a)])
    if not out: out=[[int(lo or 1),int(hi or lo or 1)]]
    return out

# collection log: item -> number of sources (uniques = log items with few sources, so generic drops like long bones are not "uniques")
clsrc={}
for r in CL:
    n=r.get('item_name')
    if n: clsrc[n]=min(clsrc.get(n,999),len(r.get('sources') or []) or 999)
# how many different monsters/chests drop each item (rare drop table seeds and gems have hundreds)
CLT=collections.defaultdict(set)
for r in json.load(open(T+'cldata.json')):
    for t in r['tabs']: CLT[r['name'].lower()].add(t)
TAB={'Whisperer':'The Whisperer','Leviathan':'The Leviathan','TzTok-Jad':'The Fight Caves','TzKal-Zuk':'The Inferno',"Phosani's Nightmare":'The Nightmare',
 'Shellbane gryphon':'Shellbane Gryphon','Callisto':'Callisto and Artio','Artio':'Callisto and Artio','Venenatis':'Venenatis and Spindel','Spindel':'Venenatis and Spindel',
 "Vet'ion":"Vet'ion and Calvar'ion","Calvar'ion":"Vet'ion and Calvar'ion",'Tormented Demon':'Tormented Demons','Dagannoth Prime':'Dagannoth Kings',
 'Dagannoth Rex':'Dagannoth Kings','Dagannoth Supreme':'Dagannoth Kings','Barrows':'Barrows Chests','Deranged Archaeologist':'Deranged archaeologist',
 'Mad Angel':'The Mad Angel','Crystalline Hunllef':'The Gauntlet',
 'Demonic Gorilla':("Glough's Experiments",),'The Mimic':('Hard Treasure Trails (Rare)','Elite Treasure Trails (Rare)','Master Treasure Trails (Rare)')}
def logtabs(it):
    n=it.lower();return CLT.get(n) or CLT.get(n.split('#')[0]) or CLT.get(re.sub(r'\s*\(.*\)$','',n)) or set()
dsrc=collections.Counter()
for k,rs in rows_by.items():
    for it in {j.get('Dropped item') for _,j in rs}: dsrc[it]+=1
# prices
byname={}
for m in MAP: byname.setdefault(m['name'],m)
def price(n):
    if n=='Coins': return 1
    m=byname.get(n)
    if not m: return 0
    p=LATEST.get(str(m['id'])) or {}
    a,b=p.get('high'),p.get('low')
    return int(((a or b or 0)+(b or a or 0))/2)
img={}
for r in INFO:
    n=r.get('item_name');ims=r.get('image') or []
    if not n: continue
    if n not in img and ims: img[n]=ims[-1] if n=='Coins' else ims[0]
for m in MAP:
    if m['name'] not in img and m.get('icon'): img[m['name']]='File:'+m['icon']

items=[];iidx={}
def item(n):
    if n not in iidx: iidx[n]=len(items);items.append(n)
    return iidx[n]

TOA_W={ # raid level bracket -> weights (fang, lightbearer, ward, mask, body, chaps, shadow) from the wiki table, as 1/x
 300:[3.43,3.43,8,12,12,12,24],350:[3.67,3.67,7.33,11,11,11,22],400:[4.75,3.8,6.33,9.5,9.5,9.5,19],450:[4.5,4.5,6,9,9,9,18],500:[5.5,4.71,5.5,8.25,8.25,8.25,16.5]}
t=open(T+'toa.txt').read();s=t[t.index('Divisor value'):];s=s[:s.index('|}')]
TOA_DIV={a:float(b.replace(',','')) for a,b in re.findall(r'plinkt\|([^|}]+)[^\n]*\|\| *([\d.,]+)',s)}
assert len(TOA_DIV)>=20,TOA_DIV

# Nex: "Two common drops are guaranteed after each kill", the wiki lists only Common/Uncommon. Estimate: Common weight 3, Uncommon 1.
_nx=[json.loads(r['drop_json']).get('Rarity') for r in D if (json.loads(r['drop_json']).get('Dropped from') or '').strip()=='Nex']
NEXW={'Common':3,'Uncommon':1};NEXT=sum(NEXW.get(x,0) for x in _nx) or 1
entries=[];missing=[]
for m in MON:
    name=m[1];grp=m[2]
    if name in SKIPMON or name in MERGE: continue
    sp=SPECIAL.get(name,{});src=sp.get('src',[m[4]]);kind=sp.get('kind','drop')
    rows=[]
    for si,s in enumerate(src):
        for var,j in rows_by.get(lc(s),[]):
            if sp.get('asvar'): var=s
            if var in sp.get('skip',[]): continue
            if sp.get('only') and var not in sp['only']: continue
            if kind=='tfa': j=dict(j,_v=var);var=''  # Unique / Standard are sub-tables of one chest, not versions
            rows.append((var,j))
    if not rows:
        alt=[k for k in rows_by if k==lc(name)]
        if alt: rows=rows_by[alt[0]]
    rows=rows+[('',dict(r,**{'Drop Quantity':r.get('Drop Quantity','1')})) for r in MANUAL.get(name,[])]
    if not rows: missing.append(name);continue
    if len({v for v,_ in rows if v})==1: rows=[('',j) for v,j in rows]  # a single variant is just the boss
    vars_=[]
    for v,_ in rows:
        if v and v not in vars_: vars_.append(v)
    if kind=='cum': vars_.sort(key=lambda v:int(re.sub(r'\D','',v) or 0))
    if kind=='tob': vars_=['Entry Mode']+vars_
    WU=set()
    _pf=T+'pages/'+re.sub(r'\W','_',m[4] or '')+'.txt'
    if m[4] and os.path.exists(_pf):
        _mm=re.search(r'\n===\s*Uniques?\s*===\s*\n(.*?)(?=\n===[^=])',open(_pf).read(),re.S)
        if _mm: WU=set(x.strip() for x in re.findall(r'DropsLine\|name=([^|}]+)',_mm.group(1)))
    seen=set();T_=[]
    for v,j in rows:
        it=j.get('Dropped item') or ''
        if not it or it in ('Nothing',) : continue
        if it in sp.get('skipit',[]) or it in ONCE: continue  # one-time untradeable rolls (don't show them)
        if kind=='tob' and it in ('Cabbage','Message (Theatre of Blood)'): continue
        if kind=='toa' and (j.get('Rarity')=='Always'): continue  # challenge rewards (remnants, kits) and dung
        p=rate(j.get('Rarity'))
        if p is None and name=='Nex' and j.get('Rarity') in('Common','Uncommon'): j=dict(j,Rolls=2,_est=1);p=NEXW[j['Rarity']]/NEXT
        if kind=='toa' and it in ('Clue scroll (elite)',"Tumeken's guardian"): p=0  # modelled in the page
        if kind=='cox' and it in ('Dark journal','Ancient tablet'): continue  # one-off items
        if p is None: continue
        rolls=int(j.get('Rolls') or 1)
        key=(v,it,round(p,9),rolls,j.get('Drop Quantity'))
        if key in seen: continue
        seen.add(key)
        vi=-1 if not v else vars_.index(v)
        role=''
        if kind=='tfa': role='u' if j.get('_v')=='Unique' else ('c' if rolls>1 else 't')
        if kind in('cox','tob','toa'):
            role='u' if (v and kind!='toa') or (kind=='toa' and rolls==1 and p<1 and j.get('Rarity','').endswith('/24')) else ('c' if rolls>1 else 't')
        mq=max(b for a,b in qty(j.get('Drop Quantity'),j.get('Quantity Low'),j.get('Quantity High')))
        lt=logtabs(it);mytab=TAB.get(name,name);mytab=set(mytab) if isinstance(mytab,tuple) else {mytab}
        u=1 if (mytab&lt or 'All Pets' in lt or (grp=='Monsters' and ('Slayer' in lt or 'Miscellaneous' in lt) and dsrc[it]<=20)) else 0
        # not unique: shared/common drops even if the log lists them (2026-12-18: dragon halberd/scimitar, mystic, ancient staff...)
        if u and 'All Pets' not in lt and (dsrc[it]>=7 and it!='Draconic visage' and not it.startswith('Godsword shard') or re.match(r'(Mystic |Black boots|Adamant boots|Araxyte venom sac|Awakener.s orb|(Blood|Ice|Shadow|Smoke) quartz|Barrel of demonic tallow)',it) or re.search(r'teleport( scroll)?$',it,re.I) or mq>5 or p>=1): u=0  # 2026-12-18: DT2 quartz/orbs are separate rolls, not part of the unique roll (Duke = 1/90); no rate cut-off (it hid the Whisperer's awakener's orb); 'Always' items aren't uniques
        if (name,it) in MANUAL_U: u=1  # manual calls
        if it in WU and mq<=5: u=1  # 2026-12-18: items in the wiki page's own Uniques section are uniques (e.g. dragon pickaxe on Callisto)
        if name=='Barrows' and re.match(r"(Ahrim|Dharok|Guthan|Karil|Torag|Verac)'s",it): u=1
        if kind in('cox','tob','toa','tfa'): u=1 if role=='u' else (0 if role=='c' else u)
        row=[item(it),round(p,9),rolls,qty(j.get('Drop Quantity'),j.get('Quantity Low'),j.get('Quantity High')),vi,u,role]
        mden=re.match(r'^~?[\d.]+\s*/\s*([\d.,]+)',(j.get('Rarity') or '').strip())
        row+=[0,TOA_DIV.get(it,0) if kind=='toa' and role=='c' else 0]
        T_.append((row,(vi,rolls,'nex' if j.get('_est') else (mden.group(1).replace(',','') if mden else None))))
    # rows sharing variant, roll count and rarity denominator whose chances add up to ~1 are one table (one item per roll)
    gs=collections.defaultdict(list)
    for row,k in T_:
        if k[2] and row[1]<1 and not row[6]: gs[k].append(row)
    gid=0
    for k,rs in gs.items():
        tot=sum(r[1] for r in rs)
        if len(rs)>=3 and 0.5<=tot<=1.02:  # Phosani's commons add up to 101/100 on the wiki
            gid+=1
            for r in rs: r[7]=gid
    T_=[r for r,_ in T_]
    for r in T_: r.append(1 if ('All Pets' in logtabs(items[r[0]]) or re.match(r'(Jar of |Parasitic egg)',items[r[0]])) else 0)
    # uniques first, then by rarity
    T_.sort(key=lambda r:(-r[5],r[1]))
    for r in T_:
        if items[r[0]] in ('Fire cape','Infernal cape'): r[5]=1
    e=dict(n=sp.get('name',name),g=grp,ic=m[3],k=kind,v=vars_,t=T_,w=m[4])
    if vars_: e['dv']=len(vars_)-1 if (kind=='cum' or name in('Tempoross','Crystalline Hunllef')) else (1 if kind in('tob',) else 0)
    if kind=='toa': e['tw']=TOA_W
    # the wiki's own stated chance (2026-12-18: use the wiki's numbers, don't work them out). Read from the boss page's Drops section:
    # "any unique" sentences first (e.g. Phosani ~1/111, Graardor 7/508), else "chance of rolling the unique (drop) table" (DT2 1/90 ...).
    pf=T+'pages/'+re.sub(r'\W','_',m[4] or '')+'.txt'
    if m[4] and os.path.exists(pf) and kind=='drop':
        pt=open(pf).read();a=pt.find('==Drops==');pt=pt[a:] if a>=0 else pt
        b=re.search(r'\n==[^=]',pt[3:]);pt=pt[:b.start()+3] if b else pt
        pt=re.sub(r'<ref[^>/]*/>|<ref[^>]*>.*?</ref>','',pt,flags=re.S)
        FR=r"'*~?(\d+)/([\d,.]+)'*"
        PATS=[('any',r"(?:chance (?:to get|of getting|of receiving) (?:any|a) unique[^.\n]{0,60}? is|effective (?:drop rate|chance) (?:for|of) [^.\n]{0,170}? is|effective chance of)\s*"+FR),
              ('table',FR+r"[^\n]{0,40}?chance (?:of|to) (?:rolling|roll|hit|hitting) the (?:tradeable |tradable |rare |main )?unique (?:drop |sub-)?table"),
              ('table',r"(?:chance to roll|[Oo]dds of hitting) the unique table(?: is)?\s*"+FR),
              ('table',r"\broll\s*"+FR+r" for the (?:tradeable )?unique (?:drop )?table"),
              ('table',FR+r" chance of rolling the uniques? sub-table")]
        found={}
        for kd,pat in PATS:
            for mm in re.finditer(pat,pt,re.I):
                line=pt[pt.rfind('\n',0,mm.start())+1:pt.find('\n',mm.end())]
                if re.search(r'increased from|decreased from|reverted|was changed',line,re.I): continue
                hd=re.findall(r'\n====?\s*([^=\n]+?)\s*====?\n',pt[:mm.start()]);hd=hd[-1] if hd else ''
                vv=vars_.index(hd) if hd in vars_ else 0
                found.setdefault(kd,{}).setdefault(vv,int(mm.group(1))/float(mm.group(2).replace(',','').rstrip('.')))
        for kd in ('table','any'):  # same kind of number across sibling bosses (Callisto/Venenatis/Vet'ion all say 'unique table')
            if kd in found and name not in('The Nightmare','Nex'):
                ut=found[kd];e['ut']=[ut.get(k,ut.get(0)) for k in range(max(1,len(vars_)))];e['utk']=kd;break
    if name in('The Nightmare','Nex'): e['tm']='nm' if name=='The Nightmare' else 'nex'
    if sp.get('icon'): e['ii']=item(sp['icon'])
    entries.append(e)
print('missing:',missing,file=sys.stderr)

# ---- icons -> atlas
C=36;cols=32
def fetch(n):
    f=img.get(n) or img.get(n.split('#')[0]) or img.get(re.sub(r'\s*\(.*\)$','',n))
    if not f: return n,None
    fn=f.replace('File:','').replace(' ','_')
    u='https://oldschool.runescape.wiki/images/'+urllib.parse.quote(fn)
    cache=T+'img/'+re.sub(r'[^\w.()-]','_',fn)
    if os.path.exists(cache): return n,open(cache,'rb').read()
    for k in range(3):
        try:
            b=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'osrs-pvm-hub build'}),timeout=40).read()
            os.makedirs(T+'img',exist_ok=True);open(cache,'wb').write(b);return n,b
        except Exception as ex: time.sleep(1.5)
    return n,None
with cf.ThreadPoolExecutor(8) as ex: got=dict(ex.map(fetch,items))
rows_=(len(items)+cols-1)//cols
A=Image.new('RGBA',(cols*C,rows_*C));noimg=[]
for i,n in enumerate(items):
    b=got.get(n)
    if not b: noimg.append(n);continue
    try: im=Image.open(io.BytesIO(b)).convert('RGBA')
    except Exception: noimg.append(n);continue
    bb=im.getbbox()
    if bb: im=im.crop(bb)
    w,h=im.size;s=min(C/w,C/h,1)
    if s<1: im=im.resize((max(1,round(w*s)),max(1,round(h*s))),Image.LANCZOS)
    A.paste(im,((i%cols)*C+(C-im.size[0])//2,(i//cols)*C+(C-im.size[1])//2),im)
A.save(OUT+'/items.png')
print('no image:',noimg[:40],len(noimg),file=sys.stderr)
data=dict(built=time.strftime('%Y-%m-%d'),cell=C,cols=cols,items=[[n,price(n)] for n in items],e=entries)
open(OUT+'/loot.json','w').write(json.dumps(data,separators=(',',':')))
print('entries',len(entries),'items',len(items),'bytes',os.path.getsize(OUT+'/loot.json'),A.size)
