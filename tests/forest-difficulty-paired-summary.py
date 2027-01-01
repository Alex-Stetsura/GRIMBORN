#!/usr/bin/env python3
"""Convert legal-engine JSON to a reproducible small CSV without inferring wins."""
import argparse, csv, json, pathlib
p=argparse.ArgumentParser()
p.add_argument('results', type=pathlib.Path)
p.add_argument('out',type=pathlib.Path)
a=p.parse_args()
rows=[]
for f in sorted(a.results.glob('forest-d*-h*.json')):
    doc=json.loads(f.read_text())
    for r in doc['results']:
        fatal=r.get('deathCause') or {}
        guard=next((x for x in r['bosses'] if x.get('finalGuardian')), {})
        pspent=sum(x['cost'] for x in r['purchaseLog'])
        assert pspent==r['legalBudget']==660
        row=dict(difficulty=r['difficulty'],hero=r['hero'],name=r['name'],seed=r['seed'],budget=r['legalBudget'],spent=pspent,goal=r.get('goalText',''),seconds=r['time'],outcome='WIN' if r['win'] else 'TIMEOUT' if r['timeout'] else 'DEATH',kills=r['kills'],level=r['level'],bosses_defeated=sum(b['end'] is not None for b in r['bosses']),bosses_spawned=len(r['bosses']),guardian_remaining=guard.get('remainingHp',0 if guard and guard.get('end') is not None else ''),root_cuts=';'.join(str(q['time']) for q in r.get('rootCuts',[])),min_hp_ratio=r['minAliveHpRatio'],end_hp=r['hp'],max_hp=r['maxHp'],damage_events=r['damageEvents']['count'],fatal_kind=fatal.get('kind',''),fatal_source=fatal.get('title',''),fatal_attack=fatal.get('attack',''))
        rows.append(row)
assert len({(r['difficulty'],r['hero'],r['seed']) for r in rows})==len(rows)
with a.out.open('w') as f:
    w=csv.DictWriter(f,fieldnames=rows[0].keys());w.writeheader();w.writerows(rows)
print(f'{len(rows)}/8 routes available')
for r in rows:
    print(r['difficulty'],r['name'],r['seed'],r['outcome'],r['seconds'],f"boss {r['bosses_defeated']}/{r['bosses_spawned']}",f"lvl{r['level']}",r['fatal_source'])
