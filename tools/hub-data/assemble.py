# src.html + /tmp/ca/mon_meta.json -> <site>/index.html ; copies tasks.json, atlas.png, icons/ ;
# copies the DPS calculator into <site>/calc/ (no bank.txt) with build/bridge.js injected before the calc script's closing brace.
import json,shutil,sys,os
H='/mnt/project-files/ca-hub/';C='/mnt/project-files/dps-calc/'
out=sys.argv[1];os.makedirs(out,exist_ok=True)
src=open(H+'src.html').read()
meta=open('/tmp/ca/mon_meta.json').read().replace('<','\\u003c')
open(out+'/index.html','w').write(src.replace('/*MON*/[]',meta))
for f in ('tasks.json','atlas.png'): shutil.copy('/tmp/ca/'+f,out+'/'+f)
shutil.rmtree(out+'/icons',ignore_errors=True);shutil.copytree(H+'icons',out+'/icons')
cd=out+'/calc';shutil.rmtree(cd,ignore_errors=True);os.makedirs(cd)
for f in ('items.json','monsters.json','atlas.png'): shutil.copy(C+f,cd+'/'+f)
shutil.copytree(C+'icons',cd+'/icons')
h=open(C+'index.html').read()
end='}\n</script>\n</body>'
assert h.rstrip().endswith('</html>') and h.count(end)>=1, 'calc page end changed'
# hub-copy patch: the calc reads DRLVL before it is declared on a second load (fixed here until the calculator is fixed)
bad='if(S.monStats&&S.monName&&S.monStats.floorLvl===undefined)S.monStats.floorLvl=drainLvl(S.monName);\n'
if bad in h:
    h=h.replace(bad,'',1)
    k=h.index('function drainLvl(');k=h.index('\n',k)+1
    h=h[:k]+bad+h[k:]
i=h.rfind(end)
h=h[:i]+open(H+'build/bridge.js').read()+'\n'+h[i:]
open(cd+'/index.html','w').write(h)
print('ok',len(h))
