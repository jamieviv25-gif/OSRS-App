# Adds the Loot tab to a hub page (src.html or site/index.html). Idempotent.
import sys
p=sys.argv[1];s=open(p).read()
if 'data-tab="loot"' in s: print('already');sys.exit()
def rep(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b)
rep('<button type="button" data-tab="calc"','<button type="button" data-tab="loot" aria-pressed="false"><img src="icons/loot.png" alt="">Loot</button>\n    <button type="button" data-tab="calc"')
rep('<div class="pane hide" id="p-calc"></div>','<div class="pane hide" id="p-loot"></div>\n<div class="pane hide" id="p-calc"></div>')
rep("for(const k of['upg','calc'])","for(const k of['upg','loot','calc'])")
rep("  ls.set('hub-tab',id)}","""  if(id==='loot'&&!document.querySelector('#p-loot iframe')){const f=document.createElement('iframe');f.src='loot/index.html';f.title='Boss loot';document.getElementById('p-loot').appendChild(f)}
  ls.set('hub-tab',id)}""")
open(p,'w').write(s);print('patched',p)
