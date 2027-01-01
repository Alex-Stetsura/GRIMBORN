import csv,json,pathlib,sys
root=pathlib.Path(sys.argv[1]);out=pathlib.Path(sys.argv[2]);rows=[]
for hero in (0,2):
 for tier in (0,1):
  p=root/f'village-earned-h{hero}-d{tier}.json';d=json.loads(p.read_text());r=d['results'][0]
  assert (r['hero'],r['difficulty'],r['map'],r['seed'])==(hero,tier,2,12764594)
  assert r['villageProgressionAudit'] and not r['fixtureUnlock'] and r['activeBuild']=='default'
  assert r['legalBudget']==1560 and r['startingReserve']==(85 if hero==0 else 56)
  assert r['earnedRelic']=='fallenSeal' and r['priorCampaign']['forestEarned']==522 and r['priorCampaign']['caveNetPayout']==(463 if hero==0 else 434)
  assert all(c['chosen'] in c['offered'] for c in r['upgradeChoices'])
  expected=[('damage',50),('damage',85),('damage',120),('regen',50),('regen',85),('hp',50),('hp',85),('armor',50),('armor',85)]+[(f'cave-local-{k}',i) for k in ('damage','health','armor') for i in (60,80)]+[(f'local-{k}',i) for k in ('damage','health','armor') for i in (70,90)]
  assert [(c['id'],c['cost']) for c in r['purchaseLog']]==expected
  assert r['villageCleared']==r['win'] and r['swampUnlocked']==r['win']
  b=r['bosses'];death=r['deathCause'] or {}; final=next((x for x in b if x.get('finalGuardian')),None)
  row=dict(hero=hero,name=r['name'],difficulty=tier,seed=r['seed'],prior_gold_forest=522,prior_gold_cave=r['priorCampaign']['caveNetPayout'],historical_spend=1080,village_mastery=480,reserve=r['startingReserve'],relic=r['earnedRelic'],seconds=r['time'],outcome='WIN' if r['win'] else 'DEATH' if r['death'] else 'TIMEOUT',level=r['level'],kills=r['kills'],goal=r['goalText'],bosses_defeated=sum(x.get('end') is not None for x in b),bosses_spawned=len(b),guardian_end=final.get('end') if final else '',min_alive_hp=r['minAliveHpRatio'],low_hp_seconds=r['lowHpSeconds'],final_speed=r['finalStats'].get('speed'),armor=r['survivalRanks']['armor'],regen=r['survivalRanks']['regen'],ward=r['survivalRanks']['ward'],gust=r['survivalRanks']['gust'],net_payout=r['earned']-r['startingReserve'],swamp_unlocked=r['swampUnlocked'],fatal_kind=death.get('kind',''),fatal_source=death.get('title',''),fatal_attack=death.get('attack',''))
  rows.append(row);print(row)
with out.open('w',newline='') as f:w=csv.DictWriter(f,fieldnames=rows[0]);w.writeheader();w.writerows(rows)
print('Validated',len(rows),'routes')
