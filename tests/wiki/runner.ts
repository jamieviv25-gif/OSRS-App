// Wiki DPS calculator reference runner (weirdgloop/osrs-dps-calc engine). Bundled by build.sh; reads JSON cases on stdin, prints results.
// case: {mon:[name,version], inputs?, eq:{slot:[name,version?]}, skills?, pots?:[PotionName], prayers?:[PrayerName], style:{type,stance}, buffs?, spell?, spec?}
import { getTestMonster, getTestPlayer, findEquipment, findSpell } from '@/tests/utils/TestUtils';
import PlayerVsNPCCalc from '@/lib/PlayerVsNPCCalc';
import { Prayer } from '@/enums/Prayer';
import Potion from '@/enums/Potion';
import { PotionMap } from '@/utils';
import * as fs from 'fs';
import eqj from '../../../cdn/json/equipment.json';
import { getMonsters } from '@/lib/Monsters';
const EQ = eqj as any[]; const MONS = getMonsters() as any[];
// our names are "Name (Version)" or just "Name": find the wiki row
function split(n: string, list: any[]): [string, string] {
  if (list.some((x) => x.name === n)) { const r = list.find((x) => x.name === n && !x.version) || list.find((x) => x.name === n); return [n, r.version || '']; }
  for (let i = n.indexOf(' ('); i > 0; i = n.indexOf(' (', i + 1)) {
    const a = n.slice(0, i), v = n.slice(i + 2, -1);
    if (n.endsWith(')') && list.some((x) => x.name === a && x.version === v)) return [a, v];
  }
  const u = /^(.*) \(unp\)$/.exec(n);
  if (u) { const r = list.find((x) => x.name === u[1] && /^(Unpoisoned|)$/.test(x.version || '')); if (r) return [r.name, r.version || '']; }
  throw new Error('wiki has no ' + n);
}
const cases = JSON.parse(fs.readFileSync(0, 'utf8'));
const out = cases.map((c: any) => {
  try {
    const mon = getTestMonster(...split(c.mon, MONS), { inputs: c.inputs || {} } as any);
    mon.inputs.monsterCurrentHp = c.hp || 999999;
    const equipment: any = {};
    for (const [s, v] of Object.entries(c.eq || {})) { const [n, ver] = split(v as string, EQ); equipment[s] = findEquipment(n, ver); }
    const skills = Object.assign({ atk: 99, str: 99, def: 99, ranged: 99, magic: 99, hp: 99, prayer: 99, mining: 99, herblore: 99 }, c.skills || {});
    const boosts: any = { atk: 0, str: 0, def: 0, ranged: 0, magic: 0, hp: 0, prayer: 0, mining: 0, herblore: 0 };
    for (const pn of c.pots || []) { const r = (PotionMap as any)[(Potion as any)[pn]].calculateFn(skills); for (const k in r) boosts[k] = Math.max(boosts[k], r[k]); }
    if (c.boosts) Object.assign(boosts, c.boosts);
    const player = getTestPlayer(mon, {
      equipment, skills, boosts,
      prayers: (c.prayers || []).map((p: string) => (Prayer as any)[p]),
      style: c.style, buffs: c.buffs || {}, spell: c.spell ? findSpell(c.spell) : null,
      ...(c.attackSpeed ? { attackSpeed: c.attackSpeed } : {}),
    } as any);
    if (c.dart && player.equipment.weapon) { const [dn, dv] = split(c.dart, EQ); const d = findEquipment(dn, dv); player.equipment.weapon = { ...player.equipment.weapon, itemVars: { blowpipeDartName: d.name, blowpipeDartId: d.id } } as any; Object.assign(player, (require('@/lib/Equipment') as any).calculateEquipmentBonusesFromGear(player, mon)); }
    let calc = new PlayerVsNPCCalc(player, mon, { loadoutName: 't', usingSpecialAttack: !!c.spec } as any);
    // start at full (scaled) HP, the way the wiki page does: the first pass clamps the HP to the scaled maximum
    if (!c.hp) { mon.inputs.monsterCurrentHp = (calc as any).monster.skills.hp; calc = new PlayerVsNPCCalc(player, mon, { loadoutName: 't', usingSpecialAttack: !!c.spec } as any); }
    const d = calc.getDistribution();
    return { max: d.getMax(), acc: calc.getDisplayHitChance(), dps: calc.getDps(), ttk: calc.getTtk(), aR: calc.getMaxAttackRoll(), dR: calc.getNPCDefenceRoll(), spd: calc.getAttackSpeed() };
  } catch (e: any) { return { err: String(e && e.message || e).slice(0, 200) }; }
});
process.stdout.write(JSON.stringify(out));
