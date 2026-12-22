# Copies the PvM hub (ca-hub/site: hub page + calc/ + upgrades/ + loot/) into the desktop app folder and swaps
# Google Fonts for bundled fonts so it runs offline. Usage: python3 prepare_hub.py <out>/app <node_modules>/@fontsource
import shutil,os,re,sys
SITE="/mnt/project-files/ca-hub/site";DST=sys.argv[1];FONTS=sys.argv[2]
shutil.rmtree(DST,ignore_errors=True);shutil.copytree(SITE,DST)
os.makedirs(DST+"/fonts",exist_ok=True)
css=""
for fam,w in [("inter",400),("inter",500),("inter",600),("inter",700),("cinzel",700)]:
  n=f"{fam}-latin-{w}-normal.woff2";shutil.copy(f"{FONTS}/{fam}/files/{n}",DST+"/fonts/")
  css+=f'@font-face{{font-family:"{fam.title()}";font-weight:{w};font-style:normal;font-display:swap;src:url({n}) format("woff2")}}\n'
open(DST+"/fonts/fonts.css","w").write(css)
# the desktop window icon (the hub site has no app.png of its own)
ico="/mnt/project-files/dps-calc/icons/app.png"
if os.path.exists(ico):shutil.copy(ico,DST+"/icons/app.png")
for page,rel in [("index.html","fonts/fonts.css"),("calc/index.html","../fonts/fonts.css"),("upgrades/index.html","../fonts/fonts.css"),("loot/index.html","../fonts/fonts.css")]:
  p=f"{DST}/{page}"
  if not os.path.exists(p):continue
  s=open(p).read()
  s2=re.sub(r'<link rel="preconnect" href="https://fonts.googleapis.com">\s*<link href="https://fonts.googleapis.com/css2[^"]*" rel="stylesheet">',f'<link href="{rel}" rel="stylesheet">',s)
  assert s2!=s,"font link not found in "+page
  assert "fonts.googleapis.com" not in s2,"other Google Fonts use in "+page
  open(p,"w").write(s2)
print("ok")
