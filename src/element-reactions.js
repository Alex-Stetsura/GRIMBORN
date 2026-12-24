// TEST2 | Elemental reactions. Existing attacks remain the only source of damage:
// a reaction adds one bounded bonus to the current accepted impact, never calls hit().
const ElementReactions=(()=>{
 const defs=Object.freeze({
  shatter:Object.freeze({title:"Ледяной раскол",trigger:"Лёд → Небесный молот",label:"РАСКОЛ",color:"#c8edff",description:"Удар по замороженной цели: +30% урона удара (+15% по боссу). Снимает заморозку."}),
  ignite:Object.freeze({title:"Едкое пламя",trigger:"Яд → Огненные сферы",label:"ВСПЫШКА",color:"#ffb766",description:"Огонь по недавно отравленной цели: +24% урона удара (+12% по боссу). Сжигает метку яда; ядовитые лужи продолжают работать."})
 });
 const effects=[],cooldown=1.5,poisonDuration=2.8;
 let marks=new WeakMap();
 GameEvents.on("run:beforeStart",()=>{effects.length=0;marks=new WeakMap();});
 function accepted(e,damage,kind,effect){
  if(!(damage>0)||!Number.isFinite(damage)||!e||e.dead)return null;
  if(!["ice","poison","fire","hammer"].includes(kind))return null;
  const now=time,old=marks.get(e);
  // Current owner/player and target must have an unobstructed line. Existing
  // projectile or zone behavior is unchanged; no bonus through physical walls.
  if(LocationGeometry.firstBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,0))return null;
  const m=old||{ice:0,poison:0,next:0};
  if(kind==="ice"||kind==="poison"){
   m[kind]=now+(kind==="ice"?6:poisonDuration);
   marks.set(e,m);return null;
  }
  if(!old||now<m.next)return null;
  const name=kind==="hammer"&&e.frozen>0&&m.ice>now?"shatter":kind==="fire"&&m.poison>now?"ignite":null;
  if(!name)return null;
  // Limit bonus to a fraction of both post-mitigation hit and target max HP.
  const fraction=(name==="shatter"?.30:.24)*(e.big?.5:1);
  const bonus=Math.min(damage*fraction,Math.max(0,e.max)*(e.big?.04:.15),Math.max(0,e.hp-damage));
  if(!(bonus>0))return null;
  m.next=now+cooldown;
  if(name==="shatter"){m.ice=0;e.frozen=0;}else m.poison=0;
  if(effects.length>=24)effects.shift();
  effects.push({name,x:e.x,y:e.y,at:now,big:!!e.big});
  return {name,bonus};
 }
 function status(e){
  const m=marks.get(e);
  if(!m||e.dead||ghostPhased(e)||e.immortalBy&&!e.immortalBy.dead)return null;
  return {ice:!!(e.frozen>0&&m.ice>time),poison:m.poison>time,ready:time>=m.next};
 }
 function drawStatus(e,x,y){
  const s=status(e);if(!s||!(s.ice||s.poison))return;
  c.save();c.globalAlpha=s.ready?.92:.45;c.lineWidth=1.5;
  let xx=x-(s.ice&&s.poison?5:0),yy=y+8;
  if(s.ice){c.strokeStyle="#b7eaff";c.beginPath();for(let i=0;i<3;i++){const a=i*Math.PI/3;c.moveTo(xx-Math.cos(a)*4,yy-Math.sin(a)*4);c.lineTo(xx+Math.cos(a)*4,yy+Math.sin(a)*4);}c.stroke();xx+=10;}
  if(s.poison){c.fillStyle="#a5da70";c.beginPath();c.moveTo(xx,yy-5);c.lineTo(xx+4,yy+2);c.lineTo(xx,yy+5);c.lineTo(xx-4,yy+2);c.closePath();c.fill();}
  c.restore();
 }
 function draw(){
  let write=0;
  for(const f of effects){
   const t=(time-f.at)/.68;if(t<0||t>=1)continue;effects[write++]=f;
   const x=X(f.x),y=Y(f.y)-9;if(x<-70||x>W+70||y<-70||y>H+70)continue;
   const d=defs[f.name],r=(12+t*31)*(f.big?1.35:1);c.save();c.globalAlpha=1-t;
   c.strokeStyle=d.color;c.lineWidth=2;c.beginPath();c.ellipse(x,y,r,r*.58,0,0,Math.PI*2);c.stroke();
   for(let i=0;i<7;i++){
    const a=i/7*Math.PI*2+(f.name==="ignite"?t*.7:0),xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*.58;
    c.fillStyle=f.name==="shatter"?(i%2?"#82b9de":"#dcfaff"):(i%2?"#9fc960":"#ef914b");
    c.beginPath();c.moveTo(xx,yy-7-t*3);c.lineTo(xx+5,yy+3);c.lineTo(xx,yy+6);c.lineTo(xx-3,yy-1);c.closePath();c.fill();
   }
   c.fillStyle=d.color;c.font="bold 10px sans-serif";c.textAlign="center";c.fillText(d.label,x,y-24-t*18);c.restore();
  }
  effects.length=write;
 }
 function pages(){return Object.values(defs).map(d=>({title:d.title,requirements:d.trigger,description:d.description+" Одна реакция на попадание, перерыв 1,5 с для цели."}));}
 return Object.freeze({accepted,status,drawStatus,draw,pages});
})();
