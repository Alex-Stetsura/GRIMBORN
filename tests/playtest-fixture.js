// Dev-only fixture. Refuse to run if the separate in-memory store was not injected.
if(window.__qaStore instanceof Map){
 let sceneSerial=0;
 window.GrimbornQA=Object.freeze({
  run(id){sceneSerial++;hero=id;map=0;level=0;main();start();},
  mobs(id){
   this.run(id);
   spawnCD=99999;nextBoss=99999;p.hp=p.max=2000;p.need=1e8;
   for(let i=0;i<7;i++){
    spawn();const e=enemies.at(-1),a=i*Math.PI*2/7;
    Object.assign(e,{x:p.x+Math.cos(a)*125,y:p.y+Math.sin(a)*125,type:i,hp:180,max:180,speed:30,damage:5,shootCD:.8,shootWarn:0,big:false});
   }
   const guardian=enemies[6],ally=enemies[0];guardian.shieldTarget=ally;ally.immortalBy=guardian;
  },
  weapon(id,weapon){
   this.mobs(id);p.cool=999; // test one extra weapon, not the hero's basic attack
   for(const e of enemies){e.hp=e.max=2500;e.speed=4;e.damage=1;}
   const settings={
    fire:["fire",3],lightning:["bolt",3],blades:["blades",3],multishot:["multi",3],
    spear:["spear",3],poison:["poison",3],ice:["ice",3],gust:["gust",3],dragon:["dragon",3],
    evoFire:["fire",5,"evoFire"],evoBolt:["bolt",6,"evoBolt"],evoBlades:["blades",7,"evoBlades"],evoMulti:["multi",6,"evoMulti"]
   };
   const cfg=settings[weapon];if(!cfg)return;
   p[cfg[0]]=cfg[1];if(cfg[2])p[cfg[2]]=true;
   if(cfg[0]==="multi"){p.cool=0;}
   // Move spawn targets into reach so every weapon can be observed quickly.
   for(let i=0;i<enemies.length;i++){const e=enemies[i],a=i*Math.PI*2/enemies.length;
    const r=cfg[0]==="blades"?43:cfg[0]==="gust"?74:96;
    e.x=p.x+Math.cos(a)*r;e.y=p.y+Math.sin(a)*r;
   }
  },
  deaths(id){
   this.mobs(id);p.cool=999;
   const token=sceneSerial;
   for(const e of enemies){e.speed=0;e.damage=0;e.immortalBy=null;e.shieldTarget=null;e.pendingShield=false;e.shootCD=99;}
   const targets=enemies.slice();
   const names=["Скелет","Призрак","Демон","Падший рыцарь","Мученик","Лучник","Маг оберега"];
   targets.forEach((e,i)=>setTimeout(()=>{
    if(token!==sceneSerial||state!=="play"||e.dead)return;
    toast("ГИБЕЛЬ · "+names[e.type]);hit(e,e.hp+1,"normal");
   },350+i*1250));
  },
  boss(id,wave,phase){
   this.run(id);p.hp=p.max=2000;p.need=1e8;spawnCD=99999;nextBoss=99999;
   bossSpawnCount=wave-1;spawn(true);boss.x=p.x+105;boss.y=p.y;this.phase(phase);
  },
  morbius(id,phase){
   this.run(id);p.hp=p.max=2000;p.need=1e8;morbiusEncounterDone=false;p.x=morbiusPoint.x;p.y=morbiusPoint.y;startMorbiusEncounter();this.phase(phase);
  },
  phase(phase){if(boss){boss.hp=boss.max*[1,.56,.24][phase-1];}},
  map(){if(state==="play")pause();if(state==="pause")pauseTab("map");}
 });
}
