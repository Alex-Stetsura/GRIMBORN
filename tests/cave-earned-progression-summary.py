#!/usr/bin/env python3
"""Summarise the paired earned-progression Cave audit; assert each drawn card
and all real purchase amounts. Save reserve is separate from net run payout."""
import argparse,csv,json,pathlib
p=argparse.ArgumentParser()
p.add_argument('results', type=pathlib.Path)
p.add_argument('out',type=pathlib.Path)
a=p.parse_args()
rows=[]
for f in sorted(a.results.glob('cave-earned-h*-d*.json')):
    doc=json.loads(f.read_text())
    for r in doc['results']:
        assert r['caveProgressionAudit'] and r['map']==1 and r['hero'] in (0,2) and r['difficulty'] in (0,1)
        assert r['activeBuild']=='default' and r['goal']==('blades' if r['hero']==0 else 'multi')
        assert r['huntressControlPolicy']==(r['hero']==2)
        assert r['legalBudget']==sum(x['cost'] for x in r['purchaseLog'])==1080
        assert sum(x['cost'] for x in r['purchaseLog'] if not x['id'].startswith('local-'))==660
        assert [(x['id'],x['cost']) for x in r['purchaseLog'] if x['id'].startswith('local-')]==[(f'local-{k}',c) for k in ('damage','health','armor') for c in (60,80)]
        prior=r['forestPrior']; sr=r['survivalRanks']; fatal=r.get('deathCause') or {}
        assert prior['forestEarned']==522 and prior['forestClassSpent']==660 and r['startingReserve']==102
        assert r['earnedRelic']=='ancientHeart' and all(x['chosen'] in x['offered'] for x in r['upgradeChoices'])
        assert bool(r['win'])==r['caveCleared']==r['villageUnlocked'], 'unlock only on actual completed Cave win'
        guard=next((x for x in r['bosses'] if x.get('finalGuardian')), {})
        rows.append(dict(hero=r['hero'],name=r['name'],difficulty=r['difficulty'],seed=r['seed'],prior_gold=prior['forestEarned'],historical_spend=prior['forestClassSpent'],cave_local_spend=420,reserve=r['startingReserve'],relic=r['earnedRelic'],relic_used=r['relicUsed'],seconds=r['time'],outcome='WIN' if r['win'] else 'TIMEOUT' if r['timeout'] else 'DEATH',level=r['level'],kills=r['kills'],goal=r['goalText'],bosses_defeated=sum(b['end'] is not None for b in r['bosses']),bosses_spawned=len(r['bosses']),guardian_remaining=guard.get('remainingHp',0 if guard and guard.get('end') is not None else ''),min_hp_ratio=r['minAliveHpRatio'],low_hp_seconds=r['lowHpSeconds'],final_speed=r['finalStats']['speed'],armor=sr['armor'],regen=r['finalStats']['regen'],ward=sr['ward'],gust=sr['gust'],net_run_payout=r['earned']-r['startingReserve'],village_unlocked=r['villageUnlocked'],fatal_kind=fatal.get('kind',''),fatal_source=fatal.get('title',''),fatal_attack=fatal.get('attack','')))
assert len({(r['hero'],r['difficulty'],r['seed']) for r in rows})==len(rows)
with a.out.open('w') as f:
    w=csv.DictWriter(f, fieldnames=rows[0].keys());w.writeheader();w.writerows(rows)
print(f"{len(rows)}/4 routes complete")
for r in rows: print(r)
