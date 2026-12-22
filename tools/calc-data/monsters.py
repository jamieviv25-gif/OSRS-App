import json,re,sys
sys.path.insert(0,'/mnt/project-files/dps-calc/build')
from fetch_lib import q
q('infobox_monster',['page_name','page_name_sub','name','combat_level','hitpoints','defence_level','magic_level','magic_attack_bonus','stab_defence_bonus','slash_defence_bonus','crush_defence_bonus','magic_defence_bonus','light_range_defence_bonus','standard_range_defence_bonus','heavy_range_defence_bonus','attribute','size','elemental_weakness','elemental_weakness_percent','flat_armour'],'/tmp/wiki/monsters.json')
