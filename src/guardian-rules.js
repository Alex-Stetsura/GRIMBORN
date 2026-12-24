// Pure final-encounter rules, suitable for a future authoritative game host.
const GuardianRules=(()=>{
 const profiles=Object.freeze([
  Object.freeze({id:"forest",relic:"ancientHeart",title:"ХРАНИТЕЛЬ ДРЕВНЕГО ДРЕВА",type:0,kind:"guardianForest",color:"#80d599",hp:16400,speed:53,contact:22,damage:29,names:["Корни древних","Жатва терний","Гнев веков"]}),
  Object.freeze({id:"cave",relic:"fallenSeal",title:"ДРЕВНИЙ ТРОЛЛЬ ГРОТА",type:8,kind:"guardianCave",color:"#a7d078",hp:18100,speed:56,contact:24,damage:31,names:["Падающие сталактиты","Разлом пещеры","Обрушение свода"]}),
  Object.freeze({id:"village",relic:"ashenCrown",title:"КРОВАВЫЙ СТАРОСТА",type:10,kind:"guardianVillage",color:"#d96866",hp:19900,speed:59,contact:26,damage:33,names:["Размах двух рук","Однорукая ярость","Кровавый пир"]}),
  ...NightRules.guardians.map(Object.freeze)
 ]);
 function profile(map,difficulty=0,partySize=1){
  const base=profiles[map]||profiles[0],tier=Math.max(0,Math.min(2,difficulty|0)),party=Math.max(1,Math.min(4,partySize|0));
  return {...base,hp:Math.round(base.hp*[1,1.25,1.55][tier]*(1+(party-1)*.70)),contact:base.contact*[.85,1.22,1.85][tier],damage:base.damage*[.8,1.18,1.68][tier]};
 }
 function attack(kind,phase,origin,target,serial=0){
  if(Object.values(NightRules.defs).some(d=>d.kind===kind)){const zones=NightRules.attack(kind,phase,origin,target,serial);if(phase>1)zones.push({shape:"disc",x:target.x,y:target.y,r:22+phase*2,t:.73,d:.25});return zones;}
  if(kind.startsWith("guardian")&&["guardianSwamp","guardianFortress","guardianCathedral","guardianNecropolis","guardianAbyss"].includes(kind))return NightRules.attack(kind,phase,origin,target,serial);
  const z=[],a=Math.atan2(target.y-origin.y,target.x-origin.x),ox=origin.x,oy=origin.y,tx=target.x,ty=target.y;
  function disc(x,y,r,t,d=.24){z.push({shape:"disc",x,y,r,t,d});}
  function strip(x,y,angle,len,w,t,d=.20){z.push({shape:"strip",x,y,a:angle,len,w,t,d});}
  function arc(x,y,angle,r,w,span,t,d=.20){z.push({shape:"sector",x,y,a:angle,r,w,arc:span,t,d});}
  if(kind==="guardianForest"){
   // Thorn corridors sprout inward around the locked player position; spacing leaves escape lanes.
   for(let j=0;j<phase+2;j++){const b=a+j*Math.PI*2/(phase+2)+serial*.19;for(let k=0;k<4;k++){const r=112-k*28;disc(tx+Math.cos(b)*r,ty+Math.sin(b)*r,17+phase*2,k*.12+j*.035);}}
   if(phase===3)disc(tx,ty,24,.75,.30);
  }else if(kind==="guardianCave"||kind==="caveTroll"){
   // Falling stalactite clusters lock onto the original position, leaving gaps.
   for(let j=0;j<phase+3;j++){const b=a+j*Math.PI*2/(phase+3);disc(tx+Math.cos(b)*(45+phase*6),ty+Math.sin(b)*(45+phase*6),18+phase*2,.15+j*.11,.28);}
   if(phase>=2)for(let k=0;k<5;k++)strip(ox+Math.cos(a)*k*35,oy+Math.sin(a)*k*35,a,38,16,.50+k*.075);
   if(phase===3)disc(tx,ty,24,1.05,.26);
  }else if(kind==="caveSlime"){
   for(let k=1;k<=4+phase;k++)arc(ox,oy,a,k*30,20,.65+phase*.10,k*.10);
   if(phase>=2)for(let j=0;j<3;j++){const b=a+j*Math.PI*2/3;disc(tx+Math.cos(b)*35,ty+Math.sin(b)*35,20,.65+j*.15);}
  }else if(kind==="guardianArm"||kind==="villageGhoul"){
   const count=kind==="guardianArm"?3:4+phase;
   for(let k=0;k<count;k++)strip(ox+Math.cos(a)*k*32,oy+Math.sin(a)*k*32,a,35,14,k*.095,.22);
   if(phase>=2)disc(tx,ty,27,.56,.25);
  }else{
   // Village giant: two sweeping arms in phase 1; single wide uppercut in
   // phase 2; blood erupts in an advancing lane in phase 3.
   const count=phase===1?2:1;
   for(let j=0;j<count;j++){const b=a+(j-(count-1)/2)*.7;
    for(let k=1;k<=5;k++)arc(ox,oy,b,k*31,24,phase===1?.43:.85,k*.09+j*.12);}
   if(phase>=2)for(let k=0;k<4+phase;k++){const d=(k-2)*28;disc(tx+Math.cos(a)*d,ty+Math.sin(a)*d,17+phase*2,.60+k*.09);}
  }
  return z;
 }
 return Object.freeze({profiles,profile,attack,due:(clock,fought)=>clock>=1800&&!fought});
})();
