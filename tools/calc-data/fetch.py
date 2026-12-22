import json, urllib.request, urllib.parse, sys, time
UA="osrs-dps-calc-prototype (personal project)"
def q(bucket, fields, out):
    rows=[];off=0
    while True:
        query=f"bucket('{bucket}').select({','.join(repr(f) for f in fields)}).limit(500).offset({off}).run()"
        url="https://oldschool.runescape.wiki/api.php?action=bucket&format=json&query="+urllib.parse.quote(query)
        d=json.load(urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":UA})))
        if 'error' in d: print(d); sys.exit(1)
        b=d['bucket']; rows+=b; print(bucket,off,len(b),file=sys.stderr)
        if len(b)<500: break
        off+=500; time.sleep(0.3)
    json.dump(rows,open(out,'w'))
q('infobox_bonuses',['page_name','page_name_sub','stab_attack_bonus','slash_attack_bonus','crush_attack_bonus','range_attack_bonus','magic_attack_bonus','strength_bonus','ranged_strength_bonus','magic_damage_bonus','prayer_bonus','equipment_slot','weapon_attack_speed','combat_style'],'/tmp/wiki/bonuses.json')
q('infobox_item',['page_name','page_name_sub','item_name','image','item_id','tradeable','value'],'/tmp/wiki/items.json')
