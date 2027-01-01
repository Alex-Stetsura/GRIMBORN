#!/usr/bin/env python3
"""Summarise legal audit JSON, validate selected card was offered in each roll."""
import argparse,csv,json,pathlib
p=argparse.ArgumentParser()
p.add_argument('results', type=pathlib.Path)
p.add_argument('out',type=pathlib.Path)
a=p.parse_args()
routes={}
rows=[]
for f in sorted(a.results.glob('huntress-warrior-policy-*-seed-*.json')):
    d=json.loads(f.read_text())
    for r in d['results']:
        assert r['difficulty']==1 and r['map']==0 and r['hero']==2 and r['activeBuild']=='default'
        assert r['legalBudget']==sum(x['cost'] for x in r['purchaseLog'])==660
        assert r['goal']=='multi'
        assert all(x['chosen'] in x['offered'] for x in r['upgradeChoices'])
        ranks=r['survivalRanks']; fatal=r.get('deathCause') or {}
        k=(r['seed'],int(r['huntressControlPolicy']))
        assert k not in routes
        routes[k]=r
        rows.append(dict(seed=r['seed'],policy=k[1],seconds=r['time'],outcome='WIN' if r['win'] else 'TIMEOUT' if r['timeout'] else 'DEATH',level=r['level'],kills=r['kills'],bosses_defeated=sum(b['end'] is not None for b in r['bosses']),bosses_spawned=len(r['bosses']),min_hp_ratio=r['minAliveHpRatio'],low_hp_seconds=r['lowHpSeconds'],final_speed=r['finalStats']['speed'],speed_ranks=ranks['speed'],armor=ranks['armor'],regen_ranks=ranks['regen'],regen=r['finalStats']['regen'],ward_ranks=ranks['ward'],gust_ranks=ranks['gust'],actual_picks=len(r['upgradeChoices']),legal_gold=r['legalBudget'],fatal_source=fatal.get('title',''),fatal_attack=fatal.get('attack','')))
with a.out.open('w') as f:
    w=csv.DictWriter(f, fieldnames=rows[0].keys());w.writeheader();w.writerows(rows)
print(f"{len(rows)}/4 routes complete")
for r in rows: print(r)
for seed in sorted({k[0] for k in routes}):
    if (seed,0) not in routes or (seed,1) not in routes: continue
    before=routes[seed,0]['upgradeChoices'];after=routes[seed,1]['upgradeChoices']
    for b,c in zip(before,after):
        if b['offered']!=c['offered'] or b['chosen']!=c['chosen']:
            print('first divergence',seed,'level',b['level'],'control',b,'survival',c)
            break
