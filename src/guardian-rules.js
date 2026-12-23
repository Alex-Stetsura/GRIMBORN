// Pure final-encounter rules, suitable for a future authoritative game host.
const GuardianRules=(()=>{
 const profiles=Object.freeze([
  Object.freeze({id:"forest",relic:"ancientHeart",title:"ХРАНИТЕЛЬ ДРЕВНЕГО ДРЕВА",type:0,kind:"guardianForest",color:"#80d599",hp:16400,speed:53,contact:22,damage:29,names:["Корни древних","Жатва терний","Гнев веков"]}),
  Object.freeze({id:"ruins",relic:"fallenSeal",title:"КОРОЛЬ ПАВШИХ РУИН",type:3,kind:"guardianRuins",color:"#d4b8ff",hp:18100,speed:56,contact:24,damage:31,names:["Клинки трона","Казнь легиона","Приговор короля"]}),
  Object.freeze({id:"ashlands",relic:"ashenCrown",title:"ВЛАДЫКА ПЕПЕЛЬНОЙ КОРОНЫ",type:2,kind:"guardianAsh",color:"#ff9867",hp:19900,speed:59,contact:26,damage:33,names:["Кольцо магмы","Пепельная буря","Сердце вулкана"]})
 ]);
 function profile(map,difficulty=0,partySize=1){
  const base=profiles[map]||profiles[0],tier=Math.max(0,Math.min(2,difficulty|0)),party=Math.max(1,Math.min(4,partySize|0));
  return {...base,hp:Math.round(base.hp*[1,1.14,1.32][tier]*(1+(party-1)*.70)),contact:base.contact*[.85,1.15,1.55][tier],damage:base.damage*[.8,1.10,1.45][tier]};
 }
 function attack(kind,phase,origin,target,serial=0){
  const z=[],a=Math.atan2(target.y-origin.y,target.x-origin.x),ox=origin.x,oy=origin.y,tx=target.x,ty=target.y;
  function disc(x,y,r,t,d=.24){z.push({shape:"disc",x,y,r,t,d});}
  function strip(x,y,angle,len,w,t,d=.20){z.push({shape:"strip",x,y,a:angle,len,w,t,d});}
  function arc(x,y,angle,r,w,span,t,d=.20){z.push({shape:"sector",x,y,a:angle,r,w,arc:span,t,d});}
  if(kind==="guardianForest"){
   // Thorn corridors sprout inward around the locked player position; spacing leaves escape lanes.
   for(let j=0;j<phase+2;j++){const b=a+j*Math.PI*2/(phase+2)+serial*.19;for(let k=0;k<4;k++){const r=112-k*28;disc(tx+Math.cos(b)*r,ty+Math.sin(b)*r,17+phase*2,k*.12+j*.035);}}
   if(phase===3)disc(tx,ty,24,.75,.30);
  }else if(kind==="guardianRuins"){
   // Long royal blades sweep in three or four locked directions, then a late execution line.
   const count=2+phase;
   for(let j=0;j<count;j++){const b=a+(j-(count-1)/2)*.37;for(let k=0;k<5;k++)strip(ox+Math.cos(b)*k*45,oy+Math.sin(b)*k*45,b,48,13+phase,j*.11+k*.06);}
   if(phase===3)strip(tx-Math.cos(a+Math.PI/2)*95,ty-Math.sin(a+Math.PI/2)*95,a+Math.PI/2,190,17,.83,.30);
  }else{
   // Expanding lava ring arcs with an actual unoccupied safe wedge, plus delayed vents.
   const gap=a+Math.PI*(serial%2?.5:-.5);
   for(let k=1;k<=5;k++)arc(ox,oy,gap+Math.PI,k*34,23,Math.PI-(.42-.04*phase),k*.13);
   if(phase>=2)for(let j=0;j<phase+1;j++){const b=a+j*Math.PI*2/(phase+1);disc(tx+Math.cos(b)*55,ty+Math.sin(b)*55,21,.78+j*.08);}
  }
  return z;
 }
 return Object.freeze({profiles,profile,attack,due:(clock,fought)=>clock>=1800&&!fought});
})();
