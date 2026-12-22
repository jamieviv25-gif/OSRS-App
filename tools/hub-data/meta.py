# Boss groups, access requirements and wiki links -> /tmp/ca/mon_meta.json  [task monster key, display name, group, icon index, wiki page, strategies page or "", reqQuests[], reqSkills{}]
import json
M=json.load(open('/tmp/ca/mon.json'));ms=M['list'];info=M['info']
ALT={"Phosani's Nightmare":"Phosani's Nightmare","Leviathan":"The Leviathan","Whisperer":"The Whisperer","Giants":"Giants' Den"}
G=[('Raids',['Chambers of Xeric','Chambers of Xeric: Challenge Mode','Theatre of Blood: Entry Mode','Theatre of Blood','Theatre of Blood: Hard Mode','Tombs of Amascut: Entry Mode','Tombs of Amascut','Tombs of Amascut: Expert Mode']),
 ('God Wars',['General Graardor',"K'ril Tsutsaroth","Kree'arra",'Commander Zilyana','Nex']),
 ('Desert Treasure II',['Duke Sucellus','Vardorvis','Whisperer','Leviathan']),
 ('Varlamore',['The Hueycoatl','Amoxliatl','Moons of Peril','Fortis Colosseum','Doom of Mokhaiotl']),
 ('TzHaar',['TzTok-Jad','TzKal-Zuk',"TzHaar-Ket-Rak's Challenges"]),
 ('Gauntlet and Nightmare',['Crystalline Hunllef','Corrupted Hunllef','The Nightmare',"Phosani's Nightmare"]),
 ('Slayer bosses',['Abyssal Sire','Alchemical Hydra','Araxxor','Cerberus','Grotesque Guardians','Kraken','Thermonuclear Smoke Devil','Shellbane gryphon']),
 ('Wilderness',['Callisto','Venenatis',"Vet'ion",'Chaos Elemental','Chaos Fanatic','Crazy Archaeologist','Scorpia']),
 ('Other bosses',['Zulrah','Vorkath','Phantom Muspah','Yama','Royal Titans','Tormented Demon','Corporeal Beast','Dagannoth Prime','Dagannoth Rex','Dagannoth Supreme','Kalphite Queen','King Black Dragon','Sarachnis','Giant Mole','Barrows','Skotizo','Deranged Archaeologist','Maggot King','Mad Angel','Brutus','Scurrius','Bryophyta','Obor','Hespori','The Mimic']),
 ('Skilling bosses',['Wintertodt','Tempoross','Zalcano']),
 ('Quest rematches',['Galvek','Glough','Fragment of Seren']),
 ('Monsters',['Aberrant Spectre','Basilisk Knight','Black Dragon','Bloodveld','Brutal Black Dragon','Demonic Gorilla','Fire Giant','Gargoyle','Giants','Greater Demon','Hellhound','Kurask','Lizardman Shaman','Skeletal Wyvern','Wyrm','None'])]
Q={'Vorkath':['Dragon Slayer II'],'Galvek':['Dragon Slayer II'],'Zulrah':['Regicide'],'Crystalline Hunllef':['Song of the Elves'],'Corrupted Hunllef':['Song of the Elves'],
 'Zalcano':['Song of the Elves'],'Fragment of Seren':['Song of the Elves'],'Glough':['Monkey Madness II'],'Demonic Gorilla':['Monkey Madness II'],
 'Phantom Muspah':['Secrets of the North'],'Duke Sucellus':['Desert Treasure II - The Fallen Empire'],'Vardorvis':['Desert Treasure II - The Fallen Empire'],
 'Whisperer':['Desert Treasure II - The Fallen Empire'],'Leviathan':['Desert Treasure II - The Fallen Empire'],'The Nightmare':['Priest in Peril'],"Phosani's Nightmare":['Priest in Peril'],
 'Barrows':['Priest in Peril'],'Tombs of Amascut':['Beneath Cursed Sands'],'Tombs of Amascut: Entry Mode':['Beneath Cursed Sands'],'Tombs of Amascut: Expert Mode':['Beneath Cursed Sands'],
 'The Hueycoatl':['Children of the Sun'],'Fortis Colosseum':['Children of the Sun'],'Moons of Peril':['Perilous Moons'],'Amoxliatl':['The Heart of Darkness'],
 'Doom of Mokhaiotl':['The Final Dawn'],'Yama':['A Kingdom Divided'],'Brutus':['The Ides of Milk'],'Shellbane gryphon':['Troubled Tortugans'],
 'Maggot King':['The Blood Moon Rises'],'Mad Angel':['Fallen From Grace'],'Tormented Demon':['While Guthix Sleeps'],'Basilisk Knight':['The Fremennik Exiles'],'Araxxor':['Priest in Peril']}
S={'Abyssal Sire':{'Slayer':85},'Alchemical Hydra':{'Slayer':95},'Araxxor':{'Slayer':92},'Cerberus':{'Slayer':91},'Grotesque Guardians':{'Slayer':75},'Kraken':{'Slayer':87},
 'Thermonuclear Smoke Devil':{'Slayer':93},'Shellbane gryphon':{'Slayer':51},'Aberrant Spectre':{'Slayer':60},'Basilisk Knight':{'Slayer':60},'Bloodveld':{'Slayer':50},
 'Gargoyle':{'Slayer':75},'Kurask':{'Slayer':70},'Skeletal Wyvern':{'Slayer':72},'Wyrm':{'Slayer':62},'Hespori':{'Farming':65},'Wintertodt':{'Firemaking':50},
 'Tempoross':{'Fishing':35},'Zalcano':{'Mining':70,'Smithing':70}}
out=[];seen=set()
for g,l in G:
    for m in l:
        assert m in ms or m=='None',m; seen.add(m)
        i=info.get(m,{}); wp=ALT.get(m,m) if m!='None' else 'Thrall'
        st=i.get('strat') or info.get(wp,{}).get('strat') or ''
        out.append([m,m if m!='None' else 'Thralls',g,ms.index(m) if 'file' in i else -1,wp,st,Q.get(m,[]),S.get(m,{})])
assert seen-{'None'}==set(ms),set(ms)-seen
json.dump(out,open('/tmp/ca/mon_meta.json','w'),separators=(',',':'))
print(len(out))
