// Authored regional creatures use original alpha raster poses; the broodkeeper has its own native192 decoder.
// Independent 4-direction standing, opposite strides, and action cells;
// preserve the existing renderer's feet-floor geometry, no interpolation bob.
const LateSpeciesArt=(()=>{
 const N=128,MAX_CACHED=64,atlas=new Map(),poses=new WeakMap();
 function owns(e){return !!e&&!e.big&&(e.type===59?typeof RiftCarrierArt!=='undefined':e.type===58?typeof BonePrisonerArt!=='undefined':e.type===57?typeof ChoirGateArt!=='undefined':e.type===56?typeof ForgePendulumArt!=='undefined':e.type===55?typeof SwampBroodArt!=='undefined':!!LateSpeciesArtData[e.type]);}
 function sprite(id,dir,slot,freed=false){if(id===59&&typeof RiftCarrierArt!=='undefined')return RiftCarrierArt.sprite(dir,slot);if(id===58&&typeof BonePrisonerArt!=='undefined')return BonePrisonerArt.sprite(freed,dir,slot);if(id===57&&typeof ChoirGateArt!=='undefined')return ChoirGateArt.sprite(dir,slot);if(id===56&&typeof ForgePendulumArt!=='undefined')return ForgePendulumArt.sprite(dir,slot);if(id===55&&typeof SwampBroodArt!=='undefined')return SwampBroodArt.sprite(dir,slot);if((id===53||id===54)&&typeof AbyssLateHD!=='undefined')return AbyssLateHD.sprite(id,dir,slot);if(id===46&&typeof SwampScavengerArt!=="undefined")return SwampScavengerArt.sprite(dir,slot);const key=[id,dir,slot].join(':');if(atlas.has(key)){const hit=atlas.get(key);atlas.delete(key);atlas.set(key,hit);return hit;}const data=LateSpeciesArtData[id]?.[slot*4+dir];if(!data)return null;
  const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d');
  if(typeof g.createImageData!=='function'||typeof g.putImageData!=='function'||typeof atob!=='function')return null;
  const compressed=data[0]==='~';if(compressed&&!window.fflate?.unzlibSync)throw new Error('Late species lossless decoder unavailable');
  const packed=Uint8Array.from(atob(compressed?data.slice(1):data),ch=>ch.charCodeAt(0)),src=compressed?window.fflate.unzlibSync(packed):packed,im=g.createImageData(N,N);let k=0;
  while(k<src.length){const first=src[k]+(src[k+1]<<8),n=src[k+2]+(src[k+3]<<8);k+=4;const end=k+n*4;if(!n||end>src.length||first+n>N*N)throw new Error('Late species atlas data damaged');im.data.set(src.subarray(k,end),first*4);k=end;}
  g.putImageData(im,0,0);atlas.set(key,cv);while(atlas.size>MAX_CACHED)atlas.delete(atlas.keys().next().value);return cv;

 }
 function card(dx,dy){return Math.abs(dx)>Math.abs(dy)?(dx>=0?1:3):(dy>=0?0:2);}
 function pose(e){const old=poses.get(e),dx=e.x-(old?.x??e.x),dy=e.y-(old?.y??e.y),m=Math.hypot(dx,dy)>.015;
  let dir=m?card(dx,dy):old?.dir??card(p.x-e.x,p.y-e.y),gait=(old?.gait??0)+(m?Math.min(16,Math.hypot(dx,dy)):0),slot=m?[1,0,2,0][Math.floor(gait/(e.type===45?6:8))%4]:0;
  if(e.type===59){if(e.frozen>0)slot=0;else if(e.riftWarn>0||e.riftHolding||e.riftRecover>0){slot=e.riftWarn>0?6:7;dir=card((e.attackTX??p.x)-e.x,(e.attackTY??p.y)-e.y);}else slot=m?Math.floor(gait/9)%6:0;const v={x:e.x,y:e.y,dir,gait,slot};poses.set(e,v);return v;}
  if(e.type===58){const form=!!e.prisonFreed;if(e.frozen>0)slot=0;else if(!form&&e.prisonBreak>0)slot=e.prisonBreak>.25?6:7;else if(form&&(e.prisonWarn>0||e.prisonDash||e.prisonRecover>0)){slot=e.prisonDash?7:6;dir=card((e.attackTX??p.x)-e.x,(e.attackTY??p.y)-e.y);}else slot=m?Math.floor(gait/(form?6:10))%6:0;const v={x:e.x,y:e.y,dir,gait,slot,form};poses.set(e,v);return v;}
  if(e.type===57){if(e.frozen>0)slot=0;else if(e.choirWarn>0||e.choirHold>0||ChoirGate.holding(e)){slot=e.choirWarn>0?6:7;dir=card((e.attackTX??p.x)-e.x,(e.attackTY??p.y)-e.y);}else slot=m?Math.floor(gait/8)%6:0;const v={x:e.x,y:e.y,dir,gait,slot};poses.set(e,v);return v;}
  if(e.type===56){if(e.frozen>0)slot=0;else if(e.forgeWarn>0||e.forgeSwing||e.forgeRecover>0){slot=e.forgeWarn>0?6:7;dir=card((e.attackTX??p.x)-e.x,(e.attackTY??p.y)-e.y);}else slot=m?Math.floor(gait/10)%6:0;const v={x:e.x,y:e.y,dir,gait,slot};poses.set(e,v);return v;}
  if(e.type===55){if(e.frozen>0)slot=0;else if(e.broodWarn>0||e.broodHold>0){slot=e.broodWarn>0?6:7;dir=card((e.attackTX??p.x)-e.x,(e.attackTY??p.y)-e.y);}else slot=m?Math.floor(gait/7)%6:0;const v={x:e.x,y:e.y,dir,gait,slot};poses.set(e,v);return v;}
  if(e.frozen>0)slot=0;
  else if(e.lateWarn>0||e.lateTravel>0||e.lateFX>0||e.lateGather>0||e.lateChain?.life>0||e.lateGuardBraced||e.lateMirror>0||e.lateWave?.live||e.lateBarrierMark||e.lateRewind?.stage==='warn'||e.lateRewind?.stage==='back'||e.lateCross?.active||e.lateSeekWarn>0||e.attackAnim>0&&e.attackKind==='contact'){
   const q=e.type===45?e.lateMark:e.type===47?e.lateChain:e.type===48?p:e.type===49?{x:e.x+Math.cos(e.lateMirrorAngle),y:e.y+Math.sin(e.lateMirrorAngle)}:e.type===50?p:e.type===51?e.lateBarrierMark:e.type===52?e.lateRewind?.origin:e.type===53?e.lateCross?.points[e.lateCross?.index||0]:e.type===54?e.lateSeekWarn>0?{x:e.x+Math.cos(e.lateSeekAngle),y:e.y+Math.sin(e.lateSeekAngle)}:e.lateDarkMark||p:e.lateTarget;if(q&&dist(e,q)>.1)dir=card(q.x-e.x,q.y-e.y);else if(e.attackKind==='contact')dir=card(p.x-e.x,p.y-e.y);
   slot=e.lateWarn>.38?0:3;
  }
  const v={x:e.x,y:e.y,dir,gait,slot};poses.set(e,v);return v;
 }
 // Shared regional display scale; this is only presentation, never body collision.
 function size(id){return id===59?54:id===58?58:id===57?56:id===56?54:id===55?53:MobArtV2.displaySize(id);}
 const originalShadowScale=Object.freeze({45:53,46:50,47:54,48:51,49:52,50:54,51:54,52:52,53:54,54:54,55:53,56:54,57:56,58:58,59:54});
 function draw(e,x,y){if(!owns(e))return false;const v=pose(e),body=sprite(e.type,v.dir,v.slot,v.form);if(!body)return false;const z=size(e.type);
  c.save();c.fillStyle='#19161b';c.globalAlpha*=.55;c.beginPath();c.ellipse(x,y,(e.type===45?18:e.type===55?16:e.type===56?10:12)*z/originalShadowScale[e.type],(e.type===45?7:e.type===55?6:4)*z/originalShadowScale[e.type],0,0,Math.PI*2);c.fill();c.restore();
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(body,x-z/2,y-z*(N-6)/N,z,z);c.restore();return true;
 }
 function peek(e){return poses.get(e)||null;}
 function snapshot(e){if(!owns(e))return null;const p=poses.get(e)||pose(e);return {dir:p.dir,slot:e.type===58&&p.form!==!!e.prisonFreed?0:p.slot,...(e.type===58?{form:!!e.prisonFreed}:{})};}
 function death(s,t,x,y){if(!owns(s))return false;const v=s.lateSpeciesVisual||{dir:0,slot:0},body=sprite(s.type,v.dir,v.slot,v.form);if(!body)return false;const z=size(s.type),flip=v.dir===3?-1:1;
  if(s.type===56&&typeof ForgePendulumArt!=='undefined'){const k=clamp(t/.65,0,1),collapse=k*k*(3-2*k),f=Math.max(0,Math.min(1,(1-t)*3)),kneel=sprite(56,v.dir,t>.18?7:v.slot),w=ForgePendulumArt.weight(),side=v.dir===0||v.dir===1?1:-1;c.save();c.translate(x,y);c.globalAlpha=f;c.save();c.translate(side*collapse*8,0);c.rotate(side*collapse*.78);c.scale(1,1-collapse*.42);c.drawImage(kneel,-z/2,-z*(N-6)/N,z,z);c.restore();c.translate(side*(14+collapse*12),-13+collapse*9);c.rotate(side*collapse*1.12);c.drawImage(w,-12,-12,24,24);c.restore();return true;}
  c.save();c.translate(x,y);c.globalAlpha=Math.max(0,Math.min(1,(1-t)*3));c.rotate(flip*Math.min(.55,t*1.1));c.scale(1+Math.min(.16,t*.25),1-Math.min(.50,t*.72));c.drawImage(body,-z/2,-z*(N-6)/N,z,z);c.restore();return true;
 }
 function drawBarrier(q,x,y){const body=sprite(510,0,0);if(!body)return;const z=39;c.save();c.globalAlpha=q.life<.35?q.life/.35:1;c.imageSmoothingEnabled=true;c.drawImage(body,x-z/2,y-z*(N-6)/N,z,z);if(q.hits===1){c.strokeStyle="#3b3028";c.lineWidth=1.5;c.beginPath();c.moveTo(x,y-20);c.lineTo(x-3,y-14);c.lineTo(x+2,y-9);c.stroke();}c.restore();}
 return Object.freeze({draw,death,snapshot,peek,sprite,pose,size,drawBarrier,cacheSize:()=>atlas.size});
})();
