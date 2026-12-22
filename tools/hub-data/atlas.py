# Monster + tier icons -> atlas.png (48px cells, 16 cols). Index: monsters in mon.json list order, then 6 tier icons.
import json,urllib.request,urllib.parse,io,sys
from PIL import Image
M=json.load(open('/tmp/ca/mon.json'));ms=M['list'];info=M['info']
tiers=['easy','medium','hard','elite','master','grandmaster']
tim=[]
for t in tiers:
    u='https://oldschool.runescape.wiki/api.php?'+urllib.parse.urlencode(dict(action='query',titles=f'File:Combat Achievements - {t} tier icon.png',prop='imageinfo',iiprop='url',format='json'))
    j=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'osrs-ca-hub-build'})))
    url=list(j['query']['pages'].values())[0]['imageinfo'][0]['url']
    tim.append(Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'osrs-ca-hub-build'})).read())))
ims=[Image.open(info[m]['file']) if 'file' in info[m] else None for m in ms]+tim
C=48;cols=16;rows=(len(ims)+cols-1)//cols
A=Image.new('RGBA',(cols*C,rows*C))
for i,im in enumerate(ims):
    if im is None: continue
    im=im.convert('RGBA');bb=im.getbbox()
    if bb: im=im.crop(bb)
    w,h=im.size;s=min(C/w,C/h)
    if s>=1: s=min(int(s),2)  # pixel icons: integer upscale up to 2x
    im=im.resize((max(1,round(w*s)),max(1,round(h*s))),Image.NEAREST if s>=1 else Image.LANCZOS)
    A.paste(im,((i%cols)*C+(C-im.size[0])//2,(i//cols)*C+(C-im.size[1])//2),im)
A.save(sys.argv[1])
print(A.size,len(ims))
