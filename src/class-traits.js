/* Experimental innate guard. Runtime actor state only; no save fields or
   permanent stat changes. Campaign co-op intentionally excluded pending QA. */
(() => {
 const data=[
  ["Ярость стали","4 убийства в пределах 85 шагов заряжают стойку.",4,.32,.07,12,"#c28b56"],
  ["Костяной заслон","8 убитых обычных врагов образуют костяной заслон.",8,.34,.08,14,"#d1cfb8"],
  ["Ускользание","Рывок рядом с врагом или из отмеченной опасной зоны босса даёт защиту на 3 сек.",1,.42,.09,8,"#a6d7a2"],
  ["Кровавый туман","Фактически восстанови вампиризмом 7% максимального здоровья.",1,.40,.09,11,"#bc556e"],
  ["Последняя воля","При здоровье ниже 35% следующий удар ослаблен.",1,.36,.08,13,"#ee904c"],
  ["Проклятый бастион","Следующий удар спереди частично блокируется.",1,.40,.09,10,"#a4b8ce"],
  ["Ритуал ведьмы","Стой неподвижно 1,2 сек. или порази проклятием 4 разных врагов, чтобы создать защиту на 3 сек.",1.2,.36,.08,11,"#af8dde"],
  ["Двойная печать","5 залпов основного оружия заряжают магический барьер.",5,.33,.08,12,"#8cb8f1"],
  ["Хитиновый покров","Выпуск паутины создаёт защиту на 2,2 сек.",1,.36,.08,9,"#d1bcb0"],
  ["Эхо угрозы","Когда рядом 3 обычных врага, следующий удар ослаблен.",1,.34,.08,12,"#e1c68c"]
 ];
 const markedHexTargets=new WeakMap();
 function enabled(a){return !!a?.classTrait&&!window.CampaignCoop?.active;}
 function init(a,id){if(data[id])a.classTrait={id,charge:0,impact:0,until:0,next:0,flash:-10};markedHexTargets.delete(a);}
 function status(a,at){
  const s=a.classTrait,d=data[s.id];
  if(at<s.next)return "КД "+Math.ceil(s.next-at)+"с";
  if([2,6,8].includes(s.id))return s.until>at?"ГОТОВ":s.id===6?(s.impact||0)+"/4 · "+Math.floor(s.charge/1.2*100)+"%":"УСЛОВИЕ";
  if(s.id===3)return Math.floor(s.charge*100)+" / 7%";
  if([4,5,9].includes(s.id))return "УСЛОВИЕ";
  return s.charge>=d[2]?"ГОТОВ":Math.floor(s.charge)+"/"+d[2];
 }
 function charging(a,at){return enabled(a)&&at>=a.classTrait.next;}
 function countNear(a,es,r){let n=0;for(const e of es){if(!e.dead&&!e.big&&(e.x-a.x)**2+(e.y-a.y)**2<=r*r)n++;if(n>=3)break;}return n;}
 function kill(a,e,at){if(!charging(a,at)||e.big||e.trialJudge||e.morbiusBoss)return;const s=a.classTrait;if(s.id===0&&(e.x-a.x)**2+(e.y-a.y)**2<=85*85||s.id===1)s.charge=Math.min(data[s.id][2],s.charge+1);}
 function leech(a,actual,at){if(charging(a,at)&&a.classTrait.id===3&&actual>0&&a.max>0)a.classTrait.charge=Math.min(.07,a.classTrait.charge+actual/a.max);}
 function dangerUnderfoot(a,e){
  if(e.dead||!e.big||typeof insideBossZone!=="function")return false;
  const warning=e.warn>0,active=e.specialActive>0,elapsed=e.specialElapsed||0;
  if(!warning&&!active)return false;
  return (e.specialZones||[]).some(q=> (warning||q.t+q.d>=elapsed)&&insideBossZone(q,a.x,a.y));
 }
 function dash(a,at,es){if(!charging(a,at)||a.classTrait.id!==2)return;
  // A distant caster can put its warning directly under the huntress.
  // Escape from that marked ground deserves the same bounded trait as
  // escaping an enemy next to her. No free trigger out of danger.
  if(es.some(e=>!e.dead&&((e.x-a.x)**2+(e.y-a.y)**2<=10000||dangerUnderfoot(a,e))))a.classTrait.until=at+3;
 }
 function tick(a,at,dt,moved){if(!charging(a,at)||a.classTrait.id!==6)return;const s=a.classTrait;if(s.until>at)return;if(moved){s.charge=0;return;}
 s.charge=Math.min(1.2,s.charge+dt);if(s.charge>=1.2){s.until=at+3;s.charge=0;}}
 function hexImpact(a,e,damage,at){
  if(!charging(a,at)||a.classTrait.id!==6||damage<=0||!e)return;
  const s=a.classTrait;if(s.until>at)return;
  let set=markedHexTargets.get(a);if(!set){set=new WeakSet();markedHexTargets.set(a,set);}
  if(set.has(e))return;set.add(e);s.impact=(s.impact||0)+1;
  if(s.impact>=4){s.until=at+3;s.charge=s.impact=0;markedHexTargets.delete(a);}
 }
 function cast(a,kind,at){if(!charging(a,at))return;const s=a.classTrait;if(s.id===7&&kind==="ashasArc")s.charge=Math.min(5,s.charge+1);if(s.id===8&&kind==="leinadWeb")s.until=at+2.2;}
 function mitigate(a,damage,source,at,difficulty,es){
  if(!charging(a,at)||!(damage>0)||!Number.isFinite(damage)||!(a.hp>0))return damage;
  const s=a.classTrait,d=data[s.id];let ready=false;
  switch(s.id){
   case 0:case 1:case 7:ready=s.charge>=d[2];break;
   case 2:case 6:case 8:ready=s.until>at;break;
   case 3:ready=s.charge>=.07-1e-8;break;
   case 4:ready=a.hp/a.max<=.35;break;
   case 5:{const dx=(source?.sourceX??source?.x??a.x)-a.x,dy=(source?.sourceY??source?.y??a.y)-a.y;const len=Math.hypot(dx,dy);ready=len>1&&(dx*a.dx+dy*a.dy)/len>=.45;break;}
   case 9:ready=countNear(a,es,75)>=3;break;
  }
  if(!ready)return damage;
  const scale=[1,.72,.48][difficulty]??.48;
  const remainder=damage-Math.min(damage*d[3]*scale,a.max*d[4]*scale);
  s.next=at+d[5];s.charge=s.impact=0;s.until=0;s.flash=at;markedHexTargets.delete(a);
  return remainder;
 }
 function selectionHtml(id){const d=data[id];if(!d)return "";return '<div style="padding:10px 12px;border:1px solid #73604d;border-radius:8px;margin:8px 0;color:#e3cda9;text-align:left"><b>ВРОЖДЁННАЯ · '+d[0]+'</b><br><small>'+d[1]+' Снижает следующий удар на '+Math.round(d[3]*100)+'%, не более '+Math.round(d[4]*100)+'% макс. HP. КД '+d[5]+' сек. Воин ×0,72; Кошмар ×0,48.</small></div>';}
 function hud(a,at){return enabled(a)?data[a.classTrait.id][0]+" · "+status(a,at):"";}
 function draw(a,canvas,x,y,at){
  if(!enabled(a))return;const s=a.classTrait,age=at-s.flash;if(age<0||age>=.65)return;
  const ctx=canvas,r=16+age*35;ctx.save();ctx.globalAlpha=(1-age/.65)*.85;ctx.strokeStyle=data[s.id][6];ctx.fillStyle=data[s.id][6];ctx.lineWidth=2;ctx.translate(x,y-12);ctx.beginPath();
  const line=(x1,y1,x2,y2)=>{ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);};
  switch(s.id){
   case 0:for(let i=0;i<4;i++){const t=i*Math.PI/2+age;line(Math.cos(t)*r,Math.sin(t)*r,Math.cos(t+.5)*(r-9),Math.sin(t+.5)*(r-9));}break;
   case 1:for(let i=0;i<6;i++){const t=i*Math.PI/3;line(Math.cos(t)*r,Math.sin(t)*r,Math.cos(t)*(r-9),Math.sin(t)*(r-9));}break;
   case 2:for(let i=0;i<3;i++){line(-r-i*4,-10+i*8,r-i*4,-10+i*8); }break;
   case 3:for(let i=0;i<3;i++){ctx.moveTo(r-i*7,0);ctx.ellipse(0,0,r-i*7,8+i*3,age*2,0,Math.PI*2);}break;
   case 4:ctx.moveTo(-r*.7,-r*.55);ctx.lineTo(0,r*.75);ctx.lineTo(r*.7,-r*.55);ctx.lineTo(0,-r*.2);ctx.closePath();break;
   case 5:ctx.moveTo(-r*.7,-r*.8);ctx.lineTo(r*.7,-r*.8);ctx.lineTo(r*.55,r*.15);ctx.lineTo(0,r*.85);ctx.lineTo(-r*.55,r*.15);ctx.closePath();break;
   case 6:for(let i=0;i<6;i++){let t=i*Math.PI/3;line(Math.cos(t)*r,Math.sin(t)*r,Math.cos(t+2*Math.PI/3)*r,Math.sin(t+2*Math.PI/3)*r);}break;
   case 7:for(const off of [-r*.48,r*.48]){ctx.moveTo(off,-r*.65);ctx.lineTo(off+9,0);ctx.lineTo(off,r*.65);ctx.lineTo(off-9,0);ctx.closePath();}break;
   case 8:for(let i=0;i<6;i++){const t=i*Math.PI/3;line(0,0,Math.cos(t)*r,Math.sin(t)*r);line(Math.cos(t)*r,Math.sin(t)*r,Math.cos(t+Math.PI/3)*r,Math.sin(t+Math.PI/3)*r);}break;
   case 9:for(let i=0;i<3;i++){ctx.moveTo(r-i*6,0);ctx.arc(0,0,r-i*6,0,Math.PI*2);}break;
  }ctx.stroke();ctx.restore();
 }
 window.ClassTraits=Object.freeze({init,kill,leech,dash,tick,hexImpact,cast,mitigate,selectionHtml,hud,draw});
 GameEvents.on("weapon:cast",ev=>{if(typeof p!=="undefined"&&p&&ev.hero===p.classTrait?.id)cast(p,ev.kind,time);});
})();
