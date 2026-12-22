# Copies the artifact's files into desktop/app/ and swaps Google Fonts for bundled fonts so it runs offline.
import shutil,os,re,sys
SRC=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));DST=sys.argv[1]
FONTS=sys.argv[2]  # node_modules/@fontsource
shutil.rmtree(DST,ignore_errors=True);os.makedirs(DST+"/fonts")
for f in ["items.json","monsters.json","atlas.png","bank.txt"]:shutil.copy(f"{SRC}/{f}",DST)
shutil.copytree(f"{SRC}/icons",DST+"/icons")
css=""
for fam,w in [("inter",400),("inter",500),("inter",600),("inter",700),("cinzel",700)]:
  n=f"{fam}-latin-{w}-normal.woff2";shutil.copy(f"{FONTS}/{fam}/files/{n}",DST+"/fonts/")
  css+=f'@font-face{{font-family:"{fam.title()}";font-weight:{w};font-style:normal;font-display:swap;src:url({n}) format("woff2")}}\n'
open(DST+"/fonts/fonts.css","w").write(css)
s=open(f"{SRC}/index.html").read()
s2=re.sub(r'<link rel="preconnect" href="https://fonts.googleapis.com">\n<link href="https://fonts.googleapis.com/css2[^"]*" rel="stylesheet">','<link href="fonts/fonts.css" rel="stylesheet">',s)
assert s2!=s
open(DST+"/index.html","w").write(s2)
print("ok")
