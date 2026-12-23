// Dev-only fixture. Refuse to run if the separate in-memory store was not injected.
if(window.__qaStore instanceof Map){
 window.GrimbornQA=Object.freeze({
  run(id){hero=id;map=0;level=0;main();start();},
  mobs(id){
   this.run(id);
   spawnCD=99999;nextBoss=99999;p.hp=p.max=2000;p.need=1e8;
   for(let i=0;i<7;i++){
    spawn();const e=enemies.at(-1),a=i*Math.PI*2/7;
    Object.assign(e,{x:p.x+Math.cos(a)*125,y:p.y+Math.sin(a)*125,type:i,hp:180,max:180,speed:30,damage:5,shootCD:.8,shootWarn:0,big:false});
   }
   const guardian=enemies[6],ally=enemies[0];guardian.shieldTarget=ally;ally.immortalBy=guardian;
  },
  boss(id,wave,phase){
   this.run(id);p.hp=p.max=2000;p.need=1e8;spawnCD=99999;nextBoss=99999;
   bossSpawnCount=wave-1;spawn(true);boss.x=p.x+105;boss.y=p.y;this.phase(phase);
  },
  morbius(id,phase){
   this.run(id);p.hp=p.max=2000;p.need=1e8;morbiusEncounterDone=false;p.x=morbiusPoint.x;p.y=morbiusPoint.y;startMorbiusEncounter();this.phase(phase);
  },
  phase(phase){if(boss){boss.hp=boss.max*[1,.56,.24][phase-1];}},
  map(){if(state==="play")openWorldMap();else if(state==="pause")resume();else worldMap();}
 });
}
