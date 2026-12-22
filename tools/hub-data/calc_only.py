# Refresh only the hub's calculator copy (site/calc/) from dps-calc, the same way assemble.py does it,
# for when /tmp/ca (the hub's task data) is gone. Usage: python3 calc_only.py [site]   (default ca-hub/site)
import shutil,sys,os
H='/mnt/project-files/ca-hub/';C='/mnt/project-files/dps-calc/'
out=sys.argv[1] if len(sys.argv)>1 else H+'site'
cd=out+'/calc';tmp=cd+'.tmp';shutil.rmtree(tmp,ignore_errors=True);os.makedirs(tmp)
for f in ('items.json','monsters.json','atlas.png'): shutil.copy(C+f,tmp+'/'+f)
shutil.copytree(C+'icons',tmp+'/icons')
h=open(C+'index.html').read();end='}\n</script>\n</body>'
assert h.rstrip().endswith('</html>') and h.count(end)>=1,'calc page end changed'
bad='if(S.monStats&&S.monName&&S.monStats.floorLvl===undefined)S.monStats.floorLvl=drainLvl(S.monName);\n'
if bad in h:
    h=h.replace(bad,'',1);k=h.index('function drainLvl(');k=h.index('\n',k)+1;h=h[:k]+bad+h[k:]
i=h.rfind(end);h=h[:i]+open(H+'build/bridge.js').read()+'\n'+h[i:]
open(tmp+'/index.html','w').write(h)
shutil.rmtree(cd+'.old',ignore_errors=True)
if os.path.exists(cd): os.rename(cd,cd+'.old')
os.rename(tmp,cd);shutil.rmtree(cd+'.old',ignore_errors=True)
print('ok',len(h))
