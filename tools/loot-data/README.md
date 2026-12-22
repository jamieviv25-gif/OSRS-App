# Loot tab (site/loot/)
Boss loot viewer + kill simulator, an iframe tab in the hub ("Loot"). Standalone page: loot.html -> site/loot/index.html.
Rebuild data (drop tables, item icon atlas, GE prices):
  python3 fetch.py                      # wiki buckets + prices into /tmp/loot
  python3 build_loot.py ../site/loot    # loot.json + items.png
  cp loot.html ../site/loot/index.html
Hub wiring: python3 patch_hub.py <hub html> (idempotent; already applied to src.html and site/index.html).
Tests: (cd ../site && python3 -m http.server 8766) then node ../tests/loot/l2.js (sim vs rates), l4.js (bad input, speed).
Model notes: rows sharing variant+rolls+rarity denominator that sum to ~1 are one table (one item per roll); others roll alone.
Raids are modelled in the page: CoX (team points/size, 8,676 pts per 1%, cap 65.7%), ToB (1/9.1, HM 1/7.7, split by team size),
ToA (raid level + points formula, level-bracket unique weights, divisor-based commons, thread 1/10 then 1/50).

## Fractured Archive (2026-12-18)
Not in the combat achievements MON list, so build_loot.py inserts it after ToA (kind 'tfa', source "Chest (The Fractured Archive)", Junk skipped, icon = Archivist's folio item via e.ii).
Page model: team size 1-8 -> deathless team purple chance (1/17,1/17,1/12.5,1/10.5,1/9.5,1/8.5,1/8,1/7.5), times your contribution share. No purple = 3 standard rolls, each 1/51 x5 quantity. Folio once, 4 fragments 1/14 with dupe avoidance, clue 1/10, Orion 1/750. Deaths/cabbage not modelled.
## Small PC updates
loot.json may carry x (first index of extra icons) and xi (data-URL atlas) so a PC update can keep the old items.png; /tmp/pt/mkpatch.py style patches (copy/insert ops, gzip, base64) keep the Remote Control transfer to ~20 KB.
